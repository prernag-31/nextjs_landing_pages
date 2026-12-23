import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {lsqPayload} from '../src/providers/lead-mapping.mjs';

test('reporting renames preserve data, counts, profiles, OTP, referrals, permissions and LSQ payloads', {skip:!process.env.PGLITE_TEST_MODULE},async()=>{
 const {PGlite}=await import(pathToFileURL(process.env.PGLITE_TEST_MODULE).href),db=new PGlite();
 const run=async path=>db.exec(await readFile(new URL('../supabase/'+path,import.meta.url),'utf8'));
 try{
  await db.exec('create role anon;create role authenticated;create role service_role bypassrls;');
  for(const path of ['schema.sql','migrations/20261202_landing_page_data.sql','migrations/20261203_followup.sql','migrations/20261203_referral_queue.sql','migrations/20261204_profile_columns.sql','migrations/20261204_referral_details.sql'])await run(path);
  const payload={fname:'Example',lname:'Person',phone:'9876543210',email:'example@invalid.test',fld_message:'Keep message',selected_universities:'["Amrita","BVDU"]',fld_experiance:'3',terms:'yes'};
  Object.assign(payload,{ip:'8.8.8.8',device:'mobile',os:'Android'});
  const originalLsq=lsqPayload(payload,true);
  const id='11111111-1111-4111-8111-111111111111',req='22222222-2222-4222-8222-222222222222';
  await db.query("insert into public.mba_submissions(id,session_hash,campaign,request_id,payload,payload_hash,variant,otp_required,delivery) values($1,'session','bvdu-otp',$2,$3,'hash','enquiry',true,'sent')",[id,req,payload]);
  const profile={age:'25-34',academic_stream:'Science',fld_education:'Graduate'};
  await db.query("insert into public.mba_followups(submission_id,kind,request_id,payload,payload_hash) values($1,'profile',$2,$3,'profile')",[id,req,profile]);
  await db.query("insert into public.mba_followups(submission_id,kind,request_id,payload,payload_hash) values($1,'referral',$2,$3,'referral')",[id,req,{name:'Referral Example',phone:'9876543211',ref_relation:'Family',program:'MBA'}]);
  const before=(await db.query('select * from public.mba_submissions')).rows[0];
  const counts=async()=>Object.fromEntries((await db.query("select table_name,count(*)::int as n from information_schema.columns where table_schema='public' group by table_name")).rows.map(r=>[r.table_name,r.n]));
  const sizes=await counts();
  await run('migrations/20261216_reporting_columns.sql');await run('migrations/20261216_reporting_columns.sql');
  const after=(await db.query('select * from public.mba_submissions')).rows[0],next=await counts();
  assert.equal(next.mba_submissions,sizes.mba_submissions+1);assert.equal(next.landing_page_data,sizes.landing_page_data+1);
  for(const name of ['mba_followups','mba_request_limits','referral_details'])assert.equal(next[name],sizes[name]);
  assert.equal(after.id,before.id);assert.equal(after.submission_no,before.fld_id);assert.deepEqual(after.payload,before.payload);assert.equal(after.created_at.getTime(),before.created_at.getTime());assert.equal(after.delivery,before.delivery);
  assert.equal(after.first_name,'Example');assert.equal(after.experience,'3');assert.equal(after.message,'Keep message');assert.equal(after.education,'Graduate');assert.deepEqual(after.selected_universities,['Amrita','BVDU']);
  assert.equal(after.ip,'8.8.8.8');assert.equal(after.device,'mobile');assert.equal(after.os,'Android');
  assert.deepEqual(lsqPayload(after.payload,true),originalLsq);
  assert.equal((await db.query('select * from public.referral_details')).rows[0].ref_relation,'Family');
  assert.deepEqual((await db.query('select * from public.mba_followups where kind=\'profile\'')).rows[0].payload,profile);
  await db.query("update public.mba_followups set payload=payload||'{\"age\":\"35+\"}' where kind='profile'");
  await db.query("update public.mba_submissions set payload=payload||'{\"utm_source\":\"Website\"}',otp_verified=true where id=$1",[id]);
  const report=(await db.query('select * from public.landing_page_data')).rows[0];assert.equal(report.age_group,'35+');assert.equal(report.education,'Graduate');assert.equal(report.otp_status,'Yes');assert.equal(report.message,'Keep message');
  for(const data of [{},{selected_universities:'not JSON'},{selected_universities:'[1]'},{selected_universities:null}])assert.equal((await db.query('select public.mba_selected_universities($1) as selected',[data])).rows[0].selected,null);
  assert.deepEqual((await db.query('select public.mba_selected_universities($1) as selected',[{selected_universities:['BVDU']}])).rows[0].selected,['BVDU']);
  for(const role of ['anon','authenticated']){await db.exec('set role '+role);for(const view of ['landing_page_data','referral_details'])await assert.rejects(db.query('select * from public.'+view),/permission denied/);await db.exec('reset role');}
  await db.exec('set role service_role');assert.equal((await db.query('select count(*)::int as n from public.landing_page_data')).rows[0].n,1);
  await db.exec('reset role');
  await run('migrations/20261216_table_names.sql');await run('migrations/20261216_table_names.sql');
  const relations=(await db.query("select c.relname,c.relkind,c.relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in ('form_submissions','form_followups','form_request_limits','mba_submissions','mba_followups','mba_request_limits')")).rows;
  assert.equal(relations.filter(r=>r.relkind==='r').length,3);assert.equal(relations.filter(r=>r.relkind==='v').length,3);
  for(const r of relations.filter(r=>r.relkind==='r'))assert.equal(r.relrowsecurity,true);
  assert.deepEqual((await db.query('select payload from public.form_submissions where id=$1',[id])).rows[0].payload,(await db.query('select payload from public.mba_submissions where id=$1',[id])).rows[0].payload);
  await db.exec('set role service_role');
  // Existing REST adapter reads/updates the compatibility views; RPC writes use the renamed tables.
  await db.query("update public.mba_submissions set delivery='sent' where id=$1",[id]);
  assert.equal((await db.query("select public.mba_rate_limit('synthetic-limit',2) as ok")).rows[0].ok,true);
  const newRequest='33333333-3333-4333-8333-333333333333';
  const args=['new-session','bvdu-otp',newRequest,{name:'Synthetic Only',phone:'9876543212'},'new-hash','enquiry',true];
  const begun=(await db.query('select public.mba_begin_submission($1,$2,$3,$4,$5,$6,$7) as row',args)).rows[0].row;
  assert.equal((await db.query('select public.mba_begin_submission($1,$2,$3,$4,$5,$6,$7) as row',args)).rows[0].row.id,begun.id);
  assert.equal((await db.query('select public.mba_prepare_otp($1,$2) as ok',[begun.id,'synthetic-hash'])).rows[0].ok,true);
  assert.equal((await db.query('select public.mba_verify_otp($1,$2) as ok',[begun.id,'synthetic-hash'])).rows[0].ok,true);
  assert.equal((await db.query('select public.mba_claim_delivery($1) as ok',[begun.id])).rows[0].ok,true);
  assert.equal((await db.query('select public.mba_claim_delivery($1) as ok',[begun.id])).rows[0].ok,false);
  await db.query("update public.mba_followups set payload=payload||'{\"age\":\"21-24\"}' where kind='profile'");
  assert.equal((await db.query('select age_group from public.landing_page_data where submission_no=$1',[after.submission_no])).rows[0].age_group,'21-24');
  const claimed=(await db.query('select public.mba_claim_referral() as row')).rows[0].row;
  assert.equal(claimed.kind,'referral');assert.equal(claimed.parent.id,id);
  assert.equal((await db.query('select ref_relation from public.referral_details')).rows[0].ref_relation,'Family');
  await db.exec('reset role');
  for(const role of ['anon','authenticated']){await db.exec('set role '+role);for(const name of relations.map(r=>r.relname))await assert.rejects(db.query('select * from public.'+name),/permission denied/);await db.exec('reset role');}
 }finally{await db.close();}
});
