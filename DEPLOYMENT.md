# BVDU PostgreSQL 18.3 setup and safe EC2 release

This is an operator runbook. No SQL has been executed in RDS and no deployment is authorized or performed by creating these files. Use the existing Apache/systemd EC2 setup, not a new Nginx/PM2/Docker process on the same ports. Refer to ARCHITECTURE.md for the complete architecture and trust boundaries.

## 1. Database choice

Use the team's existing empty application staging database if it is dedicated to this app. Adminer showed `stage_landingpage_db`; confirm that exact spelling with the administrator. The later spelling `stage_landing_page_db` is different. Select the assigned database in Adminer and set its exact name only in private backend `PGDATABASE`. Schema SQL runs in the selected database; it has no CREATE DATABASE or hardcoded database name. Staging and production must use separate databases/credentials/environments. Do not use the RDS master login for runtime.

## 2. Adminer: import order and SQL

Select the assigned database in Adminer, then SQL command. No role creation is needed for the first phase. Your existing user needs USAGE and CREATE on landingpage; if creation is denied, stop and ask the DBA for those privileges.

0. FIRST, DBA: run `backend/postgres/04_schema_owner.sql`, replacing the owner placeholder with your existing schema-creation username. This creates a private `landingpage` schema owned by that user; it creates no login or password and does not alter public. If the schema already exists, stop and have the DBA verify its owner/access rather than overwriting it.
1. NOW: existing user imports the complete `backend/postgres/01_schema.sql` once in the empty application database. This transaction creates final tables/columns, functions, triggers, views, indexes and RLS, and revokes PUBLIC access. It does not create or require a backend role. Do not run historical migrations separately or retry an initialized schema.
2. LATER, DBA: run `backend/postgres/00_dba_role.sql` after table creation. It creates the restricted `landingpage_app_role` group, adds scoped policies and grants application-object access. DBA must be authorized to grant rights on the owner-created objects; the schema owner may need to execute the object grants with the DBA.
3. LATER, DBA: substitute the existing private application-login and database identifiers in `02_application_grants.sql`, then run it. Never use the table/database owner for backend runtime.
4. LATER: sign in as the restricted application login and run `03_verify.sql`. Expect runtime membership true, database ownership false, RLS true and successful zero-row table/view probes. Backend activation remains blocked until this phase succeeds; do not weaken readiness checks.

For table/view creation use the complete `01_schema.sql`, not an incomplete CREATE TABLE pasted from a chat. It creates the final tables, columns, procedures and reporting views directly, without replaying historical migrations or creating old aliases. Final reporting views are `landing_page_data` and `referral_details`; the fresh AWS adapter uses canonical `form_*` tables. No keys/passwords belong in SQL source or Git. For an existing initialized database, write/review a new additive migration instead of rerunning 01_schema.sql.

## 3. Private backend environment

Keep root ownership/group bvdu and mode 640 for `/etc/bvdu/backend.env`. Save privately through sudo nano, not shell commands containing real passwords. The template is `backend/.env.example`:

```dotenv
NODE_ENV=production
STORAGE_DRIVER=postgres
PORT=4100
PGHOST=YOUR_PRIVATE_RDS_ENDPOINT
PGPORT=5432
PGDATABASE=YOUR_EXACT_ASSIGNED_DATABASE
PGUSER=YOUR_APPLICATION_LOGIN
PGPASSWORD=ENTER_PRIVATELY
PGSSLROOTCERT=/etc/bvdu/rds-ca.pem
PGSSLMODE=verify-full
PGPOOL_MAX=5
OTP_HASH_SECRET=KEEP_EXISTING_VALUE
BVDU_OTP_API_TOKEN=KEEP_EXISTING_VALUE
LSQ_API_BASE_URL=KEEP_EXISTING_VALUE
LSQ_ACCESS_KEY=KEEP_EXISTING_VALUE
LSQ_SECRET_KEY=KEEP_EXISTING_VALUE
OTP_SMS_URL=KEEP_EXISTING_VALUE
OTP_SMS_API_KEY=KEEP_EXISTING_VALUE
OTP_SMS_SENDER=KEEP_EXISTING_VALUE
OTP_SMS_ENTITY_ID=KEEP_EXISTING_VALUE
OTP_SMS_TEMPLATE_ID=KEEP_EXISTING_VALUE
UNIVERSITY_FRONTEND_ORIGIN=https://nextjsuat.jaro.in
REFERRAL_WORKER_ENABLED=false
```

Place the approved current RDS CA bundle at PGSSLROOTCERT, readable by bvdu. Verified TLS is mandatory; no disable/no-verify mode. Use the actual matching endpoint hostname. The template placeholders are not working credentials and must not be pasted as values. SUPABASE_URL/KEY are not used by this server. The database name and credentials never enter frontend code.

Frontend `/etc/bvdu/frontend.env` remains private and contains only `MBA_API_BASE_URL=http://127.0.0.1:4100`, the matching existing BVDU token and NODE_ENV. Existing provider/campaign token/OTP secret values remain stable for continuity.

## 4. Install/build/test the new release

Use a NEW release folder and retain `/opt/bvdu/releases/20261215-01`. Do not extract over a working release. Package only tracked reviewed files; exclude .env/private keys, dumps, node_modules, .next and logs. Compare the upload SHA256 before extraction. Record the existing current symlink and protected configuration for rollback.

