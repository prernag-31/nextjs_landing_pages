# Thank-you profile delivery and confirmation

21 December 2026. Separate BVDU AWS copy; implemented and tested locally, not deployed.

## Pre-deployment security review

The current capture archive was refreshed after review. Use this copy only; the earlier checksum is superseded. SHA-256: `e86e082f5b7cb6f0c067b7167548bb4a71d570f02ce5ef8dcc92d86f4f2e92b6`. Three source members, 5,125 bytes. Nothing is deployed by this review.

Confirmed and corrected two identity gaps: permissive 36-character lead-ID validation and suffix-only phone comparison. The provider and GET-only diagnostic now match the original PHP normalization: remove non-digits, strip 91 only from a 12-digit Indian number, and otherwise compare full normalized numbers. Lead IDs must have the standard hexadecimal GUID shape. Empty identity, unrelated country prefixes with the same last ten digits, ambiguous lookups and email mismatch cannot reach a capture write. Phone values sent to LSQ and all original mappings remain unchanged.

Existing controls reviewed: same-origin and CSRF checks, server-only service/provider credentials, private no-store context/thank-you responses, HttpOnly/SameSite session cookies with Secure on HTTPS, server OTP/campaign policy, input/body limits, distributed limits, parameterized SQL/RLS and atomic stable request/profile claims. Capture uses fixed validated HTTPS endpoints, refuses redirects, bounds request time and logs only allowlisted codes/stages/statuses. Synthetic payload-override tests confirm the browser cannot change capture identity, search criteria, owner, source campaign, university or product through profile fields. Missing/uncertain capture results never cause automatic replay or successful delivery status.

All 93 backend tests passed, zero skipped, including three new identity/tampering regressions. Database/service/frontend/OTP logic and keys were not changed; no production scan, submissions, LSQ writes or private-setting inspection occurred. Provider create-or-update semantics, account capture/activity permissions, external concurrent identity changes and controlled post-deployment activity acceptance remain documented limitations/prerequisites, not claims of absolute security. Browser request payloads/CSRF tokens remain visible to their user; HTTPS protects transport, while server authorization protects execution. No client-side secret-hiding or extra payload encryption is claimed.

## Current follow-up patch: original PHP capture behaviour

Implemented and tested locally after the earlier Update/readback patch was deployed by the user. This capture follow-up is not yet uploaded or activated. It changes three backend files only; no database, frontend, OTP, schema, key or dependency changes and no frontend rebuild are required.

- Reproduce all 25 original PHP profile capture attributes and values from stored parent enquiry data plus the validated selections. Fields include the original source/tracking, university/program/location, empty company/referee fields, selected profile fields and eligibility flag. There is no remapping of the three profile values.
- Retrieve exactly one existing applicant by phone and require matching email before any write. Add the verified existing ProspectID as the only additional identity attribute. Never supply a browser visitor ID or use browser-provided university/tracking overrides.
- Send Lead.Capture once with SearchBy=Phone. Accept success only when Message.RelatedId equals the verified existing ID and Message.IsCreated is explicitly false. Reject missing/ambiguous/conflicting identities before writing; uncertain responses remain review-only and are never automatically replayed.
- Retain same-lead and three-field readback before sent, visitor-friendly saved/confirmed/delayed messages, the original 60-second window, UUID/request hashes and atomic profile claim. Existing sent/review/sending profiles are not recaptured by a retry, restart or deployment.
- No historical submissions are replayed. Standalone manual reconciliation remains its existing explicit-update-only support operation; it is not invoked by this change. Read-only diagnostics intercept both Capture and Update before network writes and report only the three expected profile field-match flags.

Provider contract: https://apidocs.leadsquared.com/capture-lead/ documents Capture as create-or-update and posting a Lead Capture activity. It lists no update-only/no-create mode. Passing existing ProspectID, email and phone makes ID/email matching take precedence over SearchBy. Local identity/idempotency checks prevent blind application retries; they cannot guarantee provider behaviour if a lead is concurrently removed/changed or the provider violates its matching contract. Unexpected creation/identity responses are retained for administrator review, never auto-deleted or retried. Do not represent a post-write ID check as proof that creation was impossible. Account capture/activity permissions and activity visibility still require controlled live acceptance.

