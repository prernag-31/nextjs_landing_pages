import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createForwarder} from '../frontend-adapter/shared-forwarder.mjs';
const data={fname:'Aarav',lname:'Sharma',email:'aarav@example.invalid',phone:'9876543210',csrf_token:'synthetic-csrf'};
function fixture(otpRequired=false) {
 const session={csrf:data.csrf_token},calls=[],logs=[];
 let completed=!otpRequired;
 const handler=createForwarder({getSession:()=>session,sameToken:(a,b)=>a===b,rateLimit:()=>true,getServiceToken:()=> 'synthetic-test-service-token-not-a-real-key',settings:{apiBaseUrl:'http://127.0.0.1:4100',campaignId:otpRequired?'mba-otp':'mba-direct',otpRequired},logger:s=>logs.push(s),fetcher:async(url,options)=>{
  calls.push({url:String(url),options});
  return {status:200,json:async()=>({status:true,message:'Success',submission_id:'11111111-1111-4111-8111-111111111111',completed})};
 }});
 const request={method:'POST',headers:{origin:'https://page.example.invalid',host:'page.example.invalid','x-requested-with':'XMLHttpRequest'},query:{action:'enquiry-form-submit'},body:data};
 const response=()=>({headers:{},setHeader(k,v){this.headers[k]=v;},status(code){this.code=code;return this;},json(body){this.body=body;return this;}});
 return {handler,request,response,session,calls,logs,complete:()=>{completed=true;}};
}
test('frontend forwards only to configured API without CSRF token or static keys, stable request IDs on retries',async()=>{
 const f=fixture();let res=f.response();await f.handler(f.request,res);assert.equal(res.code,200);assert.equal(f.session.submitted,true);assert.equal(f.session.verified,false);
 assert.equal(JSON.parse(f.calls[0].options.body).csrf_token,undefined);
 assert.match(f.calls[0].options.headers.Authorization,/^Bearer [a-f0-9]{64}$/);
 assert.equal(f.calls[0].options.headers['X-MBA-Service-Token'],'synthetic-test-service-token-not-a-real-key');
 assert.doesNotMatch(JSON.stringify(res.body),/synthetic-test-service-token/);
 assert.doesNotMatch(JSON.stringify(res.body),/submission_id|backendToken/);
 const id=JSON.parse(f.calls[0].options.body).request_id;await f.handler(f.request,f.response());assert.equal(JSON.parse(f.calls[1].options.body).request_id,id);
});
test('OTP frontend waits for backend completion and forwards bound submission ID',async()=>{
 const f=fixture(true);await f.handler(f.request,f.response());assert.equal(f.session.verified,undefined);f.complete();
 await f.handler({...f.request,query:{action:'otp-check'},body:{csrf_token:data.csrf_token,otp:'12345'}},f.response());
 assert.equal(f.session.verified,true);assert.equal(JSON.parse(f.calls[1].options.body).submission_id,'11111111-1111-4111-8111-111111111111');
});
test('frontend rejects CSRF and foreign origin without calling backend',async()=>{
 const f=fixture();for(const request of [{...f.request,body:{...data,csrf_token:'wrong'}},{...f.request,headers:{...f.request.headers,origin:'https://foreign.invalid'}}]){
  const res=f.response();await f.handler(request,res);assert.equal(res.code,403);
 }assert.equal(f.calls.length,0);
});
test('a new OTP enquiry cannot inherit a previous completed success state',async()=>{
 const f=fixture(true);Object.assign(f.session,{submitted:true,verified:true,payloadHash:'previous-enquiry',backendSubmission:'previous-submission'});
 await f.handler(f.request,f.response());
 assert.equal(f.session.submitted,undefined);assert.equal(f.session.verified,undefined);
});

test('follow-up preserves parent submission/session and stable retry IDs',async()=>{
 const f=fixture();await f.handler(f.request,f.response());
 const parent=f.session.backendSubmission,lead=f.session.lead;
 const request={...f.request,query:{action:'lead-profile-submit'},body:{csrf_token:data.csrf_token,age:'25-34',academic_stream:'Commerce',fld_education:'Graduate'}};
 await f.handler(request,f.response());await f.handler(request,f.response());
 const first=JSON.parse(f.calls[1].options.body),second=JSON.parse(f.calls[2].options.body);
 assert.equal(first.submission_id,parent);assert.equal(first.request_id,second.request_id);assert.equal(f.session.lead,lead);assert.equal(f.session.backendSubmission,parent);
 const fresh=fixture(),response=fresh.response();await fresh.handler({...request,body:{...request.body,csrf_token:data.csrf_token}},response);assert.equal(response.code,403);assert.equal(fresh.calls.length,0);
});
test('same enquiry reference survives restoring the pre-submission workflow cookie',async()=>{
 const f=fixture();await f.handler(f.request,f.response());const first=f.session.requestId;
 delete f.session.payloadHash;delete f.session.requestId;delete f.session.backendSubmission;
 await f.handler(f.request,f.response());assert.equal(f.session.requestId,first);
});

test('profile confirmation forwards safe delivery state without exposing provider details',async()=>{
  for(const state of ['confirmed','saved','processing','unexpected-private-status']){
    const session={csrf:data.csrf_token,backendToken:'a'.repeat(64),backendSubmission:'11111111-1111-4111-8111-111111111111',submitted:true};
    const handler=createForwarder({getSession:()=>session,sameToken:(a,b)=>a===b,rateLimit:()=>true,
      getServiceToken:()=> 'synthetic-test-service-token-not-a-real-key',
      settings:{apiBaseUrl:'http://127.0.0.1:4100',campaignId:'bvdu-otp',otpRequired:true},
      fetcher:async()=>({status:200,json:async()=>({status:true,message:'Your details are saved.',profile_saved:true,profile_delivery:state,last_error:'private-provider-error'})}),
    });
    const req={method:'POST',headers:{origin:'https://page.example.invalid',host:'page.example.invalid','x-requested-with':'XMLHttpRequest'},query:{action:'lead-profile-submit'},body:{csrf_token:data.csrf_token,age:'25-34'}};
    const res={setHeader(){},status(code){this.code=code;return this;},json(body){this.body=body;}};
    await handler(req,res);assert.equal(res.code,200);
    assert.equal(res.body.profile_delivery,state==='unexpected-private-status'?'saved':state);
    assert.equal(res.body.profile_saved,true);assert.doesNotMatch(JSON.stringify(res.body),/private-provider-error|unexpected-private-status/);
  }
});
