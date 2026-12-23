# BVDU ID continuity, missing fields and referral retries

## Current combined patch: brochure-only addition

The existing six backend source files are unchanged. The only new runtime change is `contracts/campaigns.mjs`: the active BVDU campaign now supplies the brochure URL already used by the new sanitized PHP thank-you page:

https://jaro-website.s3.ap-south-1.amazonaws.com/wp-content/uploads/2026/06/MBA-Brochure.pdf

The existing thank-you Download Brochure component already accepts this property, opens it in a new tab and retains the original button styling. Landing-page brochure buttons continue opening the enquiry popup, matching PHP; they are not changed into direct downloads. The PDF stays on S3 and is not copied into the project or EC2 archive. Its public HEAD response was HTTP200, application/pdf, 4,847,461 bytes. No new libraries, routes, OTP policy, key or LSQ mapping changes.

The refreshed `landingpage-id-retry-patch.tar.gz` has seven members: the original six below plus `contracts/campaigns.mjs`. The old six-member checksum is superseded. All 26 frontend tests and the local production build passed. No live form submission, deployment or real LSQ/SMS write was performed. Other non-OTP, owner-policy and page-leave-tracking work remains paused.

### Deployment order for this combined archive

1. Upload the refreshed archive from Windows PowerShell; verify its new SHA-256 in SSH. Confirm `current` still targets the approved existing release.
2. Back up exactly the seven archive members into a small protected archive; do not overwrite earlier backups or copy the entire project.
3. Stop only `landingpage-frontend` and `landingpage-backend` for the build window. Apache and unrelated services remain running. Allow the existing worker shutdown to drain; do not reset delivery states.
4. Extract the seven files into the same release with no-same-owner/no-same-permissions; restore only their `landingpages_app` ownership.
5. Rebuild the existing frontend once on EC2 with `/opt/node22` and lower CPU priority. Unlike the older six-file backend-only patch, this combined brochure/config update DOES require a frontend build. No dependency install, new release folder, database migration or private-setting edit.
6. Start both application services; check service status, backend `/ready`, frontend `/api/readiness`, public HTTPS and anonymous thank-you redirect.
7. In an existing legitimate completed session, check Download Brochure opens the approved S3 PDF. Do not create a new enquiry/profile/referral just to verify this link. The public PDF can also be checked independently without a submission.

If the build fails, keep the application stopped, restore the seven backed-up files and rebuild the restored frontend before starting/checking services. Do not erase data, JSON IDs or private configuration. Keep the protected backup until acceptance. Older backend-only instructions below are historical and do not apply to the refreshed seven-file build step.

22 December 2026. Implemented and tested locally, not deployed. Applies to the separate BVDU AWS copy only. Existing working profile Capture, security fixes and visitor messages are retained.

## Preserved scope

- OTP policy, OTP field names, hashing/expiry/resend guards and verification flow are unchanged.
- Eligibility remains disabled; postgraduate enquiries continue through the existing OTP and LSQ flow. No ineligible endpoint or new education UI is enabled.
- No table, column, SQL procedure, RLS/grant, reporting projection, schema marker or dependency change. Existing DB business fields and state transitions are retained.
- The delivery adapter now adds one server-only LSQ receipt ID into the existing parent JSON payload during the same successful-delivery update. This is a metadata addition, not a schema migration or business-column remapping. It adds no separate DB round trip.
- Existing approved source, university/product, profile, referral, OwnerId, Notes and OTP mappings are retained. Only verified missing BVDU enquiry attributes are added as described below. Other campaigns keep their original generic mapping.
- No cleanup/deletion, real submission, provider write, key/configuration inspection/change or server operation was performed during implementation.

## ID flow and missing handling

| Value | New handling | Existing handling retained |
| --- | --- | --- |
| Original applicant ProspectID | Validate Capture Message.RelatedId and save as payload._lsq_prospect_id with sent; conflicting IDs cannot replace it | Browser request IDs and submission UUIDs remain separate |
| Profile applicant ID | Lookup must agree with the stored original ID when available; otherwise stop before Capture | Phone/email checks, pinned ProspectID, IsCreated=false and value readback |
| Referral original_id | Parent receipt ID must agree with current lookup and any saved workflow.original_id | Persist original_id in the same workflow checkpoint |
| opportunity_id | A previously saved opportunity wins over changed current match filters | Validate applicant association, complete pages and unique/latest selection for a new choice |
| owner_id / OwnerId | Resolve from that chosen opportunity, not a client-supplied or fixed value | Capture OwnerId, targeted Lead.Update correction if needed, and final verification |
| referral_id | Continue saving the returned LSQ referral ProspectID in workflow.referral_id | Check it differs from applicant, agrees with any prior referral ID, and passes identity verification |

A local referral record ID remains form_followups.id (UUID). PHP's numeric local referral_id and its LSQ referral_prospect_id are different concepts; no table/reporting-field rename is introduced. No invented opportunity/owner schema fields are added to the applicant profile payload.

