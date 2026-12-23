import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
test('durable followups enforce parent, expiry, unique profile, retry identity and permissions',{skip:!process.env.PGLITE_TEST_MODULE},async()=>{
 const {PGlite}=await import(pathToFileURL(process.env.PGLITE_TEST_MODULE).href),db=new PGlite();
 try {
  await db.exec('create role anon;create role authenticated;create role service_role bypassrls;');
  await db.exec(await readFile(new URL('../supabase/schema.sql',import.meta.url),'utf8'));
  const migration=await readFile(new URL('../supabase/migrations/20261203_followup.sql',import.meta.url),'utf8');await db.exec(migration);await db.exec(migration);
  const queue=await readFile(new URL('../supabase/migrations/20261203_referral_queue.sql',import.meta.url),'utf8');await db.exec(queue);await db.exec(queue);
  const id='11111111-1111-4111-8111-111111111111',request='22222222-2222-4222-8222-222222222222';
  await db.query("insert into public.mba_submissions(id,session_hash,campaign,request_id,payload,payload_hash,variant,otp_required,otp_verified,delivery) values($1,'s','mba-otp',$2,'{}','h','enquiry',true,false,'pending')",[id,request]);
  const context=async(session='s')=>(await db.query('select public.mba_followup_context($1,$2,$3) as data',[id,session,'mba-otp'])).rows[0].data;
  assert.equal(await context(),null);
  await db.query("update public.mba_submissions set otp_verified=true,delivery='sent' where id=$1",[id]);
  assert.equal(await context('foreign'),null);assert.ok((await context()).seconds_remaining>0);
  const begin=async(kind='profile',hash='hash',req=request)=>(await db.query('select public.mba_begin_followup($1,$2,$3,$4,$5,$6,$7) as data',[id,'s','mba-otp',kind,req,{age:'25-34'},hash])).rows[0].data;
  const event=await begin();assert.equal((await begin()).id,event.id);assert.equal(await begin('profile','changed'),null);
  assert.equal(await begin('profile','hash','33333333-3333-4333-8333-333333333333'),null);
  const claim=async()=>(await db.query('select public.mba_claim_followup($1) as ok',[event.id])).rows[0].ok;
  assert.equal(await claim(),true);assert.equal(await claim(),false);
  await db.query("update public.mba_followups set delivery='review' where id=$1",[event.id]);assert.equal(await claim(),false);
  await db.query("update public.mba_submissions set followup_started_at=now()-interval '2 minutes' where id=$1",[id]);assert.equal((await context()).seconds_remaining,0);
  assert.ok(await begin('referral')); // Profile deadline never blocks consented referrals.
  const job=(await db.query('select public.mba_claim_referral() as data')).rows[0].data;
  assert.equal(job.attempts,1);assert.equal(job.parent.id,id);
  assert.equal((await db.query('select public.mba_claim_referral() as data')).rows[0].data,null);
  for(const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(db.query('select * from public.mba_followups'),/permission denied/);await assert.rejects(context(),/permission denied/);await db.exec('reset role');}
 } finally {await db.close();}
});
