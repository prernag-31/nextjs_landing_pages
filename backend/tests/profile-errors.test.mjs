import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFollowupProvider} from '../src/providers/followup.mjs';
import {profileFailure} from '../src/profile-diagnostics.mjs';
const env={LSQ_API_BASE_URL:'https://example.invalid/v2/',LSQ_ACCESS_KEY:'private-key',LSQ_SECRET_KEY:'private-secret'};
const parent={payload:{phone:'9876543210',email:'parent@example.invalid'}};
test('profile failure metadata distinguishes denied lookup, malformed response and update rejection safely',async()=>{
 for(const status of [401,403,429,500]){
  const send=createFollowupProvider({env,fetcher:async()=>({ok:false,status})});
  await assert.rejects(send('profile',{},parent),error=>{
   assert.deepEqual(profileFailure(error),{code:'CRM_FOLLOWUP_FAILED',stage:'profile_lookup',provider_status:status});return true;
  });
 }
 const malformed=createFollowupProvider({env,fetcher:async()=>({ok:true,status:200,json:async()=>{throw Error('private-key url');}})});
 await assert.rejects(malformed('profile',{},parent),e=>profileFailure(e).code==='CRM_FOLLOWUP_RESPONSE_INVALID');
 let calls=0;
 const rejected=createFollowupProvider({env,fetcher:async()=>({ok:true,json:async()=>++calls===1?[{ProspectID:'11111111-1111-4111-8111-111111111111',Phone:parent.payload.phone,EmailAddress:parent.payload.email}]:{Status:'Error',Message:'Rejected mx_Age private-key'}})});
 await assert.rejects(rejected('profile',{age:'25-34'},parent),e=>{
  assert.deepEqual(profileFailure(e),{code:'CRM_PROFILE_FAILED',stage:'profile_capture',fields:['mx_Age']});return true;
 });assert.equal(calls,2);
 assert.deepEqual(profileFailure(Error('https://private-key@example.invalid')), {code:'PROFILE_DELIVERY_UNCONFIRMED',stage:'profile_delivery'});
});
