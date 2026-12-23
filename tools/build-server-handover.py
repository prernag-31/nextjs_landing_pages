from pathlib import Path
from html import escape
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, Flowable, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'docs'/'BVDU_AWS_Server_Team_Deployment_Handover.pdf'
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='DocTitle',fontName='Helvetica-Bold',fontSize=22,leading=27,textColor=colors.HexColor('#142C48'),spaceAfter=14))
styles.add(ParagraphStyle(name='SectionTitle',fontName='Helvetica-Bold',fontSize=17,leading=22,textColor=colors.HexColor('#142C48'),spaceAfter=12,keepWithNext=True))
styles.add(ParagraphStyle(name='Subhead',fontName='Helvetica-Bold',fontSize=11,leading=15,spaceBefore=10,spaceAfter=5,keepWithNext=True))
styles.add(ParagraphStyle(name='Prose',fontName='Helvetica',fontSize=10,leading=14,spaceAfter=7))
styles.add(ParagraphStyle(name='CellText',fontName='Helvetica',fontSize=9,leading=12,spaceAfter=0))
styles.add(ParagraphStyle(name='CellHead',parent=styles['CellText'],fontName='Helvetica-Bold',textColor=colors.white))
styles.add(ParagraphStyle(name='SmallText',fontName='Helvetica',fontSize=8.5,leading=11,spaceAfter=5))
flow=[]
def p(s,style='Prose'): return Paragraph(s,styles[style])
def para(s):flow.append(p(s))
def sub(s):flow.append(p(s,'Subhead'))
def page(title):
 if flow:flow.append(PageBreak())
 flow.append(p(title,'SectionTitle'))
def table(head,rows,widths=None):
 data=[[p(escape(str(c)),'CellHead') for c in head]]+[[p(escape(str(c)).replace('\n','<br/>'),'CellText') for c in r] for r in rows]
 t=Table(data,colWidths=widths or [468/len(head)]*len(head),repeatRows=1,hAlign='LEFT')
 t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#193C5D')),('VALIGN',(0,0),(-1,-1),'TOP'),('GRID',(0,0),(-1,-1),.4,colors.HexColor('#D4DEE8')),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,colors.HexColor('#F3F6F9')])]))
 flow.append(t);flow.append(Spacer(1,9))
def item(label,text):para('<b>'+label+'</b> '+text)
class Topology(Flowable):
 def __init__(self,pipeline=False):Flowable.__init__(self);self.width=468;self.height=154;self.pipeline=pipeline
 def draw(self):
  c=self.canv
  def box(x,y,w,title,detail):
   c.setFillColor(colors.HexColor('#F0F5FA'));c.setStrokeColor(colors.HexColor('#A9BED2'));c.roundRect(x,y,w,48,5,fill=1,stroke=1)
   c.setFillColor(colors.HexColor('#142C48'));c.setFont('Helvetica-Bold',9);c.drawCentredString(x+w/2,y+29,title)
   c.setFont('Helvetica',8);c.drawCentredString(x+w/2,y+13,detail)
  def arrow(x,y,x2,y2):
   c.setStrokeColor(colors.HexColor('#477696'));c.line(x,y,x2,y2)
   if y==y2:c.line(x2-4,y2+3,x2,y2);c.line(x2-4,y2-3,x2,y2)
   else:c.line(x2-3,y2+4,x2,y2);c.line(x2+3,y2+4,x2,y2)
  if self.pipeline:
   for x,t,d in [(0,'Branch / PR','Checks and review'),(162,'Approved main','GitHub environment'),(324,'AWS deployment','Private S3 + SSM')]:box(x,99,144,t,d)
   arrow(144,123,162,123);arrow(306,123,324,123)
   box(65,10,148,'EC2 candidate','Build + health checks');box(255,10,148,'Promote / rollback','Release link + evidence')
   arrow(396,99,396,69);c.line(396,69,139,69);arrow(139,69,139,58);arrow(213,34,255,34)
  else:
   for x,t,d in [(0,'Browser','Public HTTPS'),(162,'Apache + Next.js','Private frontend :3000'),(324,'Backend API','Loopback :4100')]:box(x,99,144,t,d)
   arrow(144,123,162,123);arrow(306,123,324,123)
   box(162,10,144,'RDS PostgreSQL','Private TLS :5432');box(324,10,144,'LeadSquared / SMS','Existing HTTPS providers')
   c.line(396,99,396,78);c.line(234,78,396,78);arrow(234,78,234,58);arrow(396,78,396,58)

