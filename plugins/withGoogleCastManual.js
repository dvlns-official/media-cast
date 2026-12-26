const { withMainActivity, withAndroidManifest, AndroidConfig } = require('@expo/config-plugins');

/**
 * Manual Google Cast Android setup, replacing react-native-google-cast's own
 * Expo config plugin.
 *
 * Why: that plugin's prebuild mod only knows how to patch a Java
 * MainActivity.java. Expo SDK 51 / RN 0.74 generates a Kotlin
 * MainActivity.kt by default, and the plugin throws
 * ("does not support kotlin MainActivity yet") instead of patching it,
 * which aborts the whole prebuild. Rather than fight that upstream code
 * path, this plugin does the two things it would have done, but for
 * Kotlin: adds the CastOptionsProvider <meta-data> entry to
 * AndroidManifest.xml, and the CastContext.getSharedInstance(this)
 * lazy-init call to onCreate.
 *
 * Reference (Java version of the same steps):
 * https://react-native-google-cast.github.io/docs/getting-started/setup
 */
function withGoogleCastManual(config) {
  config = withAndroidManifestCastProvider(config);
  config = withMainActivityCastInit(config);
  return config;
}

function withAndroidManifestCastProvider(config) {
  return withAndroidManifest(config, (config) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(config.modResults);
    app['meta-data'] = app['meta-data'] || [];

    const metaDataName = 'com.google.android.gms.cast.framework.OPTIONS_PROVIDER_CLASS_NAME';
    const already = app['meta-data'].find(
      (m) => m.$['android:name'] === metaDataName
    );
    if (!already) {
      app['meta-data'].push({
        $: {
          'android:name': metaDataName,
          'android:value': 'com.reactnative.googlecast.GoogleCastOptionsProvider',
        },
      });
    }

    return config;
  });
}

function withMainActivityCastInit(config) {
  return withMainActivity(config, (config) => {
    if (config.modResults.language !== 'kt') {
      // Java MainActivity — not our situation here, leave untouched.
      return config;
    }

    const lines = config.modResults.contents.split('\n');

    // 1. Ensure the CastContext import is present. Insert it right after
    //    the LAST existing import line (or after the package line if there
    //    are no imports yet), rather than relying on a single regex against
    //    the whole file — this is robust to template variations in
    //    comments/blank lines around the package declaration.
    const importLine = 'import com.google.android.gms.cast.framework.CastContext';
    const hasImport = lines.some((l) => l.trim() === importLine);

    if (!hasImport) {
      let lastImportIdx = -1;
      let packageIdx = -1;
      lines.forEach((l, i) => {
        const trimmed = l.trim();
        if (trimmed.startsWith('import ')) lastImportIdx = i;
        if (packageIdx === -1 && trimmed.startsWith('package ')) packageIdx = i;
      });

      const insertAfter = lastImportIdx !== -1 ? lastImportIdx : packageIdx;
      if (insertAfter !== -1) {
        lines.splice(insertAfter + 1, 0, importLine);
      } else {
        // No package/import line found at all (shouldn't happen) — prepend.
        lines.unshift(importLine);
      }
    }

    let contents = lines.join('\n');

    // 2. Ensure the lazy-init call is present inside onCreate.
    if (!contents.includes('CastContext.getSharedInstance')) {
      const initLine = '    CastContext.getSharedInstance(this)';
      if (/override fun onCreate\(/.test(contents)) {
        contents = contents.replace(
          /(override fun onCreate\([^)]*\)\s*\{\n)/,
          `$1${initLine}\n`
        );
      } else {
        contents = contents.replace(
          /(class MainActivity\s*:\s*ReactActivity\(\)\s*\{\n)/,
          `$1\n  override fun onCreate(savedInstanceState: android.os.Bundle?) {\n    super.onCreate(savedInstanceState)\n${initLine}\n  }\n`
        );
      }
    }

    config.modResults.contents = contents;
    return config;
  });
}

module.exports = withGoogleCastManual;
