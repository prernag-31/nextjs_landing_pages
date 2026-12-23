import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp,rm,rmdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {randomUUID} from 'node:crypto';
import {createPostgresStore} from '../src/postgres.mjs';
import {postgresConfig} from '../src/postgres-pool.mjs';
import {createService} from '../src/service.mjs';
import pg from 'pg';

test('pool enforces verified TLS, bounded connections and safe private configuration',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'bvdu-ca-'));const cert=path.join(dir,'ca.pem');
 try {
  await writeFile(cert,'synthetic-test-certificate');
  const env={PGHOST:'db.example.invalid',PGDATABASE:'synthetic',PGUSER:'app',PGPASSWORD:'synthetic-private',PGSSLROOTCERT:cert};
  const config=await postgresConfig(env);assert.equal(config.ssl.rejectUnauthorized,true);assert.equal(config.ssl.servername,env.PGHOST);assert.equal(config.max,5);
  await assert.rejects(postgresConfig({...env,PGSSLMODE:'disable'}),/CONFIGURATION_REQUIRED/);
  await assert.rejects(postgresConfig({...env,PGPOOL_MAX:'100'}),/CONFIGURATION_REQUIRED/);
  await assert.rejects(postgresConfig({...env,PGSSLROOTCERT:''}),/CONFIGURATION_REQUIRED/);
 }finally{await rm(cert);await rmdir(dir);}
});

test('adapter parameterizes input and never exposes PostgreSQL error text or retries writes',async()=>{
 let calls=0;
 const store=createPostgresStore({pool:{query:async(sql,args)=>{calls++;assert(!sql.includes('synthetic-injection'));assert.equal(args[0],"synthetic-injection' OR true --");throw Error('private-db-password');}}});
 await assert.rejects(store.get("synthetic-injection' OR true --",'session','bvdu-otp'),e=>e.code==='POSTGRES_UNAVAILABLE'&&!String(e).includes('private-db-password'));
 assert.equal(calls,1);
});

const sqlTest={skip:!process.env.PGLITE_TEST_MODULE&&!process.env.TEST_POSTGRES_URL};
test('existing non-CREATEROLE owner initializes privately before DBA runtime activation',{skip:!process.env.PGLITE_TEST_MODULE},async()=>{
 const {PGlite}=await import(pathToFileURL(process.env.PGLITE_TEST_MODULE).href);const db=new PGlite();
 try{
  await db.exec('create role schema_builder login nosuperuser nocreatedb nocreaterole nobypassrls;create role outsider login;create schema landingpage authorization schema_builder;set role schema_builder');
  await db.exec(await readFile(new URL('../postgres/01_schema.sql',import.meta.url),'utf8'));
  assert.equal((await db.query("select count(*)::int as n from pg_roles where rolname='landingpage_app_role'")).rows[0].n,0);
  assert.equal((await db.query("select count(*)::int as n from pg_tables where schemaname='landingpage' and tablename like 'form_%' and rowsecurity")).rows[0].n,3);
  await db.exec('reset role;set role outsider');
  await assert.rejects(db.query('select * from landingpage.form_submissions'),/permission denied/);
  await assert.rejects(db.query("select landingpage.landingpage_rate_limit('synthetic',1)"),/permission denied/);
 }finally{await db.close();}
});
async function fixture() {
 if(process.env.TEST_POSTGRES_URL) {
  const url=new URL(process.env.TEST_POSTGRES_URL);
  assert(['127.0.0.1','localhost'].includes(url.hostname),'Disposable local CI PostgreSQL only');
  assert.equal(url.pathname,'/postgres','Use the disposable CI admin database');
  const admin=new pg.Pool({connectionString:url.href,max:1});
  const name='bvdu_test_'+randomUUID().replaceAll('-','');
  await admin.query('create database '+name);url.pathname='/'+name;
  // SET ROLE must survive expected SQL errors. Pool.query releases a client with
  // the error and replaces its session, silently restoring the admin login.
  const client=new pg.Client({connectionString:url.href});await client.connect();
  const db={query:(s,a)=>client.query(s,a),exec:s=>client.query(s),close:async()=>{await client.end();await admin.query('drop database '+name);await admin.end();}};
  try {
   await db.exec("do $$ begin if not exists(select 1 from pg_roles where rolname='landingpage_app_role') then create role landingpage_app_role nologin;end if;if not exists(select 1 from pg_roles where rolname='bvdu_app') then create role bvdu_app login inherit;end if;if not exists(select 1 from pg_roles where rolname='untrusted') then create role untrusted login;end if;end;$$; grant landingpage_app_role to bvdu_app;");
   await db.exec('create schema landingpage');const schema=await readFile(new URL('../postgres/01_schema.sql',import.meta.url),'utf8');await db.exec(schema);await db.exec(await readFile(new URL('../postgres/00_dba_role.sql',import.meta.url),'utf8'));await db.exec('set role bvdu_app');
   return {db,schema,store:createPostgresStore({pool:{query:(sql,args)=>db.query(sql,args),end:()=>db.close()}})};
  }catch(error){await db.close();throw error;}
 }
 const {PGlite}=await import(pathToFileURL(process.env.PGLITE_TEST_MODULE).href);const db=new PGlite();
 await db.exec('create role landingpage_app_role nologin; create role bvdu_app login inherit; grant landingpage_app_role to bvdu_app; create role untrusted login;');
 await db.exec('create schema landingpage');const schema=await readFile(new URL('../postgres/01_schema.sql',import.meta.url),'utf8');await db.exec(schema);await db.exec(await readFile(new URL('../postgres/00_dba_role.sql',import.meta.url),'utf8'));
 await db.exec('set role bvdu_app');
 return {db,schema,store:createPostgresStore({pool:{query:(sql,args)=>db.query(sql,args),end:()=>db.close()}})};
}