flow.append(p('BVDU landing page<br/>AWS deployment handover','DocTitle'))
para('Server team requirements and go-live plan<br/><b>17 December 2026</b>')
para('Please provision the access and operating controls below, then agree a deployment window with the application owner. The first release covers the BVDU OTP landing page and its private backend. Other university pages and the CMS remain on their existing services until separately approved.')
flow.append(Topology())
sub('Deployment boundary')
para('The frontend, enquiry API, background referral processing and application database will run on AWS. LeadSquared, the SMS gateway and Google Tag Manager remain external services. Their existing mappings, template settings and business rules must be preserved. No provider credentials belong in the repository, browser bundle or this document.')
table(['Current position','Required next action'],[
 ('Application prepared locally','66 backend checks passed with disposable PostgreSQL. Exact target-version CI, server checks and approved end-to-end acceptance remain outstanding.'),
 ('Database not initialized','The previous public-schema transaction failed and rolled back. Use the new landingpage-schema files; do not apply cached earlier scripts.'),
 ('Release not activated','No AWS deployment, production SQL or DNS change has been performed by this preparation work.'),
 ('Git-based delivery planned','CI definition exists locally. Private repository publication and AWS deployment automation are not yet activated.')],[134,334])

page('1. Information and access to provide')
para('Return identifiers, decisions and confirmation of access through the project handover. Deliver passwords, tokens and private keys only through the organisation\'s approved secure channel; do not place them in email attachments or tickets.')
table(['Owner','Required information or action'],[
 ('Infrastructure','AWS account/region, EC2 instance ID, approved access method, private connectivity to RDS, available disk/memory, application service account and maintenance window.'),
 ('Database administrator','Exact database and endpoint, PostgreSQL port/version, schema owner, separate runtime login, landingpage schema creation, runtime grants, verified CA bundle and backup/restore arrangements.'),
 ('Domain / security team','Confirm nextjsuat.jaro.in as the intended hostname or supply its replacement; provide DNS change access, stable EC2 address or ingress endpoint, certificate ownership and renewal method.'),
 ('Repository administrator','Empty private repository URL, collaborators, branch/review controls, CI permissions, protected deployment environment, AWS OIDC role and release-artifact location.'),
 ('Provider owners','Confirm existing LeadSquared and SMS configuration is valid from EC2 egress, any IP allowlist change, account quotas, OTP template registration and approved acceptance-test contact.'),
 ('Application owner','Approve source revision, preserve-design acceptance, data migration decision, final hostname/origin, test window, cutover and rollback decision owner.'),
 ('Operations','On-call contact, logs/alerts destination, retention, backup ownership, patching responsibilities and incident response route.')],[121,347])
sub('Access must be scoped to the work')
para('Use named administrative access, not shared credentials. Prefer Systems Manager where provisioned; SSH remains an acceptable approved route from a restricted source. Application services run as the existing unprivileged bvdu account. They must not run as root or use the RDS master login.')

page('2. Confirm the supplied infrastructure')
para('The following inventory was supplied during planning. Treat it as the intended target, not a live audit. The server team should confirm each item before the release window.')
table(['Component','Supplied target / confirmation needed'],[
 ('Location','AWS Mumbai; confirm account, region and environment classification.'),
 ('EC2','t3a.medium, 2 vCPU and 4 GB RAM; gp3 application storage was previously described as 30 GB. Confirm free space and competing workloads.'),
 ('Operating system','Ubuntu 24.04 LTS, x86_64. Confirm security updates and reboot requirements.'),
 ('Node.js','Project target Node.js 22.x. Existing runtime was placed under /opt/node22; verify supported approved patch, executable access and npm availability.'),
 ('Web server','Apache is already serving other sites on port 80. Reuse its virtual-host arrangement; do not start Nginx or replace existing sites.'),
 ('Database','RDS db.t3.micro, PostgreSQL 18.3, gp3 storage. Confirm allocated capacity, free storage, encryption, retention and permitted connections.'),
 ('Database / schema','Adminer showed stage_landingpage_db; verify exact spelling. Dedicated schema: landingpage. No new database is created by the supplied SQL.'),
 ('Existing installation','Earlier EC2 release and service paths may exist. Inventory the current symlink, virtual host and systemd units; retain them for rollback.')],[121,347])