Validation: all 90 backend tests passed with synthetic provider responses and disposable local SQL, zero skips. Coverage includes exact PHP payload, confirmed capture, IsCreated true/absent, returned-ID mismatch/missing, missing/ambiguous original lead, email mismatch, network uncertainty, field readback, duplicate prevention, OTP and SQL guards. All 25 original PHP field names/order were independently compared; the existing DB adapter/service/frontend files matched the already deployed patch byte-for-byte. No live provider call, submission, SQL, key read/change or server operation was performed during implementation.

### Backend-only manual deployment

Use the prepared landingpage-profile-capture-patch.tar.gz; verify its accompanying SHA-256 before extraction. Members:

```text
backend/src/providers/followup.mjs
backend/src/profile-diagnostics.mjs
backend/scripts/diagnose-profile.mjs
```

1. Upload only this archive to the SSH user's home, then compare its SHA-256. Do not reuse the previous ten-file confirmation archive.
2. Confirm /home/ubuntu/landingpages/current resolves to the existing approved release and back up only these three current files into a small protected archive, without overwriting earlier backups.
3. Stop only landingpage-backend, allowing its existing graceful worker shutdown to complete. Leave frontend/Apache and other applications running; submissions may be temporarily unavailable during the restart window.
4. Extract these three members into that same release and set their ownership to landingpages_app:landingpages_app. No new release folder, configuration edit, dependency installation or frontend build.
5. Start landingpage-backend and check service status, backend /ready and frontend /api/readiness. Read-only diagnostics must still make zero writes. This does not retroactively add capture activities for old profiles.
6. One separately approved new form/profile test can verify the new Lead Capture activity and field readback; never replay saved production profiles to test it. Check private profile-delivery logs. On failure, stop the backend, restore only the backed-up source files, then start/check readiness; retain data and configuration.

A plain backend restart does not replay profile records. The already-enabled referral worker may resume its unrelated guarded referral queue, unchanged by this patch.

Earlier sections below describe historical comparison and the first ten-file confirmation patch; the current three-file list above is the deployment scope for this follow-up.

## Original PHP comparison correction

The earlier comparison below covers preserved pre-RDS Next.js copies, not the original PHP handler. Direct inspection of sanitized BVDU `process/lead-profile-submit.php` (lines 91-128) and `methods/referral-lsq.php` (lines 162-175) establishes a material difference: PHP builds the original enquiry/tracking payload plus the three profile values, sets SearchBy=Phone, and calls Lead.Capture. It looks up the original applicant first and compares the capture result ID with the original ID. Current Next.js uses Lead.Update with only the three profile fields and then verifies those values through readback.

The profile field mappings themselves match. Lead.Update does not call the PHP capture path; equality of current lead values does not establish parity of activity history, capture-triggered automation, visibility or user permissions. This is consistent with missing values in the viewed Lead Capture activity, but exact LSQ account behaviour still needs confirmation. A capture call may write/create before its returned ID is checked; do not switch endpoints, recapture, replay existing submissions or promise duplicate-free parity without a separate reviewed change. This correction changes documentation/tracker only, not deployed code, records, keys or mappings.

## Comparison and findings (pre-RDS Next.js versus RDS Next.js)

| Concern | Preserved pre-RDS source | RDS copy before this fix | This fix |
| --- | --- | --- | --- |
| Storage | Supabase REST/RPC | Direct PostgreSQL in `landingpage` | Unchanged |
| Timer, preset and duplicate rules | Server-controlled 60 seconds; one profile per parent | Equivalent rules after table/schema renaming | Unchanged |
| LSQ write | Phone lookup, then `Lead.Update` | Same endpoint and mappings | Same update plus same-lead field readback |
| Mark sent | LSQ success acknowledgement | LSQ success acknowledgement | Readback must verify identity and all submitted fields |
| Failed delivery | Technical error in browser | Saved confirmation with internal review status | Distinct saved-but-sharing-delayed confirmation; technical details in logs |

The comparison used `mba-shared-platform` and the earlier `bvdu-otp-ec2-local` copy. `contracts/profiles.mjs`, profile validation and lead-mapping source matched. Normalized `begin_followup`, `claim_followup` and `followup_context` bodies matched after intentional naming changes. No schema-caused loss of the latest checked profile was established. The user's read-only server diagnostic showed its three values equal to LSQ; this update made no live provider calls.

