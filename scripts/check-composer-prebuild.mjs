import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';

const root = process.cwd();
mkdirSync(join(root, '.expo'), { recursive: true });
const temporary = mkdtempSync(join(root, '.expo', 'composer-check-'));
try {
  for (const name of [
    'package.json',
    'app.json',
    'app.config.ts',
    'eas-project.json',
    'eas.json',
    'tsconfig.json',
    'assets',
    'plugins',
  ])
    cpSync(join(root, name), join(temporary, name), { recursive: true });
  symlinkSync(
    resolve(root, 'node_modules'),
    join(temporary, 'node_modules'),
    'dir',
  );
  execFileSync(
    'npx',
    [
      '--no-install',
      'expo',
      'prebuild',
      '--platform',
      'android',
      '--no-install',
    ],
    { cwd: temporary, stdio: 'pipe', timeout: 120000 },
  );
  const base = join(temporary, 'android/app/src/main');
  const manifest = readFileSync(join(base, 'AndroidManifest.xml'), 'utf8');
  const styles = readFileSync(join(base, 'res/values/styles.xml'), 'utf8');
  const pkg = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8')).expo
    .android.package;
  const source = readFileSync(
    join(base, 'java', ...pkg.split('.'), 'RoutineLogComposerActivity.kt'),
    'utf8',
  );
  assert.equal(
    (manifest.match(/android:name="\.RoutineLogComposerActivity"/g) ?? [])
      .length,
    1,
  );
  assert.match(manifest, /android:host="compose"/);
  assert.equal(
    (manifest.match(/android:scheme="routinelog-composer"/g) ?? []).length,
    1,
    'Only the dedicated activity may handle the composer scheme.',
  );
  const mainActivity =
    manifest.match(
      /<activity android:name="\.MainActivity"[\s\S]*?<\/activity>/,
    )?.[0] ?? '';
  assert.doesNotMatch(mainActivity, /android:scheme="routinelog-composer"/);
  assert.match(manifest, /android:taskAffinity="[^"]+\.composer"/);
  assert.match(
    manifest,
    /android:name="\.MainActivity"[^>]+android:theme="@style\/Theme.App.SplashScreen"/,
  );
  // expo-dev-client may already declare SYSTEM_ALERT_WINDOW. The composer
  // uses an ordinary activity and must not require any permission on entry.
  const composerActivity =
    manifest.match(
      /<activity android:name="\.RoutineLogComposerActivity"[^>]+>/,
    )?.[0] ?? '';
  assert.doesNotMatch(composerActivity, /android:permission=/);
  assert.match(styles, /name="RoutineLogComposerTheme"/);
  assert.match(styles, /name="android:windowIsTranslucent">true</);
  assert.match(
    source,
    /getMainComponentName\(\): String = "RoutineLogComposer"/,
  );
  assert.match(source, /finishAndRemoveTask\(\)/);
  console.log(
    'Composer prebuild verified: dedicated translucent activity, isolated task, and unchanged main splash theme.',
  );
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
