const { withAppBuildGradle } = require('@expo/config-plugins');

/**
 * react-native-google-cast's Android Gradle integration resolves
 * `com.google.android.gms:play-services-cast-framework` with a floating
 * `+` version by default (per the library's own docs), which can pull in
 * a release whose transitive androidx.mediarouter/androidx.core deps need
 * a newer compileSdk/AGP than this project's RN 0.74 / AGP 8.2.1 template
 * supports ("requires compileSdkVersion 37", "requires Android Gradle
 * plugin 9.1.0 or higher").
 *
 * A resolutionStrategy.force pin guarantees Gradle resolves exactly this
 * version everywhere in the dependency graph, regardless of what version
 * string autolinking itself asked for.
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

    const block = `
${MARKER}
configurations.all {
    resolutionStrategy {
        force 'com.google.android.gms:play-services-cast-framework:${CAST_FRAMEWORK_VERSION}'
    }
}
`;

    config.modResults.contents += block;
    return config;
  });
}

module.exports = withGoogleCastFrameworkVersionPin;
