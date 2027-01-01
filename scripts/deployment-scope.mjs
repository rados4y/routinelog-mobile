import { execFileSync } from 'node:child_process';

// Keep this list deliberately narrow. Unknown files, application code, assets,
// package/lock files and native configuration must retain the runtime gate.
export function isReviewOnlyChange(files) {
  return (
    files.length > 0 &&
    files.every(
      (file) =>
        [
          'AGENTS.md',
          'README.md',
          '.prettierignore',
          'scripts/deployment-readiness.mjs',
          'scripts/deployment-scope.mjs',
          'scripts/deployment-scope.test.mjs',
        ].includes(file) ||
        file.startsWith('docs/') ||
        file.startsWith('scripts/ui-review/') ||
        file.startsWith('.github/'),
    )
  );
}

const validSha = (value) =>
  /^[a-f0-9]{40}$/i.test(value ?? '') && !/^0+$/.test(value);
const git = (args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

export function deploymentScope(event, runGit = git) {
  if (event.name === 'workflow_dispatch') return { skip: false, reason: '' };
  try {
    const base = validSha(event.base)
      ? event.base
      : runGit(['merge-base', 'HEAD', 'origin/main']);
    if (!validSha(base)) throw new Error('Missing comparison base');
    const head = validSha(event.head) ? event.head : 'HEAD';
    // --no-renames includes the old application path if code moves into docs.
    const output = runGit([
      'diff',
      '--name-only',
      '--no-renames',
      base,
      head,
      '--',
    ]);
    const files = output.split(/\r?\n/).filter(Boolean);
    if (!files.length)
      return { skip: true, reason: 'Deployment skipped: no changed files.' };
    if (isReviewOnlyChange(files))
      return {
        skip: true,
        reason:
          'Deployment skipped: documentation, mockup or CI-only change. Quality checks still run; the app is unchanged.',
      };
    return { skip: false, reason: '' };
  } catch {
    return {
      skip: true,
      reason:
        'Deployment skipped: changed-file comparison is unavailable. Verify the base or dispatch an intentional deployment after review.',
    };
  }
}