sub('Capacity and availability')
para('These instance sizes are a starting point, not a concurrency guarantee. Measure existing load, baseline latency, connection usage, disk growth and build memory before approval. A single EC2 instance remains a single point of failure; document the accepted recovery time. High availability, autoscaling and large traffic targets require separate sizing and infrastructure decisions.')
para('Build only one candidate at a time. If building on the shared EC2 affects existing sites, use a compatible Linux CI build stage. Do not upload Windows node_modules or .next output as a production Linux release.')

page('3. Network, hostname and HTTPS')
table(['Connection','Required rule'],[
 ('Public browser to Apache','HTTPS 443 for the approved hostname. Port 80 only as needed for HTTP redirect or the chosen certificate validation method.'),
 ('Apache to frontend','127.0.0.1:3000 only. Preserve Host, scheme and the verified forwarding chain.'),
 ('Frontend to backend','127.0.0.1:4100 only. Do not expose this backend port through the EC2 security group or public Apache proxy rules.'),
 ('EC2 to RDS','Database port, normally TCP 5432, from the application EC2 security group only. No 0.0.0.0/0 database rule; verify VPC routing, DNS and any network ACLs.'),
 ('EC2 outbound','HTTPS to approved LeadSquared/SMS endpoints and required AWS/package/certificate services. Confirm NAT or internet egress where applicable.'),
 ('Administration','SSM with approved instance/operator permissions, or SSH from approved administrator sources. Adminer must remain access-controlled and private to staff.')],[132,336])
sub('Hostname activation')
para('Confirm ownership of nextjsuat.jaro.in and the approved stable ingress address. For direct EC2 hosting, the domain team generally changes its A record to the assigned Elastic IP. If using a load balancer or another ingress service instead, the team must supply that DNS target and confirm the proxy/TLS design first. Remove stale AAAA records unless IPv6 routing is intentional. DNS records cannot select a URL subpath.')
para('The application currently redirects / to /bvdu/mba/otp. Check both paths after activation and confirm the approved hostname in the backend origin configuration. Issue and install a valid hostname certificate, test its full chain and renewals, then reload only the BVDU Apache virtual host after a successful configuration test. Do not redirect unrelated hosts.')
sub('Visitor IP handling')
para('Confirm how Apache handles inbound forwarded headers before setting TRUSTED_PROXY_CIDRS. Trust only the verified immediate proxy chain. Do not trust arbitrary private ranges or client-supplied headers. Unverified addresses must not control security rate limits; preserve the existing reporting-only fallback behaviour.')

page('4. Database creation and permissions')
para('Use separate identities for setup and runtime. The existing setup user owns the application objects; the running backend must use a restricted non-owner login. RLS is enabled on application tables. The runtime policies currently permit only BVDU OTP records and linked follow-ups.')
table(['Order / executor','File and result'],[
 ('1. DBA','04_schema_owner.sql: replace the owner placeholder with the existing setup username. Create the private landingpage schema owned by that user. If it exists already, inspect ownership and grants; do not overwrite it.'),
 ('2. Existing setup user','01_schema.sql: run the complete fresh initializer once. Creates final tables/columns, identity numbers, constraints, indexes, 14 landingpage_ procedures, three triggers, reporting views, RLS and PUBLIC revocations. No CREATEROLE needed.'),
 ('3. DBA / authorised owner','00_dba_role.sql: after objects exist, create landingpage_app_role, install scoped policies and grant required access. DBA needs grant authority on the owner-created objects; coordinate with the owner if necessary.'),
 ('4. DBA','02_application_grants.sql: substitute exact existing database/runtime-login identifiers and grant CONNECT and group membership. Backend login must inherit the group and must not own database, schema or tables.'),
 ('5. Runtime login','03_verify.sql: confirm version marker, membership, ownership restrictions, RLS and zero-row table/view queries. Do not use the setup owner to bypass a failed readiness check.')],[133,335])
