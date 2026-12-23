# BVDU new sanitized PHP source comparison

22 December 2026. Static, analysis-only review. No imported PHP/JavaScript execution, real submissions, SMS/LSQ calls, application changes or deployment.

## Compared sources

- Previous PHP: C:/Users/HP/folder_api_key_removed/bvdu-otp/bvdu-otp_sanitized
- New PHP: C:/Users/HP/folder_api_key_removed/bvdu-otp-new/bvdu-otp-new_sanitized
- Existing Next.js: separate bvdu-aws-deployment-20261216 source. Its Capture patch was reported fixed by the user; live acceptance here is user-reported, not a new remote check.

Configuration directories, configuration/connection files, private exports, credentials, logs, database dumps, dependencies and work directories were excluded. For 177 old versus 178 new eligible application/asset files, 172 were byte-identical, five existing handlers differed and one handler was added. This is not a claim that private settings were inspected.

## Exact changed/new file list

| File | Difference | Required Next.js update |
| --- | --- | --- |
| process/ineligible-form-submit.php | New database-only handler for four education values, with no OTP or LSQ delivery | Optional feature only after eligibility policy and activation are approved; not safe to copy directly |
| process/enquiry-form-submit.php | Sanitized SMS construction changed inside an already-disabled OTP block | None; preserve working server-side OTP and private provider configuration |
| process/lead-profile-submit.php | Connection/base-setting placeholder difference | None; retain current PHP-compatible Capture fields, identity checks and readback |
| process/otp-check.php | Connection/base-setting placeholder difference | None; retain existing verification and LSQ mapping |
| process/otp-send.php | SMS connection material replaced with incomplete sanitized construction | Do not copy; private backend settings remain the source of provider configuration |
| process/otp-send-pop.php | Same SMS sanitization difference | Do not copy; preserve resend limits and bound OTP/session handling |

No field/payload mapping changes were found in the changed profile and OTP-check handler logic after excluding connection-setting differences. Sanitizer placeholder differences are not executable provider settings.

## Logic-by-logic comparison

| Logic | Previous PHP | New PHP | Existing Next.js / action |
| --- | --- | --- | --- |
| Design, images, fonts, CSS and entry markup | Original page | Checked files identical | No source-driven design replacement needed; retain prior alignment fixes |
| Main and popup fields | Name, email, phone, location and consent; initial education markup commented out | Same | Preserve the current visible form; timed profile remains separate |
| Input checks | Enquiry validates name/email/ten-digit phone/location; legacy consent also accepts an object | Same | Keep current scalar consent, origin/CSRF/session validation; do not inherit loose PHP consent handling |
| Education routing | Main/popup eligibility branch commented out | Still commented out; added backend endpoint not invoked by active branch | No active eligibility workflow to migrate unless explicitly enabled |
| New ineligible endpoint | Referenced only in disabled/legacy JS; handler absent | Saves contact, selected education, tracking and OTP=No to DB; does not call LSQ or SMS | Missing optional capability, not a required live parity fix; use guarded/idempotent backend action if approved |
| Eligibility lists | Disabled JS list: 10th Pass, 12th Pass, Pursuing Graduation | New endpoint adds Post Graduation Pass to that list; main isEligible list includes all five labels | Conflicting rules: clarify postgraduate/graduate and combined diploma labels before implementation; never silently exclude postgraduates |
| Normal enquiry | Database save then immediate Capture with OTP false; OTP block commented out | Same except sanitized URL text | Deliberate difference: deployed OTP campaign must continue verify-before-capture, not adopt this non-OTP PHP shortcut |
| SMS and resend | Separate send handlers and private provider settings | Connection values sanitized/incomplete | Existing Next.js settings, rate limits and server verification stay unchanged |
| OTP verification | Separate handler verifies stored OTP and captures verified fields; legacy CSRF check commented out | Same logic except setting placeholder | Retain secure Next.js CSRF and campaign/parent binding; never copy commented-out checks |
| Thank-you profile | Sixty-second session-bound profile with allowed options and full Lead.Capture payload | Same handler logic and fields | Already covered by existing Capture patch plus readback; no new endpoint/schema/mapping update indicated |
| Referral and worker | Queued referral handlers, opportunity/owner helper and cron logic | All checked source files identical | Keep current guarded worker, retry/rate-limit handling and mappings |
| Database procedures | Legacy MySQL application helper and table writes | Shared helper unchanged; new endpoint reuses it | Preserve RDS PostgreSQL schema/adapter/projections; no schema migration justified by this diff |
| Attribution | Stored parent source/UTM/click IDs and original LSQ fields | Same | Preserve current mappings and private configuration; no new provider fields |
| Privacy/navigation | Legacy successful main form uses base64 phone/email query parameters | Same | Retain current session-bound thank-you URL without applicant data in query strings |
| New endpoint security | Endpoint absent | No explicit CSRF, consent verification, stable request ID or full contact validation in added handler | If enabled, implement through current protected Next.js/backend path, not a public copy of PHP |

The added endpoint sets terms and graduate-mark flags rather than validating submitted consent or deriving a clear eligibility policy. Browser-supplied university/program/tracking values must not bypass campaign configuration. Direct endpoint reachability is distinct from a commented-out UI caller: deploying that PHP endpoint can still expose a database write route even though normal forms do not invoke it.

## Recommended update list

1. No immediate design, working OTP, profile Capture, referral, DB schema or LSQ mapping change is required to match the new active source.
2. Decide whether education/eligibility filtering should actually be enabled; the new PHP currently leaves it disabled in the active page.
3. If enabled, approve one consistent education list and expected handling of postgraduate/graduation/diploma options before changing the UI or backend.
4. Add a server-selected eligibility policy and protected database-only path using existing CSRF/session/consent/contact validation, rate limits and stable request claims. Classify these records clearly without falsely marking LSQ delivery or OTP verified. Review representation in existing JSON/status contracts before any migration; no schema change is proposed by this analysis.
5. Keep ineligible records out of normal OTP/LSQ/thank-you completion paths and referral processing. Provide an appropriate visitor message instead of submission success/thank-you access.
6. Test eligible and ineligible cases for both main/popup forms, tampered campaign/education values, replay/double click, missing consent and network errors using synthetic providers, then run one separately approved live acceptance if the feature is implemented.

Status: recommendations only. Do not copy sanitized URLs, disable OTP, expose a new endpoint, change existing mappings, alter RDS tables or submit test data based on this report. Browser behaviour and real provider delivery were not re-tested during static comparison.

## Approved follow-up scope

The user explicitly retained OTP and disabled eligibility with postgraduate acceptance. T-129/T-130/T-131 implement receipt-ID continuity, saved-opportunity retry selection, rejected Capture429 handling and verified missing BVDU enquiry fields; no new ineligible action, schema migration or field removal. Explicit opportunity Columns were reclassified as an intentional existing compatibility difference after checking the protected regression and provider default-field documentation. See ID_RETRY_PATCH.md. This implementation remains local pending deployment.
