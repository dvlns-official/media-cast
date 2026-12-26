# MediaCast

A phone app that casts to a Google Cast device (e.g. a Mi Box S / Chromecast)
from the media servers you run yourself — one unified library view instead
of hopping between each platform's own app.

## Sources

MediaCast uses a `MediaSourceAdapter` contract (see `src/types.ts`) so each
backend is just an adapter behind one UI:

- **Jellyfin** (`src/services/jellyfin.ts`) — your own self-hosted Jellyfin
  server, authenticated with an API key you generate.
- **Plex** (`src/services/plex.ts`) — your own Plex Media Server, authenticated
  with your account's X-Plex-Token.

Add as many servers as you like in the Settings tab; the Library tab shows a
source switcher when more than one is configured, and browsing/casting works
identically across both.

Adding a third source later (e.g. Emby) means writing one more file that
implements `MediaSourceAdapter` and registering it in
`src/services/sources.ts` — the UI and cast logic don't change.

There is deliberately no generic web browser, site stream-sniffer, or ad
blocker in this app — every source is a server you configure and authenticate
to yourself.

## Local Media tab

Pick a video/audio/photo file on your phone to cast. Direct phone-file
casting needs a small local HTTP server on-device to serve the picked file
to the Cast receiver — not yet implemented, tracked as a follow-up. In the
meantime, add files to your Jellyfin/Plex library and cast from the Library
tab.

## A note on the Google Cast Android setup (`plugins/withGoogleCastManual.js`)

`react-native-google-cast`'s own Expo config plugin only knows how to patch
a Java `MainActivity.java` at prebuild time. Expo SDK 51 / React Native 0.74
generate a Kotlin `MainActivity.kt` by default, and the library's plugin
throws ("does not support kotlin MainActivity yet") instead of patching it,
which aborts the whole prebuild.

Rather than fight that upstream code path, `app.json` does **not** list
`"react-native-google-cast"` as a plugin. Instead it lists our own
`./plugins/withGoogleCastManual.js`, which does the same two things the
library's plugin would have done, written for Kotlin:

1. Adds the `OPTIONS_PROVIDER_CLASS_NAME` `<meta-data>` entry to
   `AndroidManifest.xml`.
2. Adds the `CastContext.getSharedInstance(this)` lazy-init call to
   `MainActivity.kt`'s `onCreate`.

The library's Gradle-side autolinking (the `play-services-cast-framework`
dependency, the native Java/Kotlin cast module itself) is untouched and
still applies automatically — only the broken prebuild *mod* is replaced.

If a future version of `react-native-google-cast` adds proper Kotlin
support, this workaround plugin can be removed and
`"react-native-google-cast"` added back to the `plugins` array directly.

## A note on the Cast Framework version pin (`plugins/withGoogleCastFrameworkVersionPin.js`)

Separately, `react-native-google-cast`'s Gradle autolinking resolves
`play-services-cast-framework` with a floating `+` version by default. That
can silently pull in a release whose transitive `androidx.mediarouter` /
`androidx.core` dependencies require a newer `compileSdk`/Android Gradle
Plugin than this project's RN 0.74 / AGP 8.2.1 template supports, failing
at the `checkDebugAarMetadata` Gradle task with errors like "requires
compileSdkVersion 37" or "requires Android Gradle plugin 9.1.0 or higher".

`withGoogleCastFrameworkVersionPin.js` adds a `resolutionStrategy.force` to
`android/app/build.gradle` pinning `play-services-cast-framework` to
`21.4.0`, a version known to work with `compileSdk 34`/AGP 8.2.1. If you
upgrade Expo/React Native (and therefore AGP) later, this pin can likely be
removed or bumped.

## Setup

```bash
npm install
npx expo install
```

Run on a connected/emulated Android device with a dev client:

```bash
npx expo run:android
```

or build a standalone APK via EAS:

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

## Configuring a server

In the app's Settings tab, pick Jellyfin or Plex and fill in:

**Jellyfin**
- **Server URL** — e.g. `http://192.168.1.50:8096` on your LAN, or your
  Jellyfin machine's Tailscale hostname/IP for remote access.
- **API Key** — Jellyfin dashboard → Settings → API Keys → create a new key.
- **User Id** — Jellyfin dashboard → Settings → Users → (your user); the Id
  is in that page's URL.

**Plex**
- **Server URL** — e.g. `http://192.168.1.50:32400` on your LAN, or your
  server's Tailscale hostname/IP for remote access.
- **X-Plex-Token** — your own account/server token, per Plex's support docs
  on finding an authentication token.

## Project layout

```
App.tsx                         Tab navigation (Library / Local Media / Settings)
plugins/
  withGoogleCastManual.js       Kotlin-compatible Google Cast Android setup (see above)
src/
  types.ts                      Shared types incl. MediaSourceAdapter contract
  services/
    jellyfin.ts                 Jellyfin adapter
    plex.ts                     Plex adapter
    sources.ts                  Adapter registry (dispatch by source kind)
  components/
    LibraryTab.tsx              Unified browse + cast across all configured sources
    LocalMediaTab.tsx           Pick + cast a local phone file
    SettingsTab.tsx             Add/remove Jellyfin and Plex servers
```
