# Authentication and roles · V16 proposal

## V16 local implementation · 23 December 2026

~~~mermaid
flowchart TD
 A[Google PKCE] --> B[Supabase Auth session]
 B --> C[getUser and session subject check]
 C --> D[v16_account and v16_role]
 D -->|player| E[v15_profile and stable support ID]
 E --> F[Name if needed then Library]
 D -->|challenge or operator| G[Separate admin entry]
 G --> H[Verify MFA and role again]
 H --> I[v16_console]
 C -->|expired or changed| J[Clear view and reauthenticate]
~~~

Both entries use src/platform/google.ts and greyhaven-google-v14. Use the same origin. Staff role comes from active admin_users and a verified Google subject. ANALYST receives no console. Active ADMIN and SUPER_ADMIN require aal2. Only a SUPER_ADMIN explicitly flagged platform_owner is an owner. No role is implicitly bootstrapped. Simulated callback and database checks do not verify hosted OAuth, real TOTP or account linking.

[Validation results and open gates](V16_IMPLEMENTATION_AND_VALIDATION_REPORT.md)

## Phase A and B record retained for comparison


## Verified path

src/Account.tsx configures Google OAuth PKCE with a dedicated greyhaven-google-v14 store, session persistence, refresh and redirect to the site root. It checks the user, calls v15_profile and rechecks session ownership before bindAccount. PGRST202 has a specific profile-unavailable message. The missing production routine accounts for the known failure after Google succeeds. A successful OAuth handshake alone cannot authorize cloud restore.

Pending v15_profile() calls v14_profile() and adds a catalog and Greyhaven progress. It is a write-capable function. v14_profile checks non-anonymous Google claims, inserts by auth.uid() with conflict handling and updates last activity. Existing players must match the active row. v14_assign_id protects the backfilled support ID. A UUID is the owner. The public ID is a lookup aid. Avatar suggestions from provider metadata are presentation only. Review activity-write frequency and whether an operator should ever acquire a player profile on login.

~~~mermaid
sequenceDiagram
 participant B as Browser
 participant A as Supabase Auth
 participant S as Platform
 participant D as Database
 B->>A: Google PKCE with validated return intent
 A-->>B: Callback and session
 B->>S: Session and requested surface
 S->>A: Verify user and current assurance
 S->>D: Resolve trusted role for subject
 alt Player surface
 S->>D: v15_profile as caller
 D-->>B: Stable ID and onboarding or library
 else Operator requested
 S->>D: Require active operator and AAL2
 D-->>B: Allowed dashboard or denial
 end
~~~

The role router above is proposed. Preserve the current separation of operator and player sessions until tested. Do not let a stale callback switch an open story to a different account. On logout stop writes, retain unsynced data in the original scope, release runtime URLs, sign out, clear in-memory authority and require a clean rebind. Fail closed on expired, revoked or changed subject. Display retry on temporary failure and separate provider cancellation from missing database service.

## Legacy recovery decision required

src/backend/playerBackend.ts uses persisted anonymous sessions for permitted historical registration and rejects unapproved recreation. src/backend/accountScope.ts binds local data to the owner, presently with Greyhaven fixed. The new Google session store does not import old refresh tokens. No linkIdentity call was found. Four anonymous owners with four saves and two separate Google identities without profiles cannot be paired by inference.

**Recommendation for owner approval:** keep unverified saves in their original ownership indefinitely pending a retention decision. If the original session is available, prove it server-side before asking for explicit upgrade consent. Test the [Supabase anonymous upgrade](https://supabase.com/docs/guides/auth/auth-anonymous) and [identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking) in a disposable project only. The proposed transaction uses a single-use callback intent, short expiry, same subject, concurrency protection and revalidation of linked identities. Require unchanged UUID, ID, receipts, saves and grants. Reject already-associated Google accounts, lost sessions, account switches and mismatched subjects. Interrupted operations must recheck provider state without repeating a grant. A merger would require a separate approved workflow and proof of both identities.

Synthetic database tests established same-subject continuity and cross-owner denial. No provider-level linking has been demonstrated. Never post or copy credentials between domains.

## Role policy

Keep player as the default authenticated capability. Preserve ANALYST as a restricted reporting permission. ADMIN may perform approved operational commands. SUPER_ADMIN currently has elevated access but does not by itself establish the business owner. Establish an explicit owner binding with independent bootstrap verification before delegating role management. Require MFA and recent reauthentication, prevent self-elevation and loss of the last owner, and audit both success and denial. No role authority in localStorage, display name, email or editable metadata.

Acceptance requires one profile after simultaneous callbacks, the same ID after refresh and device change, blocked expired sessions, no cross-account writes, and operator denial for every non-member or inadequate session. See [admin controls](ADMIN_MANAGEMENT_GUIDE.md).