test('fresh schema, runtime RLS, OTP/idempotency, profile and referral checkpoints preserve semantics',sqlTest,async()=>{
 const {db,store,schema}=await fixture();
 try {
  assert(!/\b(?:mba_submissions|mba_followups|mba_request_limits)\b/i.test(schema));
  assert(!/\brename\s+(?:column|to)\b|\bdrop\s+(?:table|view)\b/i.test(schema));
  assert.equal(await store.ready(),true);
  const misplaced=await db.query("select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in ('form_submissions','form_followups','form_request_limits','landing_page_data','referral_details')");
  assert.equal(misplaced.rows[0].n,0);
  const procedures=await db.query("select p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='landingpage' and (left(p.proname,4)='mba_' or left(p.proname,12)='landingpage_')");
  assert.equal(procedures.rows.length,14);
  assert(procedures.rows.every(p=>p.proname.startsWith('landingpage_')));
  const triggerCalls=await db.query("select p.proname from pg_trigger t join pg_proc p on p.oid=t.tgfoid join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname='landingpage' and not t.tgisinternal");
  assert.equal(triggerCalls.rows.length,3);
  assert(triggerCalls.rows.every(p=>p.proname.startsWith('landingpage_')));
  const aliases=await db.query("select to_regclass('landingpage.mba_submissions') as submissions,to_regclass('landingpage.mba_followups') as followups,to_regclass('landingpage.mba_request_limits') as limits");
  assert.deepEqual(aliases.rows[0],{submissions:null,followups:null,limits:null});
  const columns=await db.query("select column_name from information_schema.columns where table_schema='landingpage' and table_name='form_submissions'");
  const names=columns.rows.map(r=>r.column_name);
  for(const name of ['submission_no','first_name','phone','age_group','stream','education','selected_universities']) assert(names.includes(name),name);
  assert(!names.some(name=>name.startsWith('fld_')));
  const input={p_session:'synthetic-session',p_campaign:'bvdu-otp',p_request:randomUUID(),p_payload:{fname:'Example',lname:'Person',phone:'9876543210',email:'example@invalid.test',university:'Bharati Vidyapeeth',program:'MBA'},p_payload_hash:'same',p_variant:'enquiry',p_otp_required:true};
  const row=await store.begin(input);assert.equal((await store.begin(input)).id,row.id);assert.equal(await store.begin({...input,p_payload_hash:'different'}),null);
  assert.equal(await store.get(row.id,'wrong-session','bvdu-otp'),undefined);
  assert.equal(await store.prepareOtp(row.id,'right'),true);assert.equal(await store.prepareOtp(row.id,'second'),false);
  assert.equal(await store.claim(row.id),false);assert.equal(await store.verify(row.id,'wrong'),false);assert.equal(await store.verify(row.id,'right'),true);
  assert.equal(await store.claim(row.id),true);assert.equal(await store.claim(row.id),false);await store.finish(row.id,'sent');
  const blocked=await store.begin({...input,p_request:randomUUID()});await store.prepareOtp(blocked.id,'correct');
  for(let i=0;i<5;i++)assert.equal(await store.verify(blocked.id,'wrong'),false);
  assert.equal(await store.verify(blocked.id,'correct'),false);
  assert.equal((await store.get(row.id,input.p_session,'bvdu-otp')).delivery,'sent');
  const context=await store.followupContext(row.id,input.p_session,'bvdu-otp');assert(context.seconds_remaining>0);
  const follow={p_id:row.id,p_session:input.p_session,p_campaign:'bvdu-otp',p_kind:'profile',p_request:randomUUID(),p_payload:{age:'25-34',stream:'Engineering',education:'Graduate'},p_hash:'profile'};
  const profile=await store.beginFollowup(follow);assert(profile);assert.equal(await store.claimFollowup(profile.id),true);await store.finishFollowup(profile.id,'sent');
  assert.equal(await store.beginFollowup({...follow,p_request:randomUUID()}),null);
  const referral=await store.beginFollowup({...follow,p_kind:'referral',p_request:randomUUID(),p_payload:{name:'Referral Person',phone:'9123456789',email:'referral@invalid.test'},p_hash:'referral'});
  assert(referral);const job=await store.claimReferral();assert.equal(job.id,referral.id);assert.equal(await store.claimReferral(),null);
  const workflow={stage:'capture_confirmed',referral_id:randomUUID(),owner_id:randomUUID(),opportunity_id:randomUUID()};
  await store.checkpointReferral(job.id,workflow);await store.finishReferral(job.id,'review','LSQ_CAPTURE_NOT_VERIFIED',15);
  const captured=await store.capturedReferral();assert.equal(captured.id,job.id);
  await assert.rejects(store.reconcileCapturedReferral({...captured,workflow:{...workflow,owner_id:randomUUID()}}),/REFERRAL_CHECKPOINT_FAILED/);
  await store.reconcileCapturedReferral(captured);assert.equal(await store.capturedReferral(),undefined);
  const status=await store.referralStatus(row.id,input.p_session,'bvdu-otp');assert.equal(status[0].status,'sent');
  await assert.rejects(store.checkpointReferral(job.id,{}),/REFERRAL_CHECKPOINT_FAILED/);
  const reporting=await db.query('select otp_status,is_lsq_passed from landingpage.landing_page_data where submission_no=(select submission_no from landingpage.form_submissions where id=$1)',[row.id]);
  assert.equal(reporting.rows.length,1);
  await assert.rejects(store.begin({...input,p_request:randomUUID(),p_campaign:'mba-otp'}),/STORAGE_UNAVAILABLE/);
  await db.exec('reset role; set role untrusted');await assert.rejects(db.query('select * from landingpage.form_submissions'),/permission denied/);
  assert.equal((await db.query('select current_user as role')).rows[0].role,'untrusted','Expected SQL errors must not replace the restricted test session');
  await assert.rejects(db.query("select landingpage.landingpage_rate_limit('test',1)"),/permission denied/);
  await db.exec('reset role');
  await assert.rejects(store.ready(),/STORAGE_SCHEMA_REQUIRED/);
  await db.exec('set role bvdu_app');
  await assert.rejects(db.query('create table landingpage.should_not_exist(id int)'),/permission denied/);
  await db.exec('reset role');
  await db.exec("update landingpage.bvdu_schema_versions set version='not-compatible'");await assert.rejects(store.ready(),/STORAGE_SCHEMA_REQUIRED/);
 }finally{await db.close();}
});

