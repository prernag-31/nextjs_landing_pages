# BVDU PostgreSQL backend

## Pending ID and retry follow-up

The local backend-only follow-up retains the original LSQ receipt ID in existing private JSON metadata, validates profile/referral ID continuity, honors saved opportunities and retries only explicit rejected Capture429 calls. Verified missing BVDU enquiry attributes are added; approved mappings, OTP and disabled eligibility/postgraduate acceptance are preserved. No SQL schema migration or frontend rebuild. See [current flow, checks and six-file deployment scope](../docs/ID_RETRY_PATCH.md). This follow-up is not deployed.


Read [architecture](../ARCHITECTURE.md) and [deployment/Adminer steps](../DEPLOYMENT.md). Start: `node src/server.mjs` with private runtime settings; `.env.example` lists names only. The server reads process environment, not private files automatically; systemd injects `/etc/bvdu/backend.env`.

- `src/postgres.mjs`: explicit parameterized store operations.
- `src/postgres-pool.mjs`: verified TLS and bounded pool.
- `src/service.mjs`: original OTP/submission safeguards, with verified profile delivery and distinct saved/delivered confirmation.
- `src/providers/`: unchanged LSQ/SMS field mappings; profile updates now require same-lead field readback before marking sent.
- `postgres/00_dba_role.sql`, `01_schema.sql`, `02_application_grants.sql`, `03_verify.sql`: Adminer phases: 01 now with the existing schema user; 00, 02 and 03 later for DBA runtime activation.
- `npm run schema:build`: deterministic fresh initializer generation.
- `npm test`: synthetic suite; set `PGLITE_TEST_MODULE` to the installed embedded engine to exercise SQL tests.
- `npm run test:postgres`: adapter tests, with disposable loopback `TEST_POSTGRES_URL` in CI for PostgreSQL 18.3. Never point tests at RDS or real data.

No live keys, database data or AWS credentials are included. Existing Supabase sources remain only for schema history/regression comparison. Backend runtime no longer calls Supabase.

Profile support: read-only `backend/scripts/diagnose-profile.mjs` (from repository root; `scripts/diagnose-profile.mjs` from backend) inspects a supplied profile UUID using private runtime env. It does not send LSQ writes or mutate records. Saved-profile acknowledgement confirms PostgreSQL persistence only; provider review remains in restricted logs and the follow-up delivery/last_error fields. Never reset review to pending or resend an enquiry to diagnose profile delivery. Current patch is local, not server-activated.

See docs/FINAL_CANDIDATE_PATCH.md and PATCH_FILES.txt. One reviewed source patch reuses the existing private candidate. It includes visitor-message presentation changes, so build that candidate frontend once on Linux. No SQL/schema/dependency/key or provider-field mapping changes. Existing-profile reconciliation uses only Lead.Update on one uniquely verified existing lead, never capture, with persisted intent and field readback before marking sent. Original profile failure was not recorded precisely; live recovery remains pending. Production cutover and later reviewed cleanup are separate approval gates.

## Profile confirmation and readback update

See [verified profile flow and minimal manual patch](../docs/PROFILE_DELIVERY_VERIFICATION.md). The earlier acknowledgement-only behaviour described above is historical: new sent profiles require readback of all mapped fields. Unconfirmed writes remain review-only with private diagnostics and user-friendly saved-but-delayed confirmation. No automatic profile replay, schema change or deployment is included.

## Original PHP capture follow-up

Current local source uses the original thank-you Lead.Capture payload, not the earlier Lead.Update runtime path described historically above. It preserves all 25 PHP fields, pins the existing verified lead ID, checks IsCreated=false/RelatedId and reads profile values back before sent. No DB/service/frontend/OTP/key changes or automatic profile replays. See [three-file deployment guide and provider limits](../docs/PROFILE_DELIVERY_VERIFICATION.md). This follow-up is locally tested, not server-activated.