After extracting to `/opt/bvdu/releases/20261217-01` and assigning ownership to bvdu, run on EC2:

```bash
sudo -u bvdu env PATH=/opt/node22/bin:/usr/bin:/bin /opt/node22/bin/npm --prefix /opt/bvdu/releases/20261217-01/backend ci --ignore-scripts
sudo -u bvdu env PATH=/opt/node22/bin:/usr/bin:/bin /opt/node22/bin/npm --prefix /opt/bvdu/releases/20261217-01/frontends/universities ci --ignore-scripts
sudo -u bvdu env PATH=/opt/node22/bin:/usr/bin:/bin /opt/node22/bin/npm --prefix /opt/bvdu/releases/20261217-01/frontends/universities run build
```

The backend now has a pinned `pg` dependency; its npm ci is REQUIRED. Frontend build should generate only BVDU OTP, retain 300-second ISR and keep thank-you/API routes dynamic. Exact Node 22/Linux PostgreSQL 18.3 CI and staging acceptance must pass. A live database is not needed for the public page build.

## 5. Test candidate without replacing the current app

Privately prepare candidate configuration files with the NEW PostgreSQL settings, same tokens and worker off. Candidate frontend uses backend port 4101. Do not overwrite working settings for this step. On one SSH terminal:

```bash
sudo -u bvdu env PORT=4101 REFERRAL_WORKER_ENABLED=false /opt/node22/bin/node --env-file=/etc/bvdu/backend-candidate.env /opt/bvdu/releases/20261217-01/backend/src/server.mjs
```

On a second terminal, start the candidate frontend on loopback 3502 from its directory with its candidate env file. Ports remain private; an approved SSH tunnel may be used for browser verification. Check `/health`, `/ready`, frontend `/api/readiness`, BVDU landing, favicon, other-campaign denial and guarded thank-you redirect. The new `/ready` actually checks database/schema/runtime-role access and returns 503 on failure. Liveness performs no DB reads.

Only with owner authorization perform one OTP/provider submission and verify PostgreSQL rows, LSQ canonical identity/mappings, SMS, timed profile and referral checkpoints. Neither source setup nor readiness proves end-to-end delivery. Do not reset or replay uncertain captures.

## 6. Move existing data and worker ownership

Schema creation is NOT data migration. If prior data must move from Supabase, use a DBA-reviewed consistent backup/import or controlled write freeze/final delta. Preserve IDs, request references, OTP/session hashes/expiry, timestamps, sequences, profile/referral links, attempts, lock times and LSQ checkpoints. Compare counts, relationships, reporting values and pending states. Handle global rate limits and jobs still serving other campaigns. Never blindly import all Supabase roles/system schemas or overwrite fresh RDS submissions.

Keep the old worker disabled/drained before enabling one approved new owner. The current worker is embedded in the API and checks every 30 seconds; do not add another capture cron or start a second PM2/systemd copy. Other university pages stay on their current services until separately migrated. Retire shared Render/Supabase only when every remaining consumer is accounted for and moved.

## 7. Activate only after checks and approval

During the approved maintenance window: stop candidate terminals, complete the final data reconciliation, activate the approved private production settings (backend 4100, frontend base 4100) and switch the code link:

```bash
sudo ln -sfn /opt/bvdu/releases/20261217-01 /opt/bvdu/current
sudo systemctl restart bvdu-backend bvdu-frontend
curl -fsS http://127.0.0.1:4100/ready
curl -fsS http://127.0.0.1:3000/api/readiness
curl -I -H "Host: nextjsuat.jaro.in" http://127.0.0.1/bvdu/mba/otp
```

The existing BVDU Apache virtual host normally stays unchanged because it still proxies to 3000. Do not stop Apache, modify other sites or start Nginx on occupied ports. If the hostname already points to the same EC2, code updates need no DNS change. HTTPS/DNS activation remains a separate domain-team step if still pending. Stop/rollback on a failed gate.

## 8. Rollback, hosting and Git

Keep the old release and a private backup of its matching settings. A code-only rollback can restore a prior compatible symlink/configuration and restart only BVDU. A database cutover rollback needs reconciliation of NEW RDS writes before reverting to the old Supabase backend; the symlink alone is not enough. Never restore an old dump over new enquiries or replay LSQ captures blindly.

Backend hosting: Node 22 under the existing bvdu-backend systemd service, private loopback 4100 on the supplied EC2. Frontend: Node 22/systemd on private 3000 behind existing Apache/HTTPS. RDS hosts data. Existing SMS/LSQ remain provider APIs called from AWS. CloudWatch/log retention, RDS backups/PITR/restore drills, optional Secrets Manager handoff and SSM/IAM promotion are administrator infrastructure tasks.

The separate local Git repository contains application/SQL/tests/docs and `.github/workflows/ci.yml`. CI uses Node 22 and a disposable PostgreSQL 18.3 container; no real settings are required. Prepare an EMPTY PRIVATE GitHub repository and provide its URL before push. Publication is branch first, required CI/review, then main. AWS automatic deployment is not enabled: implement reviewed OIDC/private-S3/SSM promotion, environment approval, immutable release/checksum, health gates and DB-aware rollback before wiring main changes to EC2.

Local tests do not replace the remote PostgreSQL 18.3 CI, actual RDS TLS/role check, visual acceptance, performance measurement or controlled migration rehearsal. No remote database import, provider submission or deployment has been performed by this task.
