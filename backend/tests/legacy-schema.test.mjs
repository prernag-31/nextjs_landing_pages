import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
test('legacy columns/view preserve data and permissions, backfills once, and synchronizes trusted statuses',{skip:!process.env.PGLITE_TEST_MODULE},async()=>{
 const {PGlite}=await import(pathToFileURL(process.env.PGLITE_TEST_MODULE).href),db=new PGlite();
 try{
  await db.exec('create role anon;create role authenticated;create role service_role bypassrls;');
  await db.exec(await readFile(new URL('../supabase/schema.sql',import.meta.url),'utf8'));
  const payload={fname:'Aarav',lname:'Sharma',email:'synthetic@example.invalid',phone:'9876543210',terms:'yes',education_level:'Graduation',utm_campaign:'c'.repeat(1000),otp_verify:'Yes',is_lsq_passed:'Yes'};
  const original=(await db.query("insert into public.mba_submissions(session_hash,campaign,request_id,payload,payload_hash,variant,otp_required) values('session','mba-direct','11111111-1111-4111-8111-111111111111',$1,'hash','enquiry',false) returning *",[payload])).rows[0];
  const migration=await readFile(new URL('../supabase/migrations/20261202_landing_page_data.sql',import.meta.url),'utf8');
  await db.exec(migration);await db.exec(migration);
  let rows=(await db.query('select * from public.landing_page_data')).rows;
  assert.equal(rows.length,1);const legacyId=rows[0].fld_id;
  assert.equal(rows[0].fld_fname,'Aarav');assert.equal(rows[0].fld_name,'Aarav Sharma');assert.equal(rows[0].fld_mobile,payload.phone);assert.equal(rows[0].fld_terms,'1');
  assert.equal(rows[0].otp_verify,'No');assert.equal(rows[0].is_lsq_passed,'No');assert.equal(rows[0].job_title,null);assert.equal(rows[0].utm_campaign.length,765);
  const current=(await db.query('select * from public.mba_submissions')).rows[0];assert.equal(current.id,original.id);assert.deepEqual(current.payload,payload);assert.deepEqual(current.created_at,original.created_at);
  await db.exec('set role service_role');
  await db.query("update public.mba_submissions set otp_verified=true,delivery='sent' where id=$1",[original.id]);
  rows=(await db.query('select * from public.landing_page_data')).rows;assert.equal(rows[0].fld_id,legacyId);assert.equal(rows[0].otp_verify,'Yes');assert.equal(rows[0].is_lsq_passed,'Yes');
  await db.query("insert into public.mba_submissions(session_hash,campaign,request_id,payload,payload_hash,variant,otp_required) values('session','mba-otp','22222222-2222-4222-8222-222222222222',$1,'hash2','enquiry',true)",[payload]);
  rows=(await db.query('select fld_id from public.landing_page_data order by fld_id')).rows;assert.equal(rows.length,2);assert.ok(rows[1].fld_id>legacyId);
  await db.exec('reset role');
  const cols=(await db.query("select column_name from information_schema.columns where table_schema='public' and table_name='landing_page_data'")).rows;assert.equal(cols.length,42);
  const baseCols=(await db.query("select column_name from information_schema.columns where table_schema='public' and table_name='mba_submissions'")).rows.map(r=>r.column_name);for(const col of cols)assert.ok(baseCols.includes(col.column_name));
  for(const role of ['anon','authenticated']){await db.exec(`set role ${role}`);await assert.rejects(db.query('select * from public.landing_page_data'),/permission denied/);await db.exec('reset role');}
 }finally{await db.close();}
});
