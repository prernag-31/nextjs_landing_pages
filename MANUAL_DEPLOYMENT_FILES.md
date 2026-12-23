# Current release: manual deployment

No Git push, CI/CD trigger or automatic AWS promotion is part of this release. Upload a reviewed source archive to a new release directory, install/build on Linux, test the candidate and activate only after approval. Preserve the old release and existing keys.

## Upload from this dedicated copy

| Path | Purpose |
| --- | --- |
| `backend/` | API, PostgreSQL adapter, providers, SQL references, package.json and package-lock.json. Exclude private env files, dependencies, logs and test tools. |
| `contracts/` | Shared campaign, form/profile and route contracts. |
| `frontends/` | Complete source tree, shared modules, referenced sibling components/configuration, assets and frontend lockfiles. Do not upload only the universities directory because its imports cross directory boundaries. |
| `deploy/` | Service templates for comparison with existing units; do not overwrite installed units blindly. |
| `DEPLOYMENT.md`, `ARCHITECTURE.md`, this guide | Operator reference; not served as public application assets. |

Do not include `.git`, `.github`, `node_modules`, `.next`, `.test-tools`, `tmp`, logs, database backups, `.env*`, private keys or PEM files. A private RDS CA bundle is provisioned separately. Preserve legitimate public brochure PDFs and image/font files; do not exclude all PDFs. The safe `.env.example` is reference only, never a live configuration file.

## Server configuration, not source edits

The backend's private environment file receives the approved RDS endpoint/database/restricted login/password/CA settings. The frontend private environment points to the local backend and retains the matching server-only campaign token. Existing OTP/SMS/LSQ values are retained; never overwrite protected configuration with archive contents.

The SQL/adapter already target `landingpage` and `landingpage_app_role`. Schema/tables/views are confirmed created: do not rerun 01 or04. DBA 00/02/03 access activation remains pending. Backend activation must wait for restricted-login verification.

## Order

1. Create a separate release folder; leave the current symlink untouched.
2. Build an excluded-file archive locally, inspect its file list and record SHA256.
3. Upload it, verify checksum and extract only into the new folder.
4. Set scoped ownership; install locked Linux dependencies and build frontend.
5. Prepare protected candidate settings without overwriting existing settings.
6. After DBA access is ready, start candidate services on separate loopback ports and check readiness, page fidelity and authorised submission flow.
7. After approval, activate the new release and restart only BVDU services. Preserve other sites and retain rollback files.

Current verification: eight selected business/provider/style files matched shared source; six PostgreSQL tests passed without skips. Real AWS/RDS/provider acceptance remains pending. No live changes or data submissions were made by these checks.
