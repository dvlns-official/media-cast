const { withAppBuildGradle } = require('@expo/config-plugins');

/**
 * Two related fixes for react-native-google-cast's Android Gradle setup
 * on Expo SDK 51 / RN 0.74:
 *
 * 1. Version pin: the library's Gradle autolinking resolves
 *    `com.google.android.gms:play-services-cast-framework` with a
 *    floating `+` version by default, which can pull in a release whose
 *    transitive androidx.mediarouter/androidx.core deps need a newer
 *    compileSdk/AGP than this project's AGP 8.2.1 template supports.
 *    A resolutionStrategy.force pins it to a known-compatible version.
 *
 * 2. Direct dependency: with a resolutionStrategy alone, :app's own Kotlin
 *    compile classpath may not actually see the CastContext class —
 *    "Unresolved reference: CastContext" even though the import line is
 *    syntactically correct — because resolutionStrategy only constrains
 *    a version IF something already requests that artifact on this
 *    module's classpath; it doesn't add the dependency itself. Our
 *    MainActivity.kt (added by withGoogleCastManual.js) directly
 *    references CastContext, so :app needs its own explicit
 *    implementation dependency on play-services-cast-framework, not just
 *    a transitive one via the react-native-google-cast library module.
 *
 * 21.4.0 matches the castFrameworkVersion react-native-google-cast's own
 * docs/android build.gradle default at the time of writing:
 * https://react-native-google-cast.github.io/docs/getting-started/installation
 */
const CAST_FRAMEWORK_VERSION = '21.4.0';
const MARKER = '// withGoogleCastFrameworkVersionPin';

function withGoogleCastFrameworkVersionPin(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.contents.includes(MARKER)) {
      return config; // already applied (e.g. re-run of prebuild)
    }

    let contents = config.modResults.contents;

    // Add the direct dependency inside the existing dependencies { } block.
    const directDependencyLine = `    implementation "com.google.android.gms:play-services-cast-framework:${CAST_FRAMEWORK_VERSION}" ${MARKER}`;
    if (/dependencies\s*\{/.test(contents)) {
      contents = contents.replace(
        /dependencies\s*\{/,
        `dependencies {\n${directDependencyLine}`
      );
    } else {
      // No dependencies block found (shouldn't happen) — append one.
      contents += `\ndependencies {\n${directDependencyLine}\n}\n`;
    }

    // Also force the version everywhere else in the graph for consistency.
    contents += `
${MARKER} resolutionStrategy
configurations.all {
    resolutionStrategy {
        force 'com.google.android.gms:play-services-cast-framework:${CAST_FRAMEWORK_VERSION}'
    }
}
`;

    config.modResults.contents = contents;
    return config;
  });
}

module.exports = withGoogleCastFrameworkVersionPin;
