# Repline

A workout log for gym and calisthenics, for iOS and Android. Built with Expo (React Native) and TypeScript. "Repline" is a working name.

## Run it on your phone

1. Install [Node.js](https://nodejs.org) 22 or newer, and the **Expo Go** app on your phone.
2. In this folder:

   ```sh
   npm install
   npx expo start
   ```

3. Scan the QR code with your camera (iPhone) or Expo Go (Android). Keep the phone and computer on the same Wi-Fi.

Press `w` in the terminal for a browser preview.

## Checks

```sh
npm run typecheck
npm test
```

## Where things are

| Folder | What it holds |
|---|---|
| `src/app` | Screens. Each file is a route (Expo Router) |
| `src/components` | Shared interface parts and the animated athlete |
| `src/lib/logic.ts` | Records, reports and CSV export. No UI, fully testable |
| `src/lib/exercises.ts`, `plans.ts` | Built-in exercises and template weeks |
| `src/lib/figure.ts` | Poses for the athlete. Each move is two poses |
| `src/lib/store.ts` | App state and saving |
| `src/lib/storage.ts`, `files.ts` | On-device storage and photos. The `.web.ts` versions are for the browser preview |

## How it behaves

- All data stays on the phone. There is no account or server.
- A record is more weight, or more reps (or seconds) at the same weight. The first log of an exercise is a baseline, not a record.
- Weight lifted is weight × reps. Body weight is not counted.
- The app reports facts from the log. It does not give training advice.

## Not built yet

Rest-timer notification when the phone is locked, backup and restore, yearly report, Pro payments, and the Apple Watch and Wear OS apps.

Before a store build, set `ios.bundleIdentifier` and `android.package` in `app.json`. They cannot change after release.
