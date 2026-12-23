# Final fresh database installation

No application SQL has been executed in the destination database. These files initialize a fresh PostgreSQL 18.3 application schema; they do not migrate live Supabase data.

In Adminer select the exact database assigned by the administrator (the screenshot showed `stage_landingpage_db`), then use SQL command or Import. No new database is created.

0. FIRST, DBA: run `04_schema_owner.sql`, replacing its owner placeholder with your existing database username. This creates the private `landingpage` schema owned by that user. If it already exists, ask the DBA to verify its ownership/access instead.
1. NOW: your existing user imports the complete `01_schema.sql` once. Requires USAGE/CREATE on landingpage, not CREATEROLE. Creates final objects privately with RLS enabled; no runtime role is required yet.
2. LATER: DBA runs `00_dba_role.sql` to create the restricted group and scoped policies/grants after tables exist. DBA needs object-grant authority; coordinate with the schema owner if necessary.
3. LATER: DBA replaces the database/application-login placeholders in `02_application_grants.sql` and runs it. Keep the backend login separate from the table/database owner.
4. LATER: run `03_verify.sql` as the restricted application login. Do not activate backend access until this passes.

Do not run separate historical migrations. Do not rerun `01_schema.sql` once tables exist. If CREATE is denied, stop and request DBA assistance; no elevated login should be used in the running application.

## Final objects

| Type | Names |
| --- | --- |
| Application tables | `form_submissions`, `form_followups`, `form_request_limits` |
| Schema marker | `bvdu_schema_versions` |
| Reporting views | `landing_page_data`, `referral_details` |
| Old REST aliases | Not present in the final fresh AWS schema |

Current readable columns, separate `mode`/`study_mode`, structured university selections, profile/referral projections, OTP locking, idempotency and worker checkpoints are retained. Internal `landingpage_*` procedures retain their stable names; they are not obsolete storage tables.

No keys, LSQ mappings or live database have been changed. Local embedded PostgreSQL checks passed; real RDS PostgreSQL 18.3 permissions/TLS and browser visual acceptance remain pending. Do not rerun the initializer on a database containing application tables.

## What this configures

1. Your existing schema user creates the application objects without needing role-creation rights.
2. The initializer creates final tables, identity numbering, constraints/indexes, atomic procedures, triggers, reporting views and enables RLS in one transaction. Scoped runtime policies/grants are added later by the DBA.
3. The grant script connects the existing private application login to that role. The browser never receives database credentials or direct table access.
4. Verification checks the schema marker, role restrictions and view permissions without reading applicant records.
5. Later, the private backend saves an enquiry, sends/verifies OTP, and only then claims LSQ delivery. Profile/referral records stay linked to the enquiry; delivery checkpoints prevent blind duplicate retries.
6. The frontend reads private workflow status through the backend; reporting views show the stored data without duplicating it. This setup does not start servers or deploy anything.

The `schema:build` command now validates this file only. Database updates after installation require separate reviewed additive migrations. PHP-style names inside JSON input aliases are preserved for compatibility; they are not physical column names or changes to LSQ mapping.

## Shared application role

`landingpage_app_role` is the reusable permission group for the landing-page backend, not a university-specific role. It is normally created once per database cluster/environment. This first installation still restricts records to BVDU OTP; new campaigns require reviewed policy/configuration changes. Future schema changes need separate migrations, not rerunning the fresh initializer.

Fresh AWS procedure names now use `landingpage_`, including profile projection, selected-university extraction, OTP, submission/follow-up claims and referral status. All dependent triggers, generated expressions and backend callers were renamed together. Do not run historical Supabase SQL files or use cached older AWS initializer copies.

All final tables, reporting views, functions, triggers and the schema marker live in `landingpage`; the backend uses explicit schema-qualified calls. Public is untouched. A schema name change does not grant CREATE privileges: DBA schema provisioning is still required.
