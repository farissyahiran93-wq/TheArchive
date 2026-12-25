# V17 public player audit

**Local Firebase demo passed. Production remains blocked.** The approved scope is the exact player build produced with .env.firebase.example, not the staff build, a real project or a hosting target.

## Why the old check failed

The prior release inventory describes the V15.1 shell. V16 added catalog adapters and a second save interface. V17 changed the authentication client and local storage scope. These changes affected application sources, third-party imports, generated JavaScript names, the HTML entry and the containing chunks of all three virtual helpers. The old inventory correctly rejected these differences. A shared graph location also allowed a later Playwright build to replace audit evidence.

## Reviewed changes

The [V17 inventory](V17_PUBLIC_DEMO_INVENTORY.json) records an exact delta against the byte-pinned V15.1 inventory. The loader keeps all original classifications. Six additional public modules are confined to src/platform. Other new application and server files are private by default. Extra build inputs are excluded from the public graph.

|Module|Public purpose and boundary|
|---|---|
|firebase.ts|Web Auth, local simulator selection, account binding and authenticated API transport. No Admin SDK.|
|google.ts|Chooses one provider and initiates login. No server credentials.|
|integrations.ts|Compiled adapter registry and version checks. No additional story is registered.|
|manifest.ts|Manifest, episode sequence and content digest validation. No screenplay.|
|storageKey.ts|Separates local storage by backend, project, UID and story.|
|storyService.ts|Draft persistence, conflict checks, restart receipts and settings. No entitlement or payment authority.|

The three scripts and their HTML entry have explicit digests. Stylesheets and public media retain their original allowlists. Of 38 resolved third-party files, 27 match prior file and lock integrity records. Eleven cover Firebase Web App, Auth, supporting components, logging, utilities and the SDK's nested idb dependency. The nested package is checked against its own installed version and exact lockfile path. All 944 input files, 71 outputs, three virtual helpers and 61 protected objects are checked. The audit retains the current and historical protected narrative checks, source map bans, media restrictions, secret detection and signed delivery boundary.

The graph digest is `4a682a905beb1507a8c288f4bfaecc439948ebcd417541c67d55f9a256008b04`. The Firebase graph lives at dist-ssr/v17-inventory/public-module-graph.json. The Playwright fixture and historical graph have separate locations. No build task refreshes the review inventory.

## Rejection tests

All 17 local tests passed. They cover the original release checks and deployment guard plus V17 checks for a changed baseline, inherited classifications, nested package substitution, digest, integrity and version drift, a replaced script containing a privileged configuration marker, untracked JavaScript and a copied private asset under a different name. The tampered files exist only in temporary test directories.

See the [setup guide](V17_FIREBASE_SETUP_GUIDE.md) for commands. Local evidence is in dist-ssr/v17-reviewed-build.log and dist-ssr/v17-reviewed-tests.log. A passing demo never authorizes a Vercel release or Firebase writes.
