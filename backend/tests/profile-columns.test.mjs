import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
test('dedicated profile columns backfill and synchronize without changing payload, messages or permissions',{skip:!process.env.PGLITE_TEST_MODULE},async()=>{
 const {PGlite}=await import(pathToFileURL(process.env.PGLITE_TEST_MODULE).href),db=new PGlite();
 try {
  await db.exec('create role anon;create role authenticated;create role service_role bypassrls;');
  for(const path of ['schema.sql','migrations/20261202_landing_page_data.sql','migrations/20261203_followup.sql'])await db.exec(await readFile(new URL('../supabase/'+path,import.meta.url),'utf8'));
  const id='11111111-1111-4111-8111-111111111111',request='22222222-2222-4222-8222-222222222222';
  await db.query("insert into public.mba_submissions(id,session_hash,campaign,request_id,payload,payload_hash,variant,otp_required,otp_verified,delivery) values($1,'s','bvdu-direct',$2,'{\"fname\":\"Example\",\"phone\":\"9876543210\",\"education_level\":\"Graduate\",\"message\":\"Keep original message\"}','h','enquiry',false,false,'sent')",[id,request]);
  const profile={age:'21-24',academic_stream:'Medical',fld_education:'Postgraduate'};
  await db.query("insert into public.mba_followups(submission_id,kind,request_id,payload,payload_hash) values($1,'profile',$2,$3,'p')",[id,request,profile]);
  const migration=await readFile(new URL('../supabase/migrations/20261204_profile_columns.sql',import.meta.url),'utf8');await db.exec(migration);await db.exec(migration);
  const row=async()=>(await db.query('select fld_age,fld_academic_stream,fld_education,fld_message,payload from public.mba_submissions where id=$1',[id])).rows[0];
  assert.deepEqual((await row()).payload,{fname:'Example',phone:'9876543210',education_level:'Graduate',message:'Keep original message'});
  assert.equal((await row()).fld_age,'21-24');assert.equal((await row()).fld_education,'Postgraduate');assert.equal((await row()).fld_message,'Keep original message');
  await db.query("update public.mba_submissions set payload=payload||'{\"utm_source\":\"Website\"}' where id=$1",[id]);assert.equal((await row()).fld_education,'Postgraduate');
  await db.query("update public.mba_followups set payload=payload||'{\"age\":\"25-34\"}' where submission_id=$1",[id]);assert.equal((await row()).fld_age,'25-34');
  const report=(await db.query('select fld_age,fld_academic_stream,fld_education from public.landing_page_data')).rows[0];assert.deepEqual(report,{fld_age:'25-34',fld_academic_stream:'Medical',fld_education:'Postgraduate'});
  for(const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(db.query('select * from public.landing_page_data'),/permission denied/);await assert.rejects(db.query('select fld_age from public.mba_followups'),/permission denied/);await db.exec('reset role');}
 }finally{await db.close();}
});
