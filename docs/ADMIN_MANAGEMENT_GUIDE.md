# Operator portal and owner governance

## V16 local implementation · 23 December 2026

~~~mermaid
flowchart LR
 Subject[Supabase session] --> Role[v16_role]
 Role -->|player| Deny[Denied]
 Role -->|challenge| MFA[Enroll or verify TOTP]
 MFA --> Check[Verify role and aal2 on server]
 Role -->|admin or owner| Check
 Check --> Read[v16_console and V14 search]
 Check --> Decision[v16_decide or scoped manual access]
 Check -->|owner only| Manage[v16_manage]
 Decision --> Audit[admin_audit_logs]
 Manage --> Audit
~~~

The separate admin build reuses PlayerManagement. The console shows backend aggregates, catalogue, active sales, products, latest 100 payment requests and latest 50 audit entries. Owners manage publication, sales, episode products and active ADMIN membership. The first owner must be designated by a trusted, independently approved database operation. The migration assigns nobody. No owner or SUPER_ADMIN assignment through the browser. Confirm target, independent reference and reason before changing access. Direct manual grants cannot displace ledger-owned access. Reconcile outstanding paid rights before withdrawing a story. No hosted operator was changed.

[Validation results and open gates](V16_IMPLEMENTATION_AND_VALIDATION_REPORT.md)

## Phase A and B record retained for comparison


## Existing controls

src/admin/AdminApp.tsx uses Supabase password sign-in with a dedicated greyhaven-admin-auth session and assurance verification. server/adminOverview.mjs verifies user identity, AAL2, non-anonymous status and active admin_users membership. ADMIN, SUPER_ADMIN and ANALYST can reach the overview under the handler checks. api/admin-overview.mjs is separate from the protected delivery endpoint. Database mutation uses narrower v14_require_admin checks. Check server authorization for each action even if the user interface omits the control. Current admin login is not the proposed shared Google lifecycle.

~~~mermaid
flowchart LR
 Login[Verified provider session] --> Step[Operator MFA]
 Step --> Member[Server checks active membership]
 Member -->|No| Deny[403 and safe audit]
 Member -->|Yes| Permission[Per-command role and scope]
 Permission -->|Read| Summary[Minimal paginated overview]
 Permission -->|Write| RPC[Transactional database command]
 RPC --> Audit[Audit and receipt]
~~~

## Proposed permissions

| Work area | Current evidence | Required boundary |
|---|---|---|
| Overview and analytics | Existing overview handler, tester filtering | Analyst read-only, exclude raw save data and private evidence |
| Players | PlayerManagement and lookup functions | Restricted search, status, stable support ID. No arbitrary save claims |
| Stories and episodes | Catalog and limited ordering/availability data | Versioned draft, review and explicit release commands with rollback pointer |
| Payments | Verification and reference fields | Separate pending review queue and immutable settlement evidence |
| Entitlements | v14_change and v15_admin_change | Expected-state check, reason, independent completion verification |
| Audit | admin_audit_logs | Append-only access controls, correlation IDs, redacted export, retention |
| Platform settings | game_configuration | Typed validation, origin-specific changes and explicit approval |
| Role administration | No verified owner-only workflow | Owner-only grant, revoke and bootstrap with MFA and last-owner protection |

Preserve existing analyst access boundaries. Require a separately approved cutover from password plus MFA to verified Google plus MFA. Verify owners can recover access before retiring the old method. Do not silently promote SUPER_ADMIN or assign by email. Never put service secrets in the dashboard. Recheck membership for each mutation and deny on lookup failure.

## Acceptance procedure for an isolated operator portal

Create disposable player, analyst, admin, inactive admin and owner identities. Verify invalid session returns 401, insufficient role or assurance returns 403 and dependency failure denies access. Test direct API and RPC calls independently from page visibility. Exercise a synthetic payment grant, replay, conflict, refund and independent completion. Require one correlated audit record for each committed sensitive command. Verify a revoked operator cannot repeat a request from a stale tab.

The proposed admin overview column grants under supabase/rehearsal are outside the six pending migrations. PGlite checks do not establish hosted service-role permissions. Compare effective grants, minimize selected fields and test the hosted endpoint on a separately approved environment before promotion. No hosted operator login or role changes were performed in this audit.
