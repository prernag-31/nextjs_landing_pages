import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createService} from '../src/service.mjs';
const lead={fname:'Aarav',lname:'Sharma',email:'aarav@example.invalid',phone:'9876543210',education_level:'Graduation',terms:'yes',page_url:'https://page.example.invalid/'};
function fixture(required=false) {
  const rows=new Map(),calls=[];let failCrm=false;
  const store={
    limit:async()=>true,
    begin:async p=>{let row=[...rows.values()].find(r=>r.request===p.p_request && r.session_hash===p.p_session && r.campaign===p.p_campaign);
      if(row)return row.hash===p.p_payload_hash?{...row}:null;
      row={id:randomUUID(),request:p.p_request,session_hash:p.p_session,campaign:p.p_campaign,hash:p.p_payload_hash,payload:p.p_payload,variant:p.p_variant,otp_required:p.p_otp_required,otp_verified:false,otp_sends:0,delivery:'pending'};rows.set(row.id,row);return {...row};},
    get:async(id,s,c)=>{const r=rows.get(id);return r?.session_hash===s && r.campaign===c?{...r}:null;},
    prepareOtp:async(id,hash)=>{const r=rows.get(id);if(r.otp_sends)return false;r.otp_hash=hash;r.otp_sends++;return true;},
    verify:async(id,hash)=>{const r=rows.get(id);if(r.otp_hash!==hash)return false;r.otp_verified=true;return true;},
    claim:async id=>{const r=rows.get(id);if(r.delivery!=='pending')return false;r.delivery='sending';return true;},
    finish:async(id,state,prospectId)=>{rows.get(id).delivery=state;if(prospectId)rows.get(id).payload._lsq_prospect_id=prospectId;},
  };
  const service=createService({store,secret:'synthetic-test-secret-not-a-real-key',check:s=>calls.push(['config',s]),code:()=> '12345',sms:async(...a)=>calls.push(['sms',...a]),crm:async(...a)=>{calls.push(['crm',...a]);if(failCrm)throw Error('SYNTHETIC_PROVIDER_FAILURE');return {prospectId:'11111111-1111-4111-8111-111111111111'};},log:()=>{}});
  const args={campaignId:required?'mba-otp':'mba-direct',campaign:{otpRequired:required,origins:['https://page.example.invalid'],university:'Server University',program:'Server Programme'},origin:'https://page.example.invalid',action:'enquiry-form-submit',token:'a'.repeat(64),ip:'synthetic-ip',reference:randomUUID(),body:{...lead,request_id:randomUUID()}};
  return {service,store,args,rows,calls,fail:()=>{failCrm=true;}};
}
test('direct page saves and sends once with unverified phone and server campaign mappings',async()=>{
 const f=fixture();const a=await f.service(f.args),b=await f.service(f.args);
 assert.ok(a.completed && b.completed);const crm=f.calls.filter(x=>x[0]==='crm');assert.equal(crm.length,1);assert.equal(crm[0][2],false);assert.equal(crm[0][1].university,'Server University');assert.equal(f.calls.filter(x=>x[0]==='sms').length,0);
});

test('server visitor metadata overrides browser claims, stays out of LSQ mappings and remains stable on retries',async()=>{
 const f=fixture();
 Object.assign(f.args.body,{ip:'1.1.1.1',device:'forged',os:'forged',unexpected:'discard'});
 f.args.visitor={ip:'8.8.8.8',device:'mobile',os:'Android'};
 await f.service(f.args);
 const saved=[...f.rows.values()][0];assert.equal(saved.payload.ip,'8.8.8.8');assert.equal(saved.payload.device,'mobile');assert.equal(saved.payload.os,'Android');assert.equal(saved.payload.unexpected,undefined);
 await f.service({...f.args,visitor:{ip:'9.9.9.9',device:'desktop',os:'Windows'}});
 assert.equal(f.rows.size,1);assert.equal([...f.rows.values()][0].payload.ip,'8.8.8.8');assert.equal(f.calls.filter(x=>x[0]==='crm').length,1);
});

test('missing trusted visitor metadata remains null, never taken from body or backend peer address',async()=>{
 const f=fixture();Object.assign(f.args.body,{ip:'1.1.1.1',device:'fake',os:'fake'});await f.service(f.args);
 const p=[...f.rows.values()][0].payload;assert.equal(p.ip,null);assert.equal(p.device,null);assert.equal(p.os,null);
});

test('unverified reporting addresses cannot rotate the security rate-limit identity',async()=>{
 const f=fixture(),limits=[];f.store.limit=async(key,max)=>{limits.push([key,max]);return true;};
 const run=(ip,trusted=false)=>f.service({...f.args,visitor:{ip,device:'mobile',os:'Android',visitor_ip_source:trusted?'trusted_proxy':'unverified_forwarded',visitor_ip_trusted:trusted}});
 await run('8.8.8.8');await run('1.1.1.1');assert.equal(limits[0][0],limits[2][0]);
 const saved=[...f.rows.values()][0].payload;assert.equal(saved.ip,'8.8.8.8');assert.equal(saved.visitor_ip_trusted,false);assert.equal(saved.visitor_ip_source,'unverified_forwarded');
 await run('9.9.9.9',true);assert.notEqual(limits[0][0],limits[4][0]);
 assert.equal(f.rows.size,1);assert.equal(f.calls.filter(x=>x[0]==='crm').length,1);
});

