# Next.js landing pages

Reusable university landing pages and a shared backend, maintained by Prerna Gyanchandani (prernag-31). This repository starts from the latest local BVDU AWS deployment copy, including the seven-file ID/retry/brochure patch. Server deployment and final provider verification remain separate operator steps.

## Repository and deployment boundaries

- Application source, public page assets, SQL definitions, tests, CI and guides belong in Git.
- Never commit private environment files, passwords, API tokens, PEM/private keys, database rows/dumps, logs, installed dependencies, generated builds or local release archives.
- `.env.example` contains configuration names and placeholders only. Enter real settings privately on the server.
- Guides are versioned for developers. A future AWS release package must select runtime files explicitly and exclude guides, tests and local artifacts; it must not upload the entire repository. `.gitattributes` marks guides and test/tool folders `export-ignore` for `git archive`; public downloadable PDF assets remain included. Any future workflow must preserve this boundary.
- Current automation runs checks only. AWS deployment, DNS and database changes are not triggered by a push.
- CMS and the original MBA Render repository remain separate.

## Main folders

| Folder | Purpose |
| --- | --- |
| `frontends/universities` | Unified Next.js frontend; BVDU OTP landing and guarded thank-you routes |
| `frontends/shared`, `frontends/otp`, `frontends/direct` | Shared components and source dependencies used by the frontend |
| `contracts` | Campaign configuration and shared public links |
| `backend/src` | Shared OTP, PostgreSQL, LeadSquared and referral processing |
| `backend/postgres` | Schema, restricted-role setup and verification SQL; no saved submission data |
| `backend/tests`, `frontends/universities/tests` | Synthetic automated checks |
| `.github/workflows/ci.yml` | Backend, PostgreSQL 18.3 and frontend checks; no deployment job |
| `docs`, `deploy` | Architecture, operating guides and service templates |

## Local development

Use Node.js 22. Install with `npm ci --ignore-scripts` separately in `backend` and `frontends/universities`. Configure private environment files using the setup guide; never commit them.

```sh
# Backend directory, with private settings supplied by your shell/server
npm start

# Frontend directory, with private settings supplied locally
npm run dev
```

Verification: backend `npm test`; frontend `npm run test:tracking` and `npm run build`. PostgreSQL integration checks require the documented disposable test database. Never point tests at production data.

## Current release behavior

OTP and approved LSQ/DB mappings remain intact. Postgraduates continue through the existing flow; eligibility filtering is disabled. Main-enquiry receipt IDs bind downstream profile/referral operations. Confirmed profile delivery uses the PHP-compatible Lead.Capture flow and field readback. Referral retries preserve IDs and avoid replaying uncertain writes. The thank-you brochure button uses the approved public PDF link. Technical errors stay in restricted logs.

The public landing page uses ISR; forms, OTP, sessions and thank-you access remain dynamic. Anonymous thank-you access redirects to the campaign landing page.

## Detailed guides and history

# BVDU OTP on AWS

## Brochure link in the pending combined patch

The existing BVDU thank-you brochure button now uses the public S3 PDF from the new sanitized PHP source. Landing-page enquiry popups and all submission logic remain unchanged. The refreshed patch adds only `contracts/campaigns.mjs` to the original six backend files; the PDF stays on S3. A frontend rebuild is required for this combined seven-file archive. See [current patch and deployment order](docs/ID_RETRY_PATCH.md). Other new-page changes remain paused; nothing is deployed automatically.

## Pending ID and retry follow-up

The local backend-only follow-up retains the original LSQ receipt ID in existing private JSON metadata, validates profile/referral ID continuity, honors saved opportunities and retries only explicit rejected Capture429 calls. Verified missing BVDU enquiry attributes are added; approved mappings, OTP and disabled eligibility/postgraduate acceptance are preserved. No SQL schema migration or frontend rebuild. See [current flow, checks and six-file deployment scope](docs/ID_RETRY_PATCH.md). This follow-up is not deployed.


