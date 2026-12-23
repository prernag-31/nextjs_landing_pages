import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
// Optional local SQL verification reuses an installed PostgreSQL-compatible test engine.
// Production has zero npm dependencies; no CMS database or Supabase project is accessed.
test('SQL permissions, OTP locking, expiration, idempotency and delivery claims', {skip:!process.env.PGLITE_TEST_MODULE},async()=>{
 const {PGlite}=await import(pathToFileURL(process.env.PGLITE_TEST_MODULE).href);
 const db=new PGlite();
 try {
  await db.exec('create role anon; create role authenticated; create role service_role bypassrls;');
  await db.exec(await readFile(new URL('../supabase/schema.sql',import.meta.url),'utf8'));
  for(const role of ['anon','authenticated']){
   await db.exec(`set role ${role}`);
   await assert.rejects(db.query('select * from public.mba_submissions'),/permission denied/);
   await assert.rejects(db.query("select public.mba_rate_limit('test',30)"),/permission denied/);
   await db.exec('reset role');
  }
  await db.exec('set role service_role');
  const call=async(sql,args=[]) => (await db.query(sql,args)).rows[0].result;
  const begin=async(req,required=true,hash='hash')=>call('select public.mba_begin_submission($1,$2,$3,$4,$5,$6,$7) as result',['session','campaign',req,{phone:'synthetic'},hash,'enquiry',required]);
  const req='11111111-1111-4111-8111-111111111111';
  const row=await begin(req);assert.equal((await begin(req)).id,row.id);assert.equal(await begin(req,true,'changed'),null);
  assert.equal(await call('select public.mba_prepare_otp($1,$2) as result',[row.id,'correct']),true);
  assert.equal(await call('select public.mba_prepare_otp($1,$2) as result',[row.id,'second']),false);
  assert.equal(await call('select public.mba_claim_delivery($1) as result',[row.id]),false);
  for(let i=0;i<5;i++)assert.equal(await call('select public.mba_verify_otp($1,$2) as result',[row.id,'wrong']),false);
  assert.equal(await call('select public.mba_verify_otp($1,$2) as result',[row.id,'correct']),false);
  const second=await begin('22222222-2222-4222-8222-222222222222');
  await call('select public.mba_prepare_otp($1,$2) as result',[second.id,'correct']);
  assert.equal(await call('select public.mba_verify_otp($1,$2) as result',[second.id,'correct']),true);
  assert.equal(await call('select public.mba_claim_delivery($1) as result',[second.id]),true);
  assert.equal(await call('select public.mba_claim_delivery($1) as result',[second.id]),false);
  const third=await begin('33333333-3333-4333-8333-333333333333');
  await call('select public.mba_prepare_otp($1,$2) as result',[third.id,'correct']);
  await db.query("update public.mba_submissions set otp_expires=now()-interval '1 minute' where id=$1",[third.id]);
  assert.equal(await call('select public.mba_verify_otp($1,$2) as result',[third.id,'correct']),false);
  assert.equal(await call("select public.mba_rate_limit('rate',1) as result"),true);
  assert.equal(await call("select public.mba_rate_limit('rate',1) as result"),false);
 }finally{await db.close();}
});
