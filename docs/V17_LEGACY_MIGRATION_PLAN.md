# Recovery and rehearsal

The [read-only manifest](V17_MIGRATION_MANIFEST.json) records the prior [authorized restore](V151_BACKUP_READINESS_20261221.md). That check covered 53 table fingerprints and 35 source migrations. The local tree now has 41 migrations. Source payment history was not established. No fresh export, decryption or external lookup was attempted. The four anonymous runs remain unresolved. Neither Google identity has an established claim to any run.

Run node scripts/v17-rehearsal.mjs for an in-memory rehearsal with four synthetic records. It rejects an unverified subject, preserves one historical ID with simulated dual proof, blocks duplicate mapping, compares restored content hashes and checks the unchanged original set. The emulator suite separately verifies Firestore restoration and account isolation. There is no production importer.

## Future controlled procedure

1. Obtain separate authorization and an immutable encrypted backup. Restore only in isolation. Compare counts, schema history, player IDs, run ownership, save bytes, requests, revisions, completed reviews and object hashes with source evidence.
2. Obtain informed player consent, validate the still-active original Supabase subject server-side on its original origin, and independently verify a recent Firebase Google ID token. Bind both to the same short-lived single-use challenge. Require an independent operator to sign the mapping record. Email, names, Player IDs, screenshots, local saves and browser possession alone cannot establish this.
3. Reject any reused source UUID, Firebase UID, Player ID, conflicting existing profile or unverified claim. Resolve preexisting Firebase registrations manually before onboarding. Keep unresolved rows encrypted with the legacy recovery path. Do not reset or create anonymous identities.
4. Before opening registration, reserve each approved historical ID and profile atomically. Preserve immutable source run IDs, prior requests and revisions. Reconcile any product or payment entitlement separately. Never derive completion, ownership or staff privilege from a save. Verify independent counts, content digests, timestamps, two-account denials and duplicate-replay behavior before releasing a mapping.
5. If verification fails, stop intake and isolate the new namespace. Retain both ledgers, legacy sessions, encrypted backup, original databases, Storage objects and IndexedDB. Follow the rollback runbook. No destructive cleanup.
