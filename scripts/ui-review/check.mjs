import { Buffer } from 'node:buffer';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { buildSync } from 'esbuild';
const registry = JSON.parse(
  readFileSync('docs/ui-review/registry.json', 'utf8'),
);
assert.equal(registry.version, 2);
const load = async (entry) => {
  const code = buildSync({
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
  }).outputFiles[0].text;
  return import(
    `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`
  );
};
const { screens } = await load(registry.catalog);
const { referenceCases } = await load(registry.cases);
const widgets = JSON.parse(readFileSync(registry.widgetCases, 'utf8'));
const ids = new Set();
const sections = new Set();
let parts = 0;
const allParts = new Set();
for (const screen of screens) {
  assert(!ids.has(screen.id));
  ids.add(screen.id);
  for (const section of screen.sections) {
    assert(!sections.has(section.id));
    sections.add(section.id);
    const partIds = new Set();
    for (const part of section.parts) {
      assert(part.id.startsWith(section.id + '.'));
      assert(!partIds.has(part.id));
      partIds.add(part.id);
      allParts.add(part.id);
      assert(part.name);
      parts++;
    }
  }
}
for (const screen of screens)
  if (screen.image)
    assert(
      existsSync(`docs/screens/${screen.image}.png`),
      `Missing capture for ${screen.id}`,
    );
const cases = new Set();
for (const [screenId, screenCases] of Object.entries(referenceCases)) {
  assert(ids.has(screenId));
  for (const c of screenCases) {
    assert(!cases.has(c.id));
    cases.add(c.id);
    assert(c.name && c.logic);
    if (c.image)
      assert(
        existsSync(`docs/screens/${c.image}.png`),
        `Missing capture for ${c.id}`,
      );
    for (const section of c.sections) assert(sections.has(section));
  }
}
for (const screen of screens)
  assert(
    screen.id === 'W' || referenceCases[screen.id]?.length,
    `Missing cases for ${screen.id}`,
  );
assert.equal(new Set(widgets.map((c) => c.id)).size, widgets.length);
assert.equal(widgets.length, 26);
for (const proposal of registry.pendingProposals) {
  assert(proposal.revision && proposal.status === 'awaiting-approval');
  assert(existsSync(proposal.source));
  for (const id of proposal.scope) assert(sections.has(id) || allParts.has(id));
  assert.equal(
    createHash('sha256').update(readFileSync(proposal.artifact)).digest('hex'),
    proposal.sha256,
  );
}
for (const decision of registry.decisions) {
  assert(decision.userText && decision.scope.length);
  for (const id of decision.scope)
    assert(
      ids.has(id) || sections.has(id) || allParts.has(id),
      `Unknown decision scope ${id}`,
    );
  for (const artifact of decision.layoutReferences ?? [])
    assert.equal(
      createHash('sha256').update(readFileSync(artifact.path)).digest('hex'),
      artifact.sha256,
    );
  if (decision.artifact)
    assert.equal(
      createHash('sha256')
        .update(readFileSync(decision.artifact))
        .digest('hex'),
      decision.sha256,
    );
}
console.log(
  `Single reference: ${ids.size} screens, ${parts} components, ${cases.size} reference cases + ${widgets.length} interactive widget cases. Decisions recorded; approval is never inferred by this check.`,
);