test('unchanged service uses PostgreSQL for OTP and sends CRM once after verification',sqlTest,async()=>{
 const {db,store}=await fixture();let sms=0,crm=0;
 try {
  const lsqId='11111111-1111-4111-8111-111111111111';
  const execute=createService({store,secret:'synthetic-not-a-real-secret',code:()=> '12345',check:()=>{},sms:async()=>sms++,crm:async(payload,verified)=>{assert(verified);assert.equal(payload.university,'Bharati Vidyapeeth');crm++;return {prospectId:lsqId};},log:()=>{}});
  const args={campaignId:'bvdu-otp',campaign:{otpRequired:true,origins:['https://page.example.invalid'],university:'Bharati Vidyapeeth',program:'MBA',formSchema:'bvdu'},origin:'https://page.example.invalid',token:'a'.repeat(64),ip:'synthetic',reference:randomUUID(),action:'enquiry-form-submit',body:{request_id:randomUUID(),fname:'Example',lname:'Person',phone:'9876543210',email:'example@invalid.test',terms:'yes',location:'Mumbai',page_url:'https://page.example.invalid/'}};
  const initial=await execute(args);assert.equal(sms,1);assert.equal(crm,0);
  const verify={...args,action:'otp-check',body:{submission_id:initial.submission_id,otp:'12345'}};
  assert((await execute(verify)).completed);assert((await execute(verify)).completed);assert.equal(crm,1);
  const saved=(await db.query('select payload from landingpage.form_submissions where id=$1',[initial.submission_id])).rows[0].payload;
  assert.equal(saved._lsq_prospect_id,lsqId);
  await assert.rejects(store.finish(initial.submission_id,'sent','22222222-2222-4222-8222-222222222222'),e=>e.code==='POSTGRES_CHECKPOINT_FAILED');
  assert.equal((await db.query('select payload from landingpage.form_submissions where id=$1',[initial.submission_id])).rows[0].payload._lsq_prospect_id,lsqId);
 }finally{await db.close();}
});