para('<b>Final tables:</b> landingpage.form_submissions, landingpage.form_followups and landingpage.form_request_limits; plus the read-only schema marker. <b>Reporting views:</b> landingpage.landing_page_data and landingpage.referral_details. Views do not duplicate lead storage.')
para('The runtime user must have no SUPERUSER, BYPASSRLS, CREATEDB, CREATEROLE or CREATE on landingpage. RDS connection settings use the exact endpoint and approved CA with hostname verification. Do not disable TLS verification to fix a connection failure. The backend pool defaults to five connections and caps configured size at ten; size total connections across every process, candidate and worker.')

page('5. Private configuration and provider access')
para('The server team should populate configuration privately. This list contains names and purposes only. Retain approved existing token/OTP/provider values unless their owner separately authorises rotation. No NEXT_PUBLIC variable may carry a credential.')
table(['Location','Variables / purpose'],[
 ('Backend database','STORAGE_DRIVER=postgres; PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD, PGSSLROOTCERT; PGSSLMODE=verify-full; PGPOOL_MAX. Runtime login only; no Supabase service key is used.'),
 ('Backend security','OTP_HASH_SECRET and BVDU_OTP_API_TOKEN. Confirm secure handover and existing-value continuity. Request authentication expects the current 64-character hexadecimal campaign token format.'),
 ('Backend LeadSquared','LSQ_API_BASE_URL, LSQ_ACCESS_KEY, LSQ_SECRET_KEY. Confirm the approved /v2/ base and existing endpoint resolution; do not change schema names, product mapping or owner-assignment rules.'),
 ('Backend SMS','OTP_SMS_URL, OTP_SMS_API_KEY, OTP_SMS_SENDER, OTP_SMS_ENTITY_ID, OTP_SMS_TEMPLATE_ID. Confirm the registered template matches the existing OTP message and delivery works from EC2.'),
 ('Backend operating settings','NODE_ENV=production, PORT=4100, UNIVERSITY_FRONTEND_ORIGIN for the approved HTTPS hostname, REFERRAL_WORKER_ENABLED. Keep worker false during candidate testing.'),
 ('Frontend server only','MBA_API_BASE_URL=http://127.0.0.1:4100, matching BVDU_OTP_API_TOKEN and NODE_ENV=production. The authentication token is a server-to-server credential, never browser-visible.'),
 ('Frontend proxy trust','TRUSTED_PROXY_CIDRS only after the actual proxy chain has been verified. Existing public GTM container/configuration is preserved; no analytics keys are introduced.')],[126,342])
para('Current file arrangement: /etc/bvdu/backend.env and /etc/bvdu/frontend.env, root-owned, group bvdu, mode 0640; parent directory restricted. The RDS CA file is referenced privately by PGSSLROOTCERT. A team-managed secrets store is suitable, but runtime retrieval/injection must be implemented and tested before replacing this arrangement.')
para('Keep private files, PEM files, database dumps, OTPs and provider responses out of Git, release archives and shared logs. Infrastructure necessarily needs private runtime settings; they are not source-code deliverables.')

