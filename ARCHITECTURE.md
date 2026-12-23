# BVDU AWS application architecture

## Pending ID and retry follow-up

The local backend-only follow-up retains the original LSQ receipt ID in existing private JSON metadata, validates profile/referral ID continuity, honors saved opportunities and retries only explicit rejected Capture429 calls. Verified missing BVDU enquiry attributes are added; approved mappings, OTP and disabled eligibility/postgraduate acceptance are preserved. No SQL schema migration or frontend rebuild. See [current flow, checks and six-file deployment scope](docs/ID_RETRY_PATCH.md). This follow-up is not deployed.


## Current profile delivery path

Original PHP capture parity is restored locally: stored parent enquiry plus validated profile -> uniquely phone/email-matched existing lead -> Lead.Capture with the original 25 fields and pinned ProspectID -> returned-ID/IsCreated checks -> identity/profile readback -> sent. Atomic existing DB claims, timer/OTP guards and saved-versus-confirmed UI remain unchanged; no profile retry/reset or new SQL is added. Capture can create-or-update by provider contract, so no absolute external no-create guarantee is claimed; details and acceptance are in the [profile workflow](docs/PROFILE_DELIVERY_VERIFICATION.md). The earlier Update/readback patch was deployed and tested by the user; this three-file Capture follow-up remains local.