## Verified delivery flow

1. Retain campaign/session, completed-enquiry, OTP, preset, timer and request-identity guards.
2. Save the existing follow-up payload and claim it atomically.
3. Retrieve one lead by parent phone; require the parent email to match before writing.
4. Call `Lead.Update` once with the original field mapping.
5. GET `Leads.GetById` for that exact ID; verify ID, phone, email and all submitted mapped values.
6. Only then mark `sent` and log `profile_delivered`.
7. Rejection, timeout, rate limit, malformed response, identity/value mismatch or status-persistence failure retains review handling. Never recapture a lead or blindly repeat a write.

| Profile input | Unchanged LSQ field | Value |
| --- | --- | --- |
| `age` | `mx_Age` | Selected age group |
| `academic_stream` | `mx_Education` | Selected stream |
| `fld_education` | `mx_Message` | `Highest education: ` plus selection |

Lookup/update/readback share a 30-second budget; each request is capped at 20 seconds, below the existing 45-second frontend timeout. Readback adds one GET, not polling. A temporarily stale read becomes unconfirmed; it is not proof the write failed and never triggers automatic replay.

Visitor confirmation distinguishes confirmed sharing, sharing confirmation in progress and saved-but-delayed sharing. The stored profile remains locked against repeated submission; refresh obtains its state through the guarded context route. Codes, HTTP status and stages stay in private logs. No raw provider text, keys, OTPs or applicant values are added to logs. Existing sent rows are not automatically reverified or rewritten. Historical acceptance still needs independent read-only checks.

The referral worker remains referral-only. This patch does not change its switch or reset existing records. Both compared Next.js flows update current lead fields. Original PHP uses the separate capture path described in the correction above; activity parity was not established.

## Consent error alignment

Previously, feedback was inserted directly after the checkbox, becoming another item in its checkbox/label flex row. It now sits after that entire row or enclosing label, inside the submitted form. Text-only rendering, input focus, `aria-describedby`, validation and payloads are preserved. Border-box sizing keeps feedback padding within the available width. Original page colours and layout remain unchanged outside the error placement.

## Checks and remaining acceptance

- Full backend suite: 81 passed, zero skipped, synthetic providers and disposable local database. Two subsequently added contract checks passed in a 24-case focused run.
- Frontend suite: 25 passed; production build passed. Landing ISR and dynamic thank-you/API boundaries retained.
- Covered value mismatch, wrong lead/email, readback rate limits, unverified acknowledgements, repeated-request write prevention, response forwarding, GET-only diagnostics and checkbox-row placement.
- No live LSQ/SMS calls, submissions, SQL changes, private-settings edits, deployment or service restart performed. Browser visual and post-deployment acceptance remain pending.

## Minimal manual patch

Upload only these source paths into the existing approved release; preserve relative paths. Back up only affected files first. No new release copy, full-project upload, dependencies or SQL migration is needed. Never upload Windows `.next`, private settings or local `node_modules`.

```text
backend/src/providers/followup.mjs
backend/src/profile-diagnostics.mjs
backend/src/service.mjs
backend/src/postgres.mjs
backend/frontend-adapter/shared-forwarder.mjs
backend/scripts/diagnose-profile.mjs
frontends/shared/profile-timer.mjs
frontends/shared/FollowupForms.jsx
frontends/universities/lib/form-feedback.mjs
frontends/universities/styles/followup.css
```

Rebuild the existing frontend once on Linux and restart only the application frontend/backend during the approved window. Apache, other applications, keys and LSQ/SMS mappings stay unchanged. User-reported current server names are `/home/ubuntu/landingpages/current`, account `landingpages_app`, units `landingpage-frontend` and `landingpage-backend`; private configuration remains in `/etc/bvdu`. Verify effective paths before commands. No activation is included in this document.

After activation, check readiness, HTTPS, anonymous thank-you redirect and consent feedback, then prefer a read-only existing-profile comparison. Do not resend old profiles, reset review rows or create replacement leads. Any fresh live submission needs explicit authorization. Test and documentation updates remain local for review.
