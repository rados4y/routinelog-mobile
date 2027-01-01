import { describe, expect, it, vi } from 'vitest';
import { deploymentScope, isReviewOnlyChange } from './deployment-scope.mjs';

const base = '1'.repeat(40);
const head = '2'.repeat(40);
describe('review-only deployment protection', () => {
  it('does not publish documentation, mockup and CI changes', () => {
    expect(
      isReviewOnlyChange([
        'AGENTS.md',
        'README.md',
        '.prettierignore',
        'docs/ui-review/proposals/widget-compact-r1/index.html',
        'scripts/ui-review/render.mjs',
        '.github/workflows/quality.yml',
        'scripts/deployment-readiness.mjs',
        'scripts/deployment-scope.mjs',
      ]),
    ).toBe(true);
  });
  it.each([
    'src/widgets/TodayWidget.tsx',
    'app/index.tsx',
    'assets/icon.png',
    'package.json',
    'package-lock.json',
    'app.config.ts',
    'eas.json',
    'plugins/with-composer.cjs',
    'scripts/unknown.mjs',
  ])('retains the runtime gate for %s', (file) => {
    expect(isReviewOnlyChange(['README.md', file])).toBe(false);
  });
  it('does not hide an app deletion/rename among documentation paths', () => {
    expect(
      isReviewOnlyChange(['src/old-screen.tsx', 'docs/old-screen.tsx']),
    ).toBe(false);
  });
  it('uses the supplied event range for an incremental update', () => {
    const run = vi
      .fn()
      .mockReturnValue('AGENTS.md\ndocs/ui-review/registry.json');
    expect(
      deploymentScope({ name: 'pull_request', base, head }, run).skip,
    ).toBe(true);
    expect(run).toHaveBeenCalledWith([
      'diff',
      '--name-only',
      '--no-renames',
      base,
      head,
      '--',
    ]);
  });
  it('compares a new branch to its merge base with main', () => {
    const run = vi
      .fn()
      .mockReturnValueOnce(base)
      .mockReturnValueOnce('src/domain/task.ts');
    expect(
      deploymentScope({ name: 'push', base: '0'.repeat(40), head }, run).skip,
    ).toBe(false);
    expect(run).toHaveBeenCalledWith(['merge-base', 'HEAD', 'origin/main']);
  });
  it('skips an unavailable/empty comparison and never publishes on uncertainty', () => {
    expect(
      deploymentScope({ name: 'push', base, head }, () => {
        throw new Error('shallow');
      }).skip,
    ).toBe(true);
    expect(deploymentScope({ name: 'push', base, head }, () => '').skip).toBe(
      true,
    );
  });
  it('permits an intentional manual deployment without requiring another code change', () => {
    const run = vi.fn();
    expect(deploymentScope({ name: 'workflow_dispatch' }, run).skip).toBe(
      false,
    );
    expect(run).not.toHaveBeenCalled();
  });
});