Decision date: 17 December 2026. Pilot: BVDU MBA OTP only. Source baseline: shared MBA main `6ab67ea` (PR #30), copied into a separate folder and repository. The original shared app, earlier local copy and existing EC2 release are not modified by this implementation.

## Purpose and scope

Host BVDU's reusable Next.js presentation, private submission API, persistent enquiry/OTP/profile/referral data and retry processing on the supplied AWS infrastructure. Preserve PHP-compatible LSQ mappings and the established user journey. Public content remains ISR; requests involving a user, consent, verification, credentials or delivery state remain dynamic.

Current infrastructure supplied by the server team: Mumbai `ap-south-1`, Ubuntu EC2 `t3a.medium` (2 vCPU/4 GB, 30 GB gp3), Node 22.23.5, existing Apache 2.4.58, and private RDS PostgreSQL 18.3 `db.t3.micro` with gp3 storage. PM2 is installed, but the accepted deployment already uses `systemd`; do not run duplicate PM2/systemd processes. Earlier Docker/Caddy/Fargate proposals are not the chosen rollout. Reconsider containers or a managed compute tier only as a separate approved change.

## Request and trust boundaries

```mermaid
flowchart LR
    B[Visitor browser] -->|HTTPS| A[Existing Apache / BVDU virtual host]
    A -->|loopback 3000| N[Next.js pages and same-origin API]
    N -->|server token + bound session| P[Node backend / loopback 4100]
    P -->|parameterized SQL + verified TLS| R[(Private RDS PostgreSQL 18.3)]
    P -->|approved unchanged mappings| L[LeadSquared]
    P -->|OTP send| S[Existing SMS provider]
    W[Single embedded referral worker] --> P
    P --> C[Redacted operational logs / CloudWatch target]
```

Apache serves only the approved hostname and forwards to the frontend. Next.js authenticates its calls to the backend with the existing campaign token and binds requests to a private campaign session. The backend enforces campaign, origin, request shape, OTP, rate limits and delivery rules before SQL/provider operations. RDS accepts connections only from the app's EC2 security group. The API and PostgreSQL ports are never landingpage.

`PGDATABASE` carries the database name privately. Adminer showed `stage_landingpage_db`; use the exact assigned name confirmed by the DBA, not the differently spelled `stage_landing_page_db`. No database name or credential is hardcoded in source. Table/function references belong only in backend SQL. New business tables receive dedicated backend methods and purpose-specific APIs, not a public API that accepts arbitrary table names.

## Rendering and performance

- `/bvdu/mba/otp`: ISR with the existing 300-second revalidation policy. Content, section configuration, CSS, images, interactions and validation preserve the latest shared baseline.
- `/bvdu/mba/otp/thankyou`: dynamic, private, no-store. A completed verified session is required; direct fresh visits redirect to the landing page.
- Same-origin campaign APIs, OTP, profiles and referrals: dynamic, private, no-store. No secrets or applicant data enter the ISR cache or browser bundle.
- The PostgreSQL driver runs only in the backend. One shared pool defaults to five connections, capped at ten, with 5-second connection, 8-second server statement, 10-second query and 30-second idle timeouts. Start small for the supplied micro DB and measure before increasing it.
- Existing indexes, transactional claims, bounded provider reads, retry delays and no-blind-replay rules are retained. No database access is added to public landing-page generation or liveness.
- Local build/smoke evidence does not establish RDS latency or production capacity. Measure warm/cold page delivery, p95 API latency, DB/CPU/memory/queue age and restart recovery in AWS staging before acceptance.

## Data model and access

| Object | Responsibility |
| --- | --- |
| `form_submissions` | Canonical enquiry payload, reporting columns, request identity, session binding, OTP hashes/limits/expiry and provider delivery state |
| `form_followups` | Parent-linked profile/referral payloads, typed profile columns, retry/lock state and LSQ verification checkpoints |
| `form_request_limits` | Distributed hashed-identity request counters and windows |
| `bvdu_schema_versions` | Read-only compatibility marker used by readiness |
| `landing_page_data`, `referral_details` | Reporting views over canonical rows; no duplicated lead storage |
| Historical `mba_*` table aliases | Not installed in the final fresh AWS schema; retained only in source migration history |
| `landingpage_*` SQL functions | Atomic rate limiting, idempotent begin, OTP and delivery claims, timed profiles and referral queue/status operations |

The existing schema user first creates objects without role-creation rights. Runtime access remains disabled. Later the DBA creates a restricted `landingpage_app_role` NOLOGIN group and installs scoped policies/grants. The provided application login inherits the group. It must not be database/table owner, superuser, BYPASSRLS, CREATEDB or CREATEROLE. RLS exposes only BVDU OTP submissions and their linked follow-ups; limits are available only to the server role. Public receives no application-table/function access. Schema initialization refuses existing application objects and does not create or select a database.

## Submission, OTP and follow-up workflow

1. The browser obtains a bound private context and validates required fields. The frontend forwards only allowed fields and trusted metadata.
2. The backend rate-limits and idempotently saves an enquiry before sending OTP. Hashes, send cooldown, maximum three sends, five verification attempts and expiry stay in transactional SQL.
3. Only a verified OTP can claim enquiry delivery. The existing LSQ capture mapping runs once; delivery moves to `sent` or a retained review state. Unknown outcomes are not automatically replayed.
4. Valid completion grants guarded thank-you access and a server-timed 60-second profile window. A single profile updates dedicated columns and existing provider fields without changing LSQ mapping.
5. Referrals require consent, a distinct contact and a completed parent. A single worker claims due jobs, preserves checkpoints, respects provider pacing/Retry-After and verifies the canonical LSQ record and owner before completing delivery.
6. Reconciliation reads captured records instead of issuing another capture. Graceful shutdown stops new worker claims, drains active HTTP/worker work and closes the pool, with a bounded shutdown deadline.

The backend remains the only service possessing database/provider credentials. LSQ and the SMS platform remain external providers called from AWS; GTM remains in the visitor's browser. Relocating app hosting does not relocate those third-party platforms or authorize changing them.

## Files a developer changes

| File/area | Change here when |
| --- | --- |
| `frontends/universities/content/bvdu/`, `public/bvdu/` | Updating BVDU content/assets without rewriting service logic |
| `frontends/universities/components/UniversityPage.jsx`, `frontends/shared/` | Updating reusable presentation, forms, OTP dialog or follow-up UI |
| `contracts/campaigns.mjs`, `contracts/custom-host.mjs` | Reviewing a new route/campaign and its access boundaries |
| `backend/src/server.mjs` | Adding a dedicated authenticated endpoint or changing service startup/readiness/shutdown |
| `backend/src/service.mjs`, `followup.mjs` | Updating business validation/workflow with regression coverage |
| `backend/src/postgres.mjs` | Adding a parameterized store operation; no SQL or table names in frontend code |
| `backend/src/postgres-pool.mjs` | Connection configuration, verified TLS and bounded pool settings |
| `backend/postgres/01_schema.sql` | Authoritative direct final-schema definitions for a fresh database; `scripts/build-postgres-schema.mjs` validates without rewriting |
| `backend/postgres/` new numbered migration | Additive updates to an already initialized database; never rerun fresh initialization |
| `backend/src/providers/` | Provider integration; existing LSQ/SMS mappings are unchanged by this migration |
| `.github/workflows/ci.yml` | Node 22 build, synthetic workflow tests and disposable PostgreSQL 18.3 integration checks |

## More pages later

Future pages reuse components, configuration, one private API and the same pool; do not duplicate provider or OTP code. Each new campaign needs registry/content/assets, API origin/token boundaries, tests and a reviewed RLS migration. The current whitelist deliberately allows only BVDU OTP. Public routes retain ISR; thank-you/session/provider work stays dynamic. Content-in-database editing remains outside this change; source content updates still require a build/deployment.

## Git and AWS operations

```mermaid
flowchart LR
    F[Task branch] --> PR[PR review]
    PR --> CI[Node 22 + frontend/backend + PostgreSQL 18.3 CI]
    CI --> M[Reviewed main]
    M --> G[AWS environment approval]
    G --> S3[Immutable private S3 artifact + SHA256]
    S3 --> SSM[Restricted SSM deployment]
    SSM --> T[Candidate checks / worker off]
    T --> SW[Switch current symlink and BVDU services]
    SW --> V[Acceptance / rollback]
```

CI is supplied in this repository; its remote run is pending publication. AWS OIDC/IAM, artifact bucket, SSM deployment document, production approvals and deployment workflow remain administrator/implementation work. No automatic production deploy is enabled by this package. Never put PEM or long-lived AWS keys in Git. Use the actual repository/environment OIDC subject format and full action commit pins.

AWS targets for remaining operations: existing EC2/systemd for frontend/API/embedded worker; RDS for persistent data/backups/PITR; protected EC2 settings initially (or a separately implemented Secrets Manager handoff); CloudWatch for redacted logs/alerts; private S3 for artifacts/approved encrypted exports; SSM for administration/deployment. Backup, logging, secrets-manager retrieval and OIDC promotion are infrastructure tasks, not claimed as active just because the app is prepared.

## Status and retirement gates

Implemented locally: direct PostgreSQL store, fresh schema, restricted grants/RLS, verified TLS/pool configuration, schema-aware readiness, shutdown, BVDU scope, pinned driver and CI definition. Existing provider/service/UI source is preserved except dedicated database startup and scoped test fixtures.

Verified locally with synthetic data: 65 backend checks, 22 frontend checks, production build and HTTP smoke (latest evidence in tracker). PostgreSQL SQL integration uses an embedded PostgreSQL-compatible engine locally. Exact PostgreSQL 18.3/Node 22 Linux CI, actual RDS TLS/network/role acceptance, browser visual acceptance, production performance and deployment are not claimed complete.

Keep the working Render/Supabase and old EC2 release until staging tests, authorized provider checks, data migration/reconciliation, backup restore and rollback are accepted. A BVDU-only data migration needs its linked rows and shared queue/rate-limit plan. Other university consumers must move before any shared Render/Supabase service is retired. A database rollback must preserve new RDS submissions; a symlink rollback alone is insufficient.

## Shared database procedure naming

The fresh AWS schema uses landingpage_ for all 14 database procedures and their three triggers. Generated-column helpers, backend calls and PUBLIC/runtime EXECUTE controls use those same names. Historical Supabase source is retained unchanged as reference; it is not the AWS runtime. No provider field mappings, OTP rules or campaign identifiers are renamed.

## Dedicated application namespace

All application objects are installed in `landingpage`, not public. The DBA provisions that schema for the existing schema user using 04_schema_owner.sql, then owner-only 01 initializes it; later 00/02 activate restricted runtime permissions and 03 verifies. Generated expressions, foreign keys, triggers, reporting views, adapter SQL, sequence grants and readiness checks explicitly target landingpage. No table data is moved: the earlier Adminer run rolled back.

See docs/FINAL_CANDIDATE_PATCH.md and PATCH_FILES.txt. One reviewed source patch reuses the existing private candidate. It includes visitor-message presentation changes, so build that candidate frontend once on Linux. No SQL/schema/dependency/key or provider-field mapping changes. Existing-profile reconciliation uses only Lead.Update on one uniquely verified existing lead, never capture, with persisted intent and field readback before marking sent. Original profile failure was not recorded precisely; live recovery remains pending. Production cutover and later reviewed cleanup are separate approval gates.
