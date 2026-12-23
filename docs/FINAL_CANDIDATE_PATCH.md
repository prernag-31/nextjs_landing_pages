# Consolidated candidate patch — 18 December 2026

Apply only to the existing private candidate. This is not permission to modify production, restart existing systemd services, change DNS or switch the active release. No additional full release directory is needed. Existing environment values, SQL schema, dependencies and provider field mappings are unchanged.

## Changes

- Visitor-facing readiness, validation, OTP, profile/referral and script-load warnings use plain language. Display boundaries remove reference IDs and technical provider/network errors. Normal actionable field validation remains.
- A saved profile is acknowledged as saved even if provider delivery needs review. The delivery state and allowlisted last_error remain in the database; private structured logs retain the diagnostic reference/stage. This does not claim LSQ delivery succeeded.
- Profile delivery does not blindly repeat an uncertain write. Current LSQ mappings remain age to mx_Age, academic stream to mx_Education and highest education to the existing mx_Message text.
- The controlled reconciliation command can update only an already existing, uniquely matched lead. It requires matching phone/email, a completed OTP enquiry, a profile in review and an explicit --apply flag. It calls Lead.Update by ID, never Lead.Capture.
- Repair intent is recorded before the single update. An uncertain/rejected attempt stays in review and cannot automatically send another update. Successful provider acknowledgement is followed by an identity/field readback; only verified fields allow the existing profile row to be marked sent.

## Evidence and unresolved point

The user-operated read-only diagnostic found exactly one matching lead, update allowed, all three fields present and compatible text/length rules, but no saved profile values matched LSQ. The previous handler discarded the original update error, so its exact cause cannot be reconstructed from those generic logs. The controlled repair will either verify the existing record or return an allowlisted failure status; do not guess or change field mappings.

Local checks: 75 backend checks, 23 frontend checks, production build and route/thank-you smoke passed. These do not substitute for the user-run RDS/LSQ repair verification. No live repair, new lead creation, production patch or restart was performed during preparation.

## Manual sequence

1. Upload the single patch archive/checksum, reusing its staging filename. Checksum must match before extraction. It contains only reviewed source/support files, no credentials, .env, private keys, dependencies or Windows build artifacts.
2. Confirm candidate ports. Stop only foreground candidate processes if running; never stop existing production services. Leave /opt/bvdu/current pointing to its working release.
3. Extract into the existing /opt/bvdu/releases/20261217-landingpage-01 candidate; only paths listed in PATCH_FILES.txt are replaced. Keep the existing active release for rollback; do not delete other folders.
4. Assign appropriate candidate ownership and build the candidate frontend once on Linux because visitor-message presentation changed. There is no npm install or database initializer/migration required by this patch.
5. Start/check only the candidate backend/frontend. Frontend must run from its own working directory. Use local tunnel3500 to remote3502 to satisfy the existing origin policy; do not weaken it.
6. After reviewing the intended existing profile, run backend/scripts/reconcile-profile.mjs with its UUID and --apply under the bvdu account and private backend-candidate.env. This performs an existing-lead update and may reconcile the same profile row; it does not resend the enquiry. Execute once. If not verified, stop and share only the sanitized JSON; do not reset delivery state.
7. Verify saved-profile state, end-user messages, existing OTP/form flow and profile/provider result on the private candidate. Keep referral processing disabled until worker ownership is separately agreed. Go live once only after complete acceptance and explicit approval.

The read-only diagnose-profile.mjs remains separate and never writes, including its --fields mode. No secrets or contact values are printed by either support command. Keep any credential entry private on the server.

## Cleanup after stable go-live

Do not delete while diagnosis, candidate acceptance or cutover is pending. First record the resolved current symlink and installed service working directories. List release folders and archive sizes, confirm whether other sites/services use them, and keep the active release plus one verified compatible rollback release with its matching protected configuration. A code folder is not a database backup.

Prepare an exact named deletion list for operator review. Only then remove confirmed unused source archives, replaced support staging files and older unused release directories. Do not follow/delete active targets, remove the rollback copy, alter /etc/bvdu secrets/certificates, delete required retained logs/backups or touch other application folders. Verify services, disk usage and active links after approved cleanup. Nothing is deleted by this patch.
