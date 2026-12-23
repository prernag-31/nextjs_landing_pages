import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
test('PHP referral view maps existing/future records and status without duplicating data',{skip:!process.env.PGLITE_TEST_MODULE},async()=>{
 const {PGlite}=await import(pathToFileURL(process.env.PGLITE_TEST_MODULE).href),db=new PGlite();
 try {
  await db.exec('create role anon;create role authenticated;create role service_role bypassrls;');
  for(const file of ['schema.sql','migrations/20261202_landing_page_data.sql','migrations/20261203_followup.sql','migrations/20261203_referral_queue.sql'])await db.exec(await readFile(new URL('../supabase/'+file,import.meta.url),'utf8'));
  const id='11111111-1111-4111-8111-111111111111',req='22222222-2222-4222-8222-222222222222';
  await db.query("insert into public.mba_submissions(id,session_hash,campaign,request_id,payload,payload_hash,variant,otp_required,otp_verified,delivery) values($1,'s','bvdu-direct',$2,$3,'h','enquiry',false,false,'sent')",[id,req,{fname:'Parent',phone:'9000000000',utm_source:'Example',fbclid:'synthetic-click'}]);
  const data={name:'Referral Example',fname:'Referral',lname:'Example',phone:'9111111111',email:'ref@example.invalid',terms:'yes',ref_relation:'Friend',referred_by:'9000000000',program:'MBA',university:'Example University',page_url:'https://example.invalid/thankyou'};
  await db.query("insert into public.mba_followups(submission_id,kind,request_id,payload,payload_hash) values($1,'referral',$2,$3,'r'),($1,'profile',$2,'{}','p')",[id,req,data]);
  const sql=await readFile(new URL('../supabase/migrations/20261204_referral_details.sql',import.meta.url),'utf8');await db.exec(sql);await db.exec(sql);
  const row=async()=>(await db.query('select * from public.referral_details')).rows[0];
  assert.equal((await db.query('select * from public.referral_details')).rows.length,1);
  for(const [k,v] of Object.entries({fld_fname:data.name,fld_mobile:data.phone,fld_email:data.email,fld_terms:'Yes',referred_by:data.referred_by,Program_interested:'MBA',utm_source:'Example',fbclid:'synthetic-click',is_lsq_passed:false,retry_count:0}))assert.equal((await row())[k],v);
  await db.query("update public.mba_followups set delivery='sent',attempts=1 where kind='referral'");assert.equal((await row()).is_lsq_passed,true);
  assert.deepEqual((await db.query("select payload from public.mba_followups where kind='referral'")).rows[0].payload,data);
  for(const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(db.query('select * from public.referral_details'),/permission denied/);await db.exec('reset role');}
 }finally{await db.close();}
});
