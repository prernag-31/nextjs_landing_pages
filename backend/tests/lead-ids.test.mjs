import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLeadProvider} from '../src/providers/leadsquared.mjs';
import {lsqPayload} from '../src/providers/lead-mapping.mjs';
import {createFollowupProvider} from '../src/providers/followup.mjs';

const id='11111111-1111-4111-8111-111111111111';
const other='22222222-2222-4222-8222-222222222222';
const env={LSQ_API_BASE_URL:'https://provider.example.invalid/v2/',LSQ_ACCESS_KEY:'synthetic',LSQ_SECRET_KEY:'synthetic'};
const lead={fname:'Test Learner',email:'test@example.invalid',phone:'9876543210',university:'Bharati Vidyapeeth',program:'MBA',page_url:'https://page.example.invalid/'};

test('main Capture returns the provider RelatedId without exposing or trusting applicant-supplied IDs',async()=>{
 let count=0;
 const capture=createLeadProvider({env,fetcher:async(url,opts)=>{
  count++;assert(url.pathname.endsWith('/Lead.Capture'));assert.equal(opts.redirect,'error');
  assert(!JSON.parse(opts.body).some(f=>f.Attribute==='_lsq_prospect_id'));
  return {ok:true,json:async()=>({Status:'Success',Message:{RelatedId:id}})};
 }});
 assert.deepEqual(await capture({...lead,_lsq_prospect_id:other},true,true),{prospectId:id});assert.equal(count,1);
 for(const result of [{Status:'Success',Message:{}},{Status:'Success',Message:{RelatedId:'-'.repeat(36)}},{Status:'Error',Message:{RelatedId:id}}]){
  await assert.rejects(createLeadProvider({env,fetcher:async()=>({ok:true,json:async()=>result})})(lead),/CRM_PROVIDER_FAILED/);
 }
});

test('BVDU adds verified missing PHP mappings without changing OTP, approved extras or other campaigns',()=>{
 const data={...lead,utm_id:'campaign-id',fld_education:'Post Graduation Pass',graduation:'Graduate'};
 const fields=Object.fromEntries(lsqPayload(data,true,true).map(f=>[f.Attribute,f.Value]));
 assert.equal(fields.SearchBy,'Phone');assert.equal(fields.Company,'');assert.equal(fields.mx_UTM_ID,'campaign-id');
 assert.equal(fields.mx_Education,'Post Graduation Pass');assert.equal(fields.mx_Graduation_Status,'Graduate');
 assert.equal(fields.mx_OTP_Verified,'Yes');assert.equal(fields.mx_Eligibility_Check_2,'Yes');
 assert.equal(fields.mx_Eligibility_Check_1,'50%+');
 const absent=Object.fromEntries(lsqPayload(lead,true,true).map(f=>[f.Attribute,f.Value]));
 assert(!Object.hasOwn(absent,'mx_Education'));assert(!Object.hasOwn(absent,'mx_Graduation_Status'));
 const amrita=Object.fromEntries(lsqPayload({...data,university:'Amrita Vishwa Vidyapeetham'},true,true).map(f=>[f.Attribute,f.Value]));
 assert(!Object.hasOwn(amrita,'SearchBy'));assert(!Object.hasOwn(amrita,'Company'));assert(!Object.hasOwn(amrita,'mx_Graduation_Status'));
});

test('profile Capture refuses a different lead even when the current phone/email lookup matches',async()=>{
 let requests=0;
 const send=createFollowupProvider({env,fetcher:async(_,opts)=>{
  requests++;assert.equal(opts.method,'GET');return {ok:true,json:async()=>[{ProspectID:other,Phone:lead.phone,EmailAddress:lead.email}]};
 }});
 await assert.rejects(send('profile',{age:'25-34'},{payload:{...lead,_lsq_prospect_id:id}}),/CRM_ORIGINAL_UNCONFIRMED/);
 assert.equal(requests,1);
});
