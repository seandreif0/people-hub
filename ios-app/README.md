# People Hub iOS

Expo (React Native + TypeScript) port of the People Hub demo (root Express app) and the myS&P member portal (`../mysp-demo-app`). It runs fully offline — no Express server needed.

- **Tabs:** Home, Time Off, Benefits, Directory, myS&P (Dashboard, Claims → Claim Detail, Coverage, ID Cards, Find Care, Pharmacy).
- **Data:** imported directly from `../data.json` and `../mysp-demo-app/src/data` + `src/utils` (see `src/shared/data.ts`), so web and mobile stay in sync.
- **Time off:** same validation as `server.js` (known leave type, `YYYY-MM-DD` dates, end ≥ start, 500-char note, `REQ-1000+n` ids). Submitted requests persist in AsyncStorage.
- **Auth:** mock, like `mysp-demo-app/src/auth` — any non-empty username and password signs in; the flag persists in AsyncStorage.

All people, members and claims are fictional demo data.

## Run locally

Requires Node.js 20+ and Xcode with an iOS simulator.

```bash
cd ios-app
npm install
npx expo start --ios
```

Checks:

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
npm test            # time-off validation tests (node --test)
```

## TestFlight build with EAS

`eas.json` defines three profiles: `simulator` (iOS simulator build), `preview` (internal ad hoc) and `production` (App Store / TestFlight, build number auto-incremented remotely).

1. Install the CLI and sign in: `npx eas-cli@latest login` (or install globally with `npm install -g eas-cli` and use `eas`).
2. Set a bundle identifier you own in `app.json` → `expo.ios.bundleIdentifier` (the placeholder is `com.example.peoplehub`).
3. Link the project once from this directory: `npx eas-cli@latest init` (adds `extra.eas.projectId` to `app.json`).
4. Build and submit to TestFlight in one step:

   ```bash
   npx eas-cli@latest build --platform ios --profile production --auto-submit
   ```

   EAS prompts for your Apple Developer account, creates/reuses the distribution certificate and provisioning profile, and creates the App Store Connect app record if needed. To submit an existing build instead: `npx eas-cli@latest submit --platform ios --latest`.
5. After App Store Connect finishes processing, the build appears under TestFlight; add internal testers there.

Run EAS commands from `ios-app/` — it is the Expo project root in this repo. `app.json` sets `ITSAppUsesNonExemptEncryption: false` so builds skip the export-compliance prompt.