The server validates and strips unknown browser fields before storage. A browser cannot set _lsq_prospect_id. The value is not returned in frontend responses, public ISR data, LSQ form-field arrays or session workflow cookies. It is stored as private backend metadata. Existing request hashes remain unchanged and retries reuse their existing saved row.

Older submissions without this metadata are not recaptured or blindly backfilled. Their existing unique phone/email lookup and workflow original_id checks remain, but they cannot prove historical main-Capture ID continuity that was never stored. No old records are rewritten by deployment.

## Confirmed missing enquiry mappings

The original PHP enquiry field list was compared with main/popup Next.js payloads. BVDU adds SearchBy=Phone and Company='', plus the original empty mx_SubSource/mx_Referee_Name/mx_Referee_Contact where missing. Popup Capture retains mx_UTM_ID from its existing attribution. Optional mx_Education and mx_Graduation_Status use actual stored education/graduation input when available; no fabricated graduation value, eligibility rejection or new form field is introduced. Existing approved extras, including mx_Eligibility_Check_1 and OTP verification, remain unchanged.

The thank-you profile's 25 PHP attributes and the approved referral map are not replaced. Postgraduate is not added to a rejection list. Source/UTM and university values continue to come from the validated stored enquiry/campaign, not profile/referral overrides.

## Safe referral retry

Before Capture, the existing worker saves capture_in_flight. A definite HTTP429 response on that Capture endpoint now checkpoints waiting_for_opportunity, preserving prior identity references and honoring Retry-After/backoff. A later guarded attempt can retry that rejected call. Network timeouts, malformed/uncertain replies, HTTP failures other than explicit 429, and saved Capture results do not release the intent or cause a blind resend. Existing five-attempt and review safeguards remain.

No scheduler or worker switch is changed. Backend restart may resume the already-enabled guarded referral queue; it does not replay profile updates or completed enquiries.

## Opportunity request compatibility correction

The earlier static comparison described missing explicit PHP Columns as a gap. Existing regression evidence shows the default system-field request is deliberate compatibility handling. It remains unchanged; this patch does not reintroduce the PHP projection and risk dropping required opportunity IDs. The API documents default opportunity fields: https://apidocs.leadsquared.com/get-opportunities-by-lead-id/. Saved-ID precedence and all returned association/ID checks are corrected independently. A configured custom matching field that is missing still fails closed rather than selecting an unrelated opportunity.

## Checks

All 102 backend tests passed with synthetic providers and a disposable local database, zero skips. Final receipt-ID guard changes were also checked by 33 focused cases and five PostgreSQL cases. All 25 existing frontend tests passed without a rebuild. Coverage includes returned receipt validation, private metadata persistence/immutable binding, forged client IDs, different applicant lookup, workflow ID/owner chain, saved-opportunity precedence, explicit Capture429 retry, uncertain-capture read-only reconciliation, missing/changed fields, postgraduate acceptance and all existing OTP/idempotency/RLS guards.

No real LSQ/SMS requests, test leads, live SQL or browser provider acceptance occurred. Provider Capture remains create-or-update: external matching/concurrent identity changes and account activity permissions still need controlled live acceptance. Tests do not establish an unconditional external no-duplicate guarantee.

## Small manual patch

Packaging is pending: restricted execution failed before running (CreateProcessWithLogonW error 3). No archive/checksum/upload/deployment exists for this six-file update. Do not elevate or use an unrestricted runner. See ../CONTINUE_ID_RETRY_PATCH.txt. An additional 17-case referral run passed, including verified-referral-only OwnerId correction.

Six source files only:

```text
backend/src/providers/leadsquared.mjs
backend/src/providers/lead-mapping.mjs
backend/src/service.mjs
backend/src/postgres.mjs
backend/src/providers/followup.mjs
backend/src/referral-worker.mjs
```

Upload landingpage-id-retry-patch.tar.gz and verify the current SHA-256 sidecar. Confirm /home/ubuntu/landingpages/current still resolves to the approved release. Back up only these six current files without overwriting existing backups; stop only landingpage-backend and let its worker drain; extract into the same release, restore landingpages_app ownership and start the backend. Check backend/frontend readiness and HTTPS. No frontend rebuild, new release, database migration, key change or dependency install is required. Leave other services/Apache running; submissions can be briefly unavailable during the backend-only window.

First prefer read-only verification. Any new full main/profile/referral acceptance must be separately approved and submitted only once; never replay production rows or reset sent/review states. For rollback, stop the backend and restore the six backed-up files only, then start/check readiness. JSON receipt metadata is additive and must not be erased as part of rollback.

## Dormant code inventory

The old Supabase runtime adapter/history, disabled university definitions and direct-referral fallback remain present but inactive for this BVDU runtime. Historical migrations also support regression/reference work. Lead.Update is still used for referral owner correction and explicit profile repair. No inactive file was deleted; references and rollback/test use must be checked before any separate cleanup.

## Refreshed archive verification

Seven source files, 13872 bytes. SHA-256: `7614496b8c793cdb1fc3af0556a6abd40bfcc51f0d6d4c6ca417b0cc2e2ff58e`. Original six backend members unchanged. Use this checksum instead of the previous six-file value. Not deployed.
