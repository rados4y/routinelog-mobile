const {
  withAndroidManifest,
  withAndroidStyles,
  withDangerousMod,
} = require('expo/config-plugins');
const { mkdir, writeFile } = require('node:fs/promises');
const path = require('node:path');

const activityName = '.RoutineLogComposerActivity';
const themeName = 'RoutineLogComposerTheme';
// Keep native source in the plugin itself so Expo fingerprint hashes every edit.
function activitySource(packageName) {
  return `package ${packageName}

import android.content.Intent
import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import expo.modules.ReactActivityDelegateWrapper

/** A normal translucent activity: no SYSTEM_ALERT_WINDOW permission or service. */
class RoutineLogComposerActivity : ReactActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    setTheme(R.style.RoutineLogComposerTheme)
    super.onCreate(null)
  }

  override fun getMainComponentName(): String = "RoutineLogComposer"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
    ReactActivityDelegateWrapper(
      this,
      BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
      object : DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled) {
        override fun getLaunchOptions(): Bundle = (super.getLaunchOptions() ?: Bundle()).apply {
          putString("initialUri", this@RoutineLogComposerActivity.intent?.data?.toString() ?: "")
        }
      }
    )

  override fun onNewIntent(intent: Intent) {
    // This root reads launch props, not the global Router Linking listener.
    // Recreate with the new date/kind instead of reusing stale form state.
    setIntent(intent)
    recreate()
  }

  override fun invokeDefaultOnBackPressed() {
    // Finish this ephemeral task only; never background or close MainActivity.
    finishAndRemoveTask()
  }
}
`;
}

function withQuickComposer(config) {
  const packageName = config.android?.package;
  if (!packageName || !/^[a-zA-Z_]\w*(\.[a-zA-Z_]\w*)+$/.test(packageName))
    throw new Error('Quick composer needs a valid Android package.');
  config = withAndroidManifest(config, (mod) => {
    const app = mod.modResults.manifest.application[0];
    app.activity = (app.activity ?? []).filter(
      (activity) => activity.$['android:name'] !== activityName,
    );
    app.activity.push({
      $: {
        'android:name': activityName,
        'android:theme': `@style/${themeName}`,
        'android:exported': 'true',
        'android:excludeFromRecents': 'true',
        'android:taskAffinity': `${packageName}.composer`,
        'android:launchMode': 'standard',
        'android:windowSoftInputMode': 'adjustResize',
        'android:configChanges':
          'keyboard|keyboardHidden|orientation|screenSize|screenLayout|uiMode',
      },
      'intent-filter': [
        {
          action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
          category: [
            { $: { 'android:name': 'android.intent.category.DEFAULT' } },
            { $: { 'android:name': 'android.intent.category.BROWSABLE' } },
          ],
          data: [
            {
              $: {
                'android:scheme': 'routinelog-composer',
                'android:host': 'compose',
              },
            },
          ],
        },
      ],
    });
    return mod;
  });
  config = withAndroidStyles(config, (mod) => {
    const styles = mod.modResults.resources.style ?? [];
    mod.modResults.resources.style = styles.filter(
      (style) => style.$.name !== themeName,
    );
    mod.modResults.resources.style.push({
      $: { name: themeName, parent: 'AppTheme' },
      item: Object.entries({
        'android:windowIsTranslucent': 'true',
        'android:windowBackground': '@android:color/transparent',
        'android:colorBackgroundCacheHint': '@null',
        'android:backgroundDimEnabled': 'true',
        'android:backgroundDimAmount': '0.32',
        'android:windowNoTitle': 'true',
        'android:windowFullscreen': 'false',
        'android:windowDisablePreview': 'true',
        'android:windowActionModeOverlay': 'true',
        'android:statusBarColor': '@android:color/transparent',
        'android:navigationBarColor': '@android:color/transparent',
      }).map(([name, value]) => ({ $: { name }, _: value })),
    });
    return mod;
  });
  return withDangerousMod(config, [
    'android',
    async (mod) => {
      const directory = path.join(
        mod.modRequest.platformProjectRoot,
        'app/src/main/java',
        ...packageName.split('.'),
      );
      await mkdir(directory, { recursive: true });
      await writeFile(
        path.join(directory, 'RoutineLogComposerActivity.kt'),
        activitySource(packageName),
      );
      return mod;
    },
  ]);
}
module.exports = withQuickComposer;
module.exports.activitySource = activitySource;