test('BVDU full-name collection does not inherit Amrita initial education requirements',async()=>{
 const f=fixture();f.args.campaign.formSchema='bvdu';f.args.body.fname='Aarav Sharma';delete f.args.body.lname;delete f.args.body.education_level;
 await f.service(f.args);const lead=f.calls.find(c=>c[0]==='crm')[1];assert.equal(lead.fname,'Aarav Sharma');assert.equal(lead.lname,'');assert.equal(lead.university,'Server University');assert.equal(f.calls.filter(c=>c[0]==='sms').length,0);
});
test('comparison page saves approved multi-university choices and delivers without SMS',async()=>{
 const f=fixture();f.args.campaign.formSchema='comparison';f.args.body.full_name='Example Learner';f.args.body.selected_universities='["Amity University","Bharati Vidyapeeth"]';
 await f.service(f.args);const lead=f.calls.find(c=>c[0]==='crm')[1];assert.equal(lead.university,'Symbiosis School For Online And Digital Learning');assert.equal(lead.program,'Online MBA Degree Programme');assert.equal(lead.fld_message,'Compare your University is : Amity University, Bharati Vidyapeeth');assert.equal(f.calls.filter(c=>c[0]==='sms').length,0);
});
test('OTP campaign cannot bypass verification using client flags',async()=>{
 const f=fixture(true);f.args.body.verified=true;f.args.body.otpRequired=false;
 const initial=await f.service(f.args);assert.equal(initial.completed,undefined);assert.equal(f.calls.filter(x=>x[0]==='crm').length,0);
 const wrong={...f.args,action:'otp-check',body:{submission_id:initial.submission_id,otp:'54321'}};
 await assert.rejects(f.service(wrong),/OTP expired or invalid/);
 const good={...wrong,body:{...wrong.body,otp:'12345'}};
 const done=await f.service(good);assert.equal(done.completed,true);assert.equal(f.calls.find(x=>x[0]==='crm')[2],true);
 await f.service(good);assert.equal(f.calls.filter(x=>x[0]==='crm').length,1);
});
test('cross-session and cross-campaign OTP access denied',async()=>{
 const f=fixture(true),first=await f.service(f.args);
 await assert.rejects(f.service({...f.args,token:'b'.repeat(64),action:'otp-check',body:{submission_id:first.submission_id,otp:'12345'}}),/expired/);
 const direct=fixture();await assert.rejects(direct.service({...direct.args,action:'otp-check',body:{submission_id:first.submission_id,otp:'12345'}}),/not enabled/);
});
test('invalid input, origin, token and distributed rate limits fail before provider work',async()=>{
 const f=fixture();await assert.rejects(f.service({...f.args,origin:'https://other.invalid'}),/Forbidden/);
 await assert.rejects(f.service({...f.args,token:'bad'}),/session/);
 await assert.rejects(f.service({...f.args,body:{...f.args.body,terms:'no'}}),/Terms/);
 await assert.rejects(f.service({...f.args,body:{...f.args.body,page_url:'https://other.invalid/'}}),/address/);
 f.store.limit=async()=>false;await assert.rejects(f.service(f.args),/Too many/);assert.equal(f.calls.length,0);
});
test('uncertain provider failure is stored for review and not automatically duplicated',async()=>{
 const f=fixture();f.fail();await assert.rejects(f.service(f.args),/SYNTHETIC/);
 assert.equal([...f.rows.values()][0].delivery,'review');await assert.rejects(f.service(f.args),/needs review/);assert.equal(f.calls.filter(x=>x[0]==='crm').length,1);
});
test('changed details cannot reuse the same request reference',async()=>{
 const f=fixture();await f.service(f.args);await assert.rejects(f.service({...f.args,body:{...f.args.body,email:'other@example.invalid'}}),/different details/);
});
test('concurrent direct retries claim delivery only once',async()=>{
 const f=fixture();await Promise.allSettled([f.service(f.args),f.service(f.args)]);assert.equal(f.calls.filter(x=>x[0]==='crm').length,1);
});

test('captured LSQ ID is retained privately and cannot be forged by the browser',async()=>{
 const f=fixture();f.args.body._lsq_prospect_id='22222222-2222-4222-8222-222222222222';
 const result=await f.service(f.args);
 assert.equal([...f.rows.values()][0].payload._lsq_prospect_id,'11111111-1111-4111-8111-111111111111');
 assert.doesNotMatch(JSON.stringify(result),/_lsq_prospect_id|11111111-1111-4111-8111-111111111111/);
 await f.service(f.args);assert.equal(f.calls.filter(x=>x[0]==='crm').length,1);
});

test('postgraduates still pass OTP and LSQ; no eligibility rejection is introduced',async()=>{
 const f=fixture(true);f.args.campaign.formSchema='bvdu';f.args.body.name='Example Learner';
 f.args.body.fld_education='Post Graduation Pass';
 const first=await f.service(f.args);
 const result=await f.service({...f.args,action:'otp-check',body:{submission_id:first.submission_id,otp:'12345'}});
 assert.equal(result.completed,true);assert.equal(f.calls.filter(x=>x[0]==='crm').length,1);
 assert.equal(f.calls.find(x=>x[0]==='crm')[1].fld_education,'Post Graduation Pass');
});