## Thank-you profile capture follow-up

The local backend-only follow-up now reproduces the original PHP Lead.Capture payload for thank-you profiles. It checks the existing lead identity, refuses unconfirmed/new-ID responses and retains three-field readback before marking sent. Existing saved records are never automatically recaptured. The database, OTP, keys, frontend and original LSQ field mappings remain unchanged. See [comparison, provider limits, tests and three-file deployment scope](docs/PROFILE_DELIVERY_VERIFICATION.md). This follow-up is not yet deployed; no frontend rebuild is required.

Separate BVDU-only source, based on shared MBA main `6ab67ea`, with a direct PostgreSQL backend prepared on 17 December 2026. Original shared/local/EC2 deployments are preserved.

| Read first | Contents |
| --- | --- |
| [Architecture](ARCHITECTURE.md) | AWS topology, ISR/dynamic boundaries, modules, data flow, security, performance, future pages and implementation status |
| [Deployment and Adminer guide](DEPLOYMENT.md) | Selected DB, exact SQL files/import order, private settings, existing Apache/systemd release update and rollback |
| [Current architecture/Adminer PDF](docs/BVDU_AWS_Final_Architecture_and_Adminer_Guide.pdf) | Printable version of both guides; copy exact terminal commands from companion text files |
| [SQL files](backend/postgres/) | Restricted role, complete fresh schema, application grants and read-only verification |
| [Tracker](backend/TASK_TRACKER.md) | Dated ownership/evidence and pending acceptance gates |

## Current scope

- Only `/bvdu/mba/otp` and its guarded thank-you route are exposed. Other campaigns require a separate reviewed change.
- Public landing uses existing five-minute ISR. Forms, OTP, APIs and private thank-you pages stay dynamic; provider/database credentials stay on the backend.
- Backend startup uses PostgreSQL only, a pinned driver and verified TLS. No runtime Render or Supabase fallback. Shared compatibility code and older Supabase SQL/tests are retained as source history; they are not the active storage driver.
- OTP, LSQ/SMS mappings, form validation, page design and referral rules are preserved. No private values copied, no real provider submission, remote DB import or deployment performed.

## Checks and remaining gates

Local synthetic checks: 65 backend tests, 22 frontend tests, production build and HTTP smoke. SQL tests use an embedded PostgreSQL-compatible engine locally; `.github/workflows/ci.yml` additionally defines a disposable PostgreSQL 18.3 / Node 22 Linux check. That remote CI and actual RDS TLS/role/schema acceptance are pending publication and operator action. Local machine uses Node 24; AWS must run the supplied Node 22.

Use only the current guides above. Earlier dated migration-plan PDFs are historical and may describe then-pending adapter work. GitHub/AWS account setup, OIDC/SSM promotion, CloudWatch/backup configuration and live migration acceptance are not claimed complete. CI does not automatically deploy this app.

Server-team requirements and go-live handover: [Deployment handover PDF](docs/BVDU_AWS_Server_Team_Deployment_Handover.pdf).

Profile support: read-only `backend/scripts/diagnose-profile.mjs` (from repository root; `scripts/diagnose-profile.mjs` from backend) inspects a supplied profile UUID using private runtime env. It does not send LSQ writes or mutate records. Saved-profile acknowledgement confirms PostgreSQL persistence only; provider review remains in restricted logs and the follow-up delivery/last_error fields. Never reset review to pending or resend an enquiry to diagnose profile delivery. Current patch is local, not server-activated.

See docs/FINAL_CANDIDATE_PATCH.md and PATCH_FILES.txt. One reviewed source patch reuses the existing private candidate. It includes visitor-message presentation changes, so build that candidate frontend once on Linux. No SQL/schema/dependency/key or provider-field mapping changes. Existing-profile reconciliation uses only Lead.Update on one uniquely verified existing lead, never capture, with persisted intent and field readback before marking sent. Original profile failure was not recorded precisely; live recovery remains pending. Production cutover and later reviewed cleanup are separate approval gates.
