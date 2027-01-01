import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { fileDigest, sourceDigest } from './files.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (file) => JSON.parse(readFileSync(path.join(root, file), 'utf8'));
const registry = read('docs/ui-review/registry.json');
const directory = read(registry.screenDirectory);
assert.equal(registry.version, 1);
assert.equal(directory.version, 1);
const screenIds = new Set();
const sectionIds = new Set();
const partIds = new Set();
for (const screen of directory.screens) {
  assert(!screenIds.has(screen.id), `Duplicate screen ${screen.id}`);
  screenIds.add(screen.id);
  for (const section of screen.sections) {
    assert(!sectionIds.has(section.id), `Duplicate section ${section.id}`);
    sectionIds.add(section.id);
    assert(section.name, `Unnamed section ${section.id}`);
    for (const part of section.parts) {
      assert(part.id.startsWith(section.id + '.'));
      assert(!partIds.has(part.id), `Duplicate component ${part.id}`);
      assert(part.name, `Unnamed component ${part.id}`);
      partIds.add(part.id);
    }
  }
}
const proposalIds = new Set();
for (const proposal of registry.proposals) {
  assert(!proposalIds.has(proposal.id), `Duplicate revision ${proposal.id}`);
  proposalIds.add(proposal.id);
  assert(
    ['pending-approval', 'approved', 'implemented', 'superseded'].includes(
      proposal.status,
    ),
  );
  if (['approved', 'implemented'].includes(proposal.status)) {
    assert(['approval', 'waiver'].includes(proposal.approval?.kind));
    assert.equal(proposal.approval.revision, proposal.id);
    assert(proposal.approval.userText?.trim(), 'Missing actual user decision');
    assert(proposal.approval.scope?.length, 'Missing approval scope');
  }
  if (proposal.status === 'pending-approval')
    assert.equal(proposal.approval, null);
  if (proposal.status === 'implemented')
    assert.match(proposal.implementedCommit, /^[a-f0-9]{40}$/);
  assert.equal(
    sourceDigest(root, proposal.sourceFiles),
    proposal.sourceDigest,
    `${proposal.id}: sources changed; rebuild/render the review`,
  );
  for (const artifact of proposal.artifacts)
    assert.equal(
      fileDigest(root, artifact.path),
      artifact.sha256,
      `Changed/missing review artifact ${artifact.path}`,
    );
  const stateIds = new Set();
  for (const state of proposal.states) {
    assert(!stateIds.has(state.id), `Duplicate state ${state.id}`);
    stateIds.add(state.id);
    assert(screenIds.has(state.screenId));
    for (const id of state.sectionIds)
      assert(sectionIds.has(id), `Unknown section ${id}`);
  }
  execFileSync(process.execPath, [proposal.generator, '--check'], {
    cwd: root,
    stdio: 'inherit',
  });
  if (proposal.fixtures || proposal.id === 'widget-compact-r1') {
    const fixtures = read(
      proposal.fixtures ??
        'docs/ui-review/proposals/widget-compact-r1/source/cases.json',
    );
    assert.deepEqual(
      [...stateIds].sort(),
      fixtures.map((item) => item.id).sort(),
    );
  }
}
console.log(
  `UI review registry and artifacts are current: ${screenIds.size} named screens, ${partIds.size} named components. Human approval is not inferred by this check.`,
);