page('6. Services, files and release layout')
table(['Path / service','Purpose and operating requirement'],[
 ('frontends/universities','Dedicated Next.js application. Build from the repository root layout; shared imports also require contracts, frontends/shared and referenced sibling modules/assets.'),
 ('backend','Private Node.js API, pg adapter, existing providers, validation and embedded referral worker. npm ci is required because pg is now a pinned dependency.'),
 ('backend/postgres','Reviewed SQL files. Run the fresh initializer only once; later schema changes require separate reviewed migrations.'),
 ('/opt/bvdu/releases/<release-id>','Immutable candidate code directory. Keep the previous release; never extract over the running release.'),
 ('/opt/bvdu/current','Active release symlink. Promote only after candidate checks, database compatibility and approval.'),
 ('bvdu-frontend.service','Next.js on loopback 3000; private environment file and writable Next.js cache/build directories owned by the service account.'),
 ('bvdu-backend.service','API on loopback 4100; private environment file, verified RDS TLS, clean shutdown and bounded connection pool.'),
 ('Apache BVDU virtual host','Existing shared web server terminates HTTPS and proxies the application. Test configuration before reload; preserve every other site.')],[154,314])
sub('Build and package rules')
para('Use locked installs for backend and frontend, then run the declared frontend production build. Public pages retain five-minute ISR; forms, APIs and thank-you/session handling remain dynamic. Source/configuration changes still require a build. ISR refreshes page output; it does not deploy new application code.')
para('Exclude .env files, private keys, dumps, logs, .git, node_modules and .next from the source transfer. Record the source commit and archive SHA256, verify them on EC2, install Linux dependencies and build the candidate. Keep enough disk for current and previous releases plus the candidate and build workspace.')
para('The frontend requires write access to its runtime cache under the release directory. Test this under the real bvdu account. Do not solve cache failures by granting world-write access or weakening systemd controls.')

page('7. Manual release now; GitHub delivery later')
para('This release will be deployed manually using the reviewed package, checksum verification, a separate candidate directory and controlled service activation. Git CI/CD is deferred. The workflow below is a future option only; do not configure or activate automated delivery during this deployment.')
flow.append(Topology(True))
table(['Stage','Required outcome'],[
 ('PR checks','Locked installs, backend tests, direct-schema validation, frontend interaction tests/build, secret/dependency checks and disposable PostgreSQL 18.3 tests. No real database/provider credentials in untrusted PR jobs.'),
 ('Approved main','GitHub OIDC assumes a narrowly scoped AWS role. Restrict audience and subject to the intended private repository and deployment environment/ref; do not add permanent AWS access keys to GitHub.'),
 ('Artifact','Create a commit-addressed source release with checksum, provenance and no secrets. Store in a private S3 prefix with encryption, limited IAM access and retention. A compatible Linux build artifact may replace EC2 builds after validation.'),
 ('SSM deployment','An allowlisted deployment command targets only the BVDU EC2 instance, retrieves the release, prepares a new directory, builds/tests it and runs candidate health checks. Restrict permissions to the specific bucket/prefix, instance and deployment document.'),
 ('Promotion','Apply only approved schema migrations separately, activate the release link and restart only the BVDU services. Verify backend readiness, frontend readiness and HTTPS before reporting success.'),
 ('Failure','Stop promotion or restore the previous compatible release. Preserve database writes and captured-provider checkpoints; notify the named owner with the commit, failed stage and rollback result.')],[112,356])
para('<b>Current status:</b> local CI configuration is prepared. The repository remote, required checks, OIDC trust, private artifact bucket, SSM deployment command, environment approval and rollback automation still need team setup and execution. No automatic AWS deployment is active yet.')

