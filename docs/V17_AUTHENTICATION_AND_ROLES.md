# Identity and staff

The browser persists Auth state, waits for restoration, prevents duplicate popups, obtains an ID token and retries a 401 once with forced refresh. A Google popup is configured for real web sign-in. Local simulation uses a synthetic provider credential against the Auth emulator only. No automatic anonymous fallback. Bootstrap runs in a transaction and never replaces an existing public ID. Only the display name is user-editable. A changed UID requires reload.

PLAYER is the default. ADMIN and OWNER require the exact [custom claim](https://firebase.google.com/docs/auth/admin/custom-claims) and matching active adminUsers document. Staff land on /admin. Player view is a per-tab routing preference and grants no authority. Existing V16 staff assurance is preserved as a live denial unless a verified second factor is present. The Firebase browser flow does not yet implement live enrollment or challenge. Review [Firebase web MFA prerequisites](https://firebase.google.com/docs/auth/web/multi-factor) and agree on a Spark-compatible solution before enabling staff access. Do not relax the gate.

## Manual initialization

On a trusted workstation after separate approval, independently verify the operator's Google account, provider and Firebase UID under Authentication → Users. Require a second operator to confirm the exact UID. Never derive it from a Player ID or email. Set the backend environment only for the intended target. For disposable demo use only, run

    node --env-file=.env.firebase.example scripts/v17-staff.mjs UID OWNER confirm-UID

Replace both UID occurrences. ADMIN follows the same procedure. PLAYER disables the registry entry and removes effective staff privilege. The script marks the registry inactive, writes an audit record, sets claims through Admin, revokes refresh tokens and enables the matching staff registry on success. A partial failure must be investigated with the registry inactive. Sign out and sign back in. Verify denial for an unrelated account. No live bootstrap was executed.
