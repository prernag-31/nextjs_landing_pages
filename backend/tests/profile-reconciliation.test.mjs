import {test} from 'node:test';import assert from 'node:assert/strict';
import {reconcileProfile} from '../src/profile-reconciliation.mjs';
const id='11111111-1111-4111-8111-111111111111';
function fixture(){
 const record={kind:'profile',campaign:'bvdu-otp',delivery:'review',enquiry_delivery:'sent',otp_verified:true,workflow:{},parent_payload:{phone:'9876543210',email:'test@example.invalid'},payload:{age:'21-24',academic_stream:'Engineering',fld_education:'Postgraduate'}};
 const lead={ProspectID:id,Phone:record.parent_payload.phone,EmailAddress:record.parent_payload.email,CanUpdate:true};
 let writes=0,finished=0,claims=0;const notes=[];
 const f={record,lead,notes,get writes(){return writes;},get finished(){return finished;},get claims(){return claims;}};
 f.args={record,apply:true,lookup:async()=>[lead],byId:async()=>[lead],claim:async()=>{claims++;record.workflow.profile_repair_started=true;return true;},finish:async()=>{finished++;record.delivery='sent';return true;},note:async code=>notes.push(code),update:async(leadId,fields)=>{assert.equal(leadId,id);writes++;assert.deepEqual(fields,[{Attribute:'mx_Age',Value:'21-24'},{Attribute:'mx_Education',Value:'Engineering'},{Attribute:'mx_Message',Value:'Highest education: Postgraduate'}]);for(const f of fields)lead[f.Attribute]=f.Value;return {ok:true,status:200};}};
 return f;
}
test('profile repair updates one existing lead, verifies fields and never repeats a sent job',async()=>{
 const f=fixture();const r=await reconcileProfile(f.args);assert.equal(r.result,'verified_and_marked_sent');assert.equal(f.writes,1);assert.equal(f.finished,1);
 assert.equal((await reconcileProfile(f.args)).result,'already_marked_sent');assert.equal(f.writes,1);
});
test('ambiguous/wrong identities, missing update permission and dry run never write',async()=>{
 for(const change of [f=>{f.args.lookup=async()=>[f.lead,f.lead];},f=>{f.lead.EmailAddress='different@example.invalid';},f=>{f.lead.CanUpdate=false;},f=>{f.args.apply=false;}]){
  const f=fixture();change(f);await reconcileProfile(f.args);assert.equal(f.writes,0);assert.equal(f.claims,0);assert.equal(f.finished,0);
 }
});
test('uncertain update is retained for review and cannot be replayed',async()=>{
 const f=fixture();let writes=0;f.args.update=async()=>{writes++;throw Error('private upstream');};
 assert.equal((await reconcileProfile(f.args)).result,'update_unconfirmed_no_resend');
 assert.equal((await reconcileProfile(f.args)).result,'prior_attempt_requires_review_no_resend');assert.equal(writes,1);assert.equal(f.finished,0);
 assert.deepEqual(f.notes,['PROFILE_UPDATE_UNCONFIRMED']);
});
test('rejected update or mismatching readback never marks delivery sent',async()=>{
 const f=fixture();f.args.update=async()=>({ok:false,status:400,fields:['mx_Age']});
 const r=await reconcileProfile(f.args);assert.equal(r.http_status,400);assert.equal(f.finished,0);assert.equal(f.record.delivery,'review');
 const g=fixture();g.args.byId=async()=>[{...g.lead,mx_Age:'different'}];
 assert.equal((await reconcileProfile(g.args)).result,'readback_unconfirmed_no_resend');assert.equal(g.finished,0);
});
test('already-applied fields reconcile by reading, without another provider update',async()=>{
 const f=fixture();Object.assign(f.lead,{mx_Age:'21-24',mx_Education:'Engineering',mx_Message:'Highest education: Postgraduate'});
 f.record.workflow={profile_repair_started:true,profile_repair_lead_id:id};
 assert.equal((await reconcileProfile(f.args)).result,'verified_and_marked_sent');assert.equal(f.writes,0);assert.equal(f.claims,0);assert.equal(f.finished,1);
});