page('8. Candidate release and cutover')
item('1. Record the baseline.','Confirm the active commit/release, service status, hostname target, Apache site configuration, database state and available capacity. Retain a rollback copy and verify a usable database backup before any live migration.')
item('2. Prepare the database.','DBA provisions landingpage; the authorised setup user imports the fresh schema; DBA activates the restricted login. Run verification and confirm private TLS from EC2. Do not execute the initializer over an existing installation.')
item('3. Install a candidate.','Use a new release directory and protected candidate settings. Keep the worker disabled. Candidate backend uses loopback 4101; candidate frontend uses loopback 3502 and calls that candidate backend. Do not replace working settings yet.')
item('4. Check without writing data.','Verify backend /health and /ready; frontend /api/readiness; BVDU landing, CSS/images/favicon, root redirect, denied unrelated routes and guarded thank-you redirect. Inspect desktop/tablet/mobile layouts through an approved private tunnel.')
item('5. Complete approved acceptance.','With the application owner\'s permission, submit one controlled enquiry, verify OTP/SMS, database fields and LSQ mapping, then profile/referral behaviour. Reuse existing request identity for uncertain outcomes; do not create repeated test leads.')
item('6. Decide on historical data.','Confirm whether this is a clean start or a migration of existing BVDU records. For migration, use a DBA-reviewed consistent export/final delta and validate IDs, timestamps, sequences, links, pending jobs and provider checkpoints. Do not copy all Supabase system roles/schemas.')
item('7. Assign one worker.','Drain or disable the old BVDU worker before enabling the new owner. The embedded API worker checks every 30 seconds; individual retry times remain persisted. Do not add a second capture cron or another process running the same queue.')
item('8. Promote and activate DNS.','After approval, switch the release symlink, activate private runtime settings and restart only BVDU services. Confirm readiness before the domain team changes DNS, if needed. Test HTTPS/cookies/origins and watch logs during propagation.')
item('9. Keep unrelated services.','Other university pages still using shared Render/Supabase must remain available. Retire the old services only after every consumer has moved and historical data/retry ownership is reconciled.')

page('9. Go-live acceptance and evidence')
para('Application code checks are necessary, but they cannot prove provider credentials, database privileges, network connectivity or DNS are correct. Capture the following evidence during the authorised acceptance window.')
table(['Check','Pass condition'],[
 ('Build / runtime','Exact approved commit; CI green on target versions; services start after restart/reboot; cache writable without broad permissions.'),
 ('Network / TLS','Frontend/API ports private, RDS private to EC2, valid hostname HTTPS and verified database certificate. Other Apache sites unchanged.'),
 ('Database access','Objects only in landingpage, RLS enabled, runtime membership valid, no owner/bypass/elevated role attributes, /ready returns success.'),
 ('Page fidelity','Original colours, typography, logos/images, scrolling, popup alignment, FAQ/read-more, buttons and mobile/tablet/desktop visibility accepted.'),
 ('Form / OTP','Main/popup validation inline, invalid mobile blocked, OTP send/verify/resend/expiry and attempt limits retained; no LSQ capture before verification.'),
 ('Lead delivery','One logical enquiry per request identity; correct table columns and original LSQ schema/product/source/referrer/owner rules; retries do not duplicate captures.'),
 ('Thank-you / profile','Direct new-visitor access redirects home; legitimate verified session works; 60-second profile timer, expiry/saved messages and correct reporting columns confirmed.'),
 ('Referral / worker','Consent and linked referral row correct; one active worker; persisted retries/checkpoints; user-friendly status, no developer delivery diagnostics exposed.'),
 ('Tracking / privacy','Existing GTM loader and success duplicate prevention retained; tags reviewed by marketing on the final hostname; no keys, OTPs or applicant bodies in logs/events.'),
 ('Recovery / capacity','Previous-release rollback rehearsed, backup restore route known, agreed latency/error/resource thresholds met under representative approved load.')],[109,359])
para('Keep evidence to timestamps, commit IDs, safe request references and redacted screenshots/results. Do not attach real contact details, OTPs, private tokens or full provider payloads. Server team and application owner should confirm acceptance before traffic is switched.')

