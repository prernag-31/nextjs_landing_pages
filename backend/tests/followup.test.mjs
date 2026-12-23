import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {lsqUrl} from '../src/providers/lsq-url.mjs';
import {createService} from '../src/service.mjs';
import {createFollowupProvider,profileCaptureFields} from '../src/providers/followup.mjs';
import {validateProfile,validateReferral} from '../src/followup.mjs';
const origin='https://page.example.invalid',id='11111111-1111-4111-8111-111111111111';
const payload={fname:'Parent',lname:'Example',phone:'9876543210',email:'parent@example.invalid',university:'University',program:'MBA',page_url:origin};
test('/v2 and legacy service bases resolve identical predefined endpoints without exposing credentials',()=>{
 for(const base of ['https://api.example.invalid/v2/','https://api.example.invalid/v2/LeadManagement.svc'])assert.equal(lsqUrl(base,'Lead.Capture').href,'https://api.example.invalid/v2/LeadManagement.svc/Lead.Capture');
 for(const base of ['http://api.example.invalid/v2/','https://user:pass@api.example.invalid/v2/','https://api.example.invalid/v3/','https://api.example.invalid/v2/?key=x'])assert.throws(()=>lsqUrl(base,'Lead.Capture'));
 assert.throws(()=>lsqUrl('https://api.example.invalid/v2/','https://other.invalid'));
});
test('profile/referral inputs enforce options, consent, distinct contact and thank-you origin',()=>{
 assert.throws(()=>validateProfile({age:'999'}));
 const data={referral_name:'Referral Example',referral_mobile:'9123456789',referral_email:'referral@example.invalid',fld_terms:'Yes',ref_relation:'Friend',page_url:origin+'/thankyou'};
 assert.equal(validateReferral(data,payload,origin).university,payload.university);
 for(const changed of [{referral_mobile:payload.phone},{referral_email:payload.email},{fld_terms:'No'},{page_url:'https://other.invalid/thankyou'},{ref_relation:'unrecognized'}])assert.throws(()=>validateReferral({...data,...changed},payload,origin));
});
test('profile preset is server-selected and carries a saved schema version',()=>{
 assert.throws(()=>validateProfile({preset:'education-only',fld_education:'Graduate'}));
 const result=validateProfile({fld_education:'Graduate',age:'ignored'},'education-only');
 assert.equal(result.schema_version,1);assert.equal(result.schema_id,'education-only');assert.equal(result.age,undefined);
});
function fixture(){
 const parent={id,payload,delivery:'sent',otp_required:true,otp_verified:true};
 let event=null,providerCalls=0,fail=false;const logs=[];
 const store={limit:async()=>true,get:async()=>parent,followupContext:async()=>({seconds_remaining:60,profile_completed:false}),beginFollowup:async p=>{if(event)return event.payload_hash===p.p_hash?event:null;return event={id:randomUUID(),payload:p.p_payload,payload_hash:p.p_hash,delivery:'pending'};},claimFollowup:async()=>{if(event.delivery!=='pending')return false;event.delivery='sending';return true;},finishFollowup:async(_,s,code)=>{event.delivery=s;event.last_error=code;}};
 const service=createService({store,secret:'synthetic-secret-not-a-provider-key',check:()=>{},log:s=>logs.push(s),followup:async()=>{providerCalls++;if(fail)throw Error('uncertain private provider payload');return {verified:true};}});
 const args={campaignId:'mba-otp',campaign:{origins:[origin],otpRequired:true},origin,token:'a'.repeat(64),ip:'synthetic',reference:randomUUID(),action:'lead-profile-submit',body:{submission_id:id,request_id:randomUUID(),age:'25-34',academic_stream:'Commerce',fld_education:'Graduate'}};
 return {parent,service,args,logs,get count(){return providerCalls;},get event(){return event;},fail:()=>fail=true,store};
}
test('follow-up rejects incomplete/unverified parents and missing reference before provider calls',async()=>{
 const f=fixture();f.parent.otp_verified=false;await assert.rejects(f.service(f.args),/Completed enquiry/);assert.equal(f.count,0);
 f.parent.otp_verified=true;f.parent.delivery='pending';await assert.rejects(f.service(f.args),/Completed enquiry/);
 f.parent.delivery='sent';await assert.rejects(f.service({...f.args,body:{}}),/enquiry first/);
});
test('profile captures once, repeated retry returns success and uncertain delivery is retained for review',async()=>{
 const f=fixture();await f.service(f.args);await f.service(f.args);assert.equal(f.count,1);assert.equal(f.event.delivery,'sent');
 const g=fixture();g.fail();const saved=await g.service(g.args);assert.equal(saved.status,true);assert.equal(saved.profile_delivery,'saved');assert.match(saved.message,/taking longer/);assert.equal(g.event.delivery,'review');assert.equal(g.event.last_error,'PROFILE_DELIVERY_UNCONFIRMED');
 assert.equal((await g.service(g.args)).status,true);assert.equal(g.count,1);
 assert.doesNotMatch(JSON.stringify(saved),/review|provider|Reference|uncertain/);
 assert.doesNotMatch(g.logs.join(''),/private provider payload/);assert.equal(JSON.parse(g.logs[0]).event,'profile_delivery_review');
});
test('expired or reused follow-up cannot overwrite a saved event',async()=>{
 const f=fixture();f.store.beginFollowup=async()=>null;await assert.rejects(f.service(f.args),/expired/);assert.equal(f.count,0);
});

test('an unverified provider acknowledgement cannot mark a profile sent',async()=>{
 const f=fixture();
 const service=createService({store:f.store,secret:'synthetic-secret-not-a-provider-key',check:()=>{},log:()=>{},followup:async()=>({Status:'Success'})});
 const result=await service(f.args);
 assert.equal(f.event.delivery,'review');assert.equal(f.event.last_error,'CRM_PROFILE_NOT_VERIFIED');
 assert.equal(result.profile_delivery,'saved');
});
test('profile capture is pinned to the uniquely matched original lead and read back',async()=>{
 const calls=[],env={LSQ_API_BASE_URL:'https://api.example.invalid/v2/',LSQ_ACCESS_KEY:'synthetic',LSQ_SECRET_KEY:'synthetic'};
 const send=createFollowupProvider({env,fetcher:async(url,opts)=>{calls.push({url,opts});return {ok:true,json:async()=>opts.method==='GET'?[{ProspectID:id,Phone:payload.phone,EmailAddress:payload.email,mx_Age:'25-34',mx_Education:'Commerce',mx_Message:'Highest education: Graduate'}]:{Status:'Success',Message:{RelatedId:id,IsCreated:false}}};}});
 await send('profile',{age:'25-34',academic_stream:'Commerce',fld_education:'Graduate'},{payload});
 assert.match(calls[1].url.pathname,/Lead\.Capture$/);assert.equal(calls[1].url.searchParams.get('leadId'),null);
 assert.deepEqual(JSON.parse(calls[1].opts.body),profileCaptureFields({age:'25-34',academic_stream:'Commerce',fld_education:'Graduate'},payload,id));
 assert.match(calls[2].url.pathname,/Leads\.GetById$/);assert.equal(calls.length,3);
 const reject=createFollowupProvider({env,fetcher:async()=>({ok:true,json:async()=>[]})});await assert.rejects(reject('profile',{}, {payload}),/UNCONFIRMED/);
});
