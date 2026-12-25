# MediaCast

A phone app that casts to a Google Cast device (e.g. a Mi Box S / Chromecast)
from two legitimate sources:

1. **Jellyfin tab** — browse your own self-hosted Jellyfin media server and
   cast titles directly to the TV.
2. **Local Media tab** — pick a video/audio/photo file on your phone to cast
   (direct phone-file casting needs a small local HTTP server on-device to
   serve the picked file to the Cast receiver — not yet implemented, tracked
   as a follow-up).

There is deliberately no generic web browser, site stream-sniffer, or ad
blocker in this app — casting is limited to content from a server you
configure yourself (Jellyfin) or files already on your device.

## Setup

```bash
npm install
npx expo install
```

Then either run on a connected/emulated Android device with a dev client:

```bash
npx expo run:android
```

or build a standalone APK via EAS:

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

## Configuring the Jellyfin tab

In the app's Settings tab, fill in:

- **Server URL** — e.g. `http://192.168.1.50:8096` on your LAN, or your
  Jellyfin machine's Tailscale hostname/IP for remote access (e.g.
  `http://optiplex.tailxxxx.ts.net:8096`).
- **API Key** — generate one in Jellyfin's dashboard under
  Settings → API Keys.
- **User Id** — found in Jellyfin's dashboard under
  Settings → Users → (your user); the Id is in that page's URL.

## Project layout

```
App.tsx                         Tab navigation (Jellyfin / Local Media / Settings)
src/
  types.ts                      Shared TypeScript types
  services/jellyfin.ts          Minimal Jellyfin REST client
  components/
    JellyfinTab.tsx             Browse + cast from your Jellyfin library
    LocalMediaTab.tsx           Pick + cast a local phone file
    SettingsTab.tsx             Jellyfin server connection settings
```