page('10. Operations, rollback and team response')
sub('Logs, monitoring and backups')
para('Collect systemd logs for bvdu-backend and bvdu-frontend plus the BVDU Apache access/error logs into the approved operations destination. Correlate failures by safe reference and stage. Never log environment dumps, request bodies, OTP values, provider URLs containing credentials or raw responses. Restrict log access, choose retention and configure disk rotation before launch.')
para('Alert on backend/frontend readiness failures, HTTP 5xx, process restarts, sustained latency, CPU/memory/disk pressure, RDS connection/storage pressure and growing referral backlog or review states. Liveness must remain independent of database availability. Provider delivery and queue health require separate checks; a running process does not prove delivery.')
para('Enable encrypted RDS backups and the agreed point-in-time recovery window, protect release artifacts and document a restore drill. Confirm recovery time and acceptable data loss with the owner. Regularly review OS/Node/PostgreSQL patches, certificates, dependency findings and secret access.')
sub('Rollback rules')
para('For a compatible code failure, stop promotion, point current to the previous validated release, restore its matching private configuration if required and restart only BVDU. Recheck readiness and HTTPS. A database cutover cannot be reversed by a symlink alone: reconcile new RDS writes and LSQ checkpoints before restoring the old database route. Never overwrite new enquiries or blindly resend uncertain captures.')
sub('Server team response requested')
table(['Confirmation','Team response'],[
 ('Infrastructure and access','Account/region and instance identifiers confirmed; approved operator access and service ownership assigned.'),
 ('Database','Exact DB/endpoint/port, landingpage owner, restricted runtime login and CA prepared; SQL execution and verification owner assigned.'),
 ('Hostname / certificates','Final hostname and DNS target confirmed; DNS/TLS change owner, timing and renewal plan agreed.'),
 ('GitHub / AWS automation','Private repository URL, CI/review controls, OIDC role, artifact location, SSM command and deployment approver agreed.'),
 ('Cutover and support','Historical-data decision, worker ownership, maintenance window, test contact, rollback owner and monitoring/on-call contact agreed.')],[139,329])

page('11. Handover files and technical references')
para('Local deployment source: bvdu-aws-deployment-20261216. Provide the complete reviewed application package rather than only the visible page directory. Exclude private configuration and generated dependency/build folders from source archives.')
table(['File / directory','Use'],[
 ('DEPLOYMENT.md','Detailed release/candidate/cutover commands and private variable names.'),
 ('ARCHITECTURE.md','Application boundaries, data/OTP/referral flow and developer responsibilities.'),
 ('backend/postgres/README.md','Current Adminer execution order, object list and runtime-access workflow.'),
 ('04_schema_owner.sql','First DBA action: prepare landingpage schema for the existing setup user.'),
 ('01_schema.sql','Fresh final schema initializer; no historical rename replay.'),
 ('00_dba_role.sql','Later DBA action: restricted group, policies and object grants.'),
 ('02_application_grants.sql','Later DBA action: runtime login membership/CONNECT and CREATE restriction.'),
 ('03_verify.sql','Read-only runtime permission/schema checks after activation.'),
 ('deploy/ and .github/workflows/ci.yml','Service templates and prepared checks; deployment automation still requires setup.'),
 ('backend/TASK_TRACKER.md','Implementation/check history and remaining activation dependencies.')],[186,282])
para('All numbered SQL files listed above are in backend/postgres. Use the execution order in section 4, not numeric filename order.')
sub('Official implementation guidance')
refs=[('Amazon RDS PostgreSQL TLS','https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/PostgreSQL.Concepts.General.SSL.html'),('RDS security groups and EC2 sources','https://docs.aws.amazon.com/AmazonRDS/latest/gettingstartedguide/security-groups.html'),('AWS Systems Manager setup','https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-getting-started.html'),('GitHub OIDC federation to AWS','https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws'),('Next.js self-hosting and cache considerations','https://nextjs.org/docs/app/guides/self-hosting')]
for title,url in refs:flow.append(p(f'<a href="{escape(url)}" color="#245D87">{escape(title)}</a>','SmallText'))
para('Use the application lockfiles and approved project runtime when implementing the release. Official product guidance can change; confirm any infrastructure setting against the organisation\'s AWS policies and installed versions.')

def footer(c,doc):
 c.saveState();c.setStrokeColor(colors.HexColor('#D4DEE8'));c.line(54,40,558,40)
 c.setFont('Helvetica',8);c.setFillColor(colors.HexColor('#52687C'));c.drawString(54,27,'BVDU landing page — server team deployment handover');c.drawRightString(558,27,str(doc.page));c.restoreState()
OUT.parent.mkdir(exist_ok=True)
SimpleDocTemplate(str(OUT),pagesize=(612,792),leftMargin=72,rightMargin=72,topMargin=48,bottomMargin=54,title='BVDU AWS deployment requirements and server team handover',author='Landing Page Platform').build(flow,onFirstPage=footer,onLaterPages=footer)
print(OUT)
