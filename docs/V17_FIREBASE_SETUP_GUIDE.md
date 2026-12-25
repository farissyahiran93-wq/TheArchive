# Local setup

Use Node 26, npm, Java 21 and Firebase CLI 15.27 as tested. Use a disposable checkout with existing private V15 delivery manifests and QA fixtures. Clear inherited VITE_*, ARCHIVE_BACKEND, FIREBASE_* and FIRESTORE_* overrides before using the example. Node gives existing process variables priority. Do not copy production secrets into the checkout.

1. Install from the lockfile with npm ci. Check java -version and firebase --version.
2. In terminal one run npm run firebase:emulators. Confirm demo-thearchive, Auth 127.0.0.1 port 9099 and Firestore port 8080. No Docker or Supabase is required.
3. In terminal two run npm run firebase:test against disposable emulator data. This seeds synthetic users, products and grants. Never export the demo into another environment.
4. Run npm run firebase:opening then npm run firebase:build then npm run firebase:local. The local server binds 127.0.0.1 port 4398. Open http://localhost:4398/login. Use the labeled simulation. Each fresh tab session can use a separate synthetic subject.
5. Run node scripts/v17-browser.mjs in another terminal with Chrome installed. Run npm run firebase:audit to recheck the built player. Use Ctrl+C in the server and emulator terminals when finished.

## Verify the local public build

Run these commands from the repository root with the existing private delivery fixtures available. The build and audit do not require running emulators.

    npm run build:public:v17
    node --test --test-concurrency=1 scripts/v17-audit.node.mjs scripts/audit-public-soft-launch.node.mjs scripts/v16.node.mjs

The first command builds dist-ssr/v17-player, writes its dependency graph outside the hosting root and runs both the release audit and supplemental asset check. The same gate runs before the admin build in npm run firebase:build. Use the Firebase scripts for this local profile. The legacy deployment command and its preflight remain separate.

The [V17 review](V17_PUBLIC_AUDIT.md) applies only to the demo-thearchive output. A different project, entry script, lockfile, dependency, graph or public asset requires a new reviewed build. Do not copy demo pins into a production inventory.

The opening packager reads dist-ssr/v15-delivery/manifest.json and runtime-manifest.json. Tests read dist-ssr/qa-entries and the controlled V10 fixture. Missing owner artifacts must be restored from trusted local copies. Never publish dist, dist-ssr, the admin build or the opening directory as a player root.

## Future console verification

After separate approval, in Firebase Console select TheArchive, project thearchive-ad91f. Under Project settings → General → Your apps select the existing web app and compare all six web config values with the runbook. Under Authentication → Sign-in method confirm Google, support email and no anonymous provider. In Authentication → Settings → Authorized domains check localhost, thearchive-ad91f.firebaseapp.com, thearchive-ad91f.web.app, www.thearchivegame.space and thearchivegame.space. Confirm Cloud Firestore database (default), Spark and default-deny rules. Do not initialize Storage or enable billing. See [Firebase Google authentication](https://firebase.google.com/docs/auth/web/google-signin).
