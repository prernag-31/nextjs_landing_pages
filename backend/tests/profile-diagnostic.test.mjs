import {test} from 'node:test';
import assert from 'node:assert/strict';
import {diagnoseProfile} from '../scripts/diagnose-profile.mjs';
const id='11111111-1111-4111-8111-111111111111';
const env={LSQ_API_BASE_URL:'https://api.example.invalid/v2/',LSQ_ACCESS_KEY:'synthetic-key',LSQ_SECRET_KEY:'synthetic-secret'};
function fixture(){
 const queries=[];
 const row={payload:{age:'21-24',academic_stream:'Engineering',fld_education:'Postgraduate'},delivery:'review',parent_payload:{phone:'9876543210',email:'person@example.invalid'},enquiry_delivery:'sent',otp_verified:true};
 const pool={connect:async()=>({query:async(sql)=>{queries.push(sql);assert(!/\b(?:insert|update|delete)\b/i.test(sql));return {rows:sql.startsWith('SELECT')?[row]:[]};},release:()=>queries.push('released')})};
 return {pool,row,queries};
}
test('profile diagnostic uses read-only DB transaction and never writes to LSQ',async()=>{
 const f=fixture();let calls=0;
 const report=await diagnoseProfile({pool:f.pool,profileId:id,env,fetcher:async(url,opts)=>{
  calls++;assert.equal(opts.method,'GET');assert(url.pathname.endsWith('RetrieveLeadByPhoneNumber'));
  return {ok:true,status:200,json:async()=>[{ProspectID:id,Phone:f.row.parent_payload.phone,EmailAddress:f.row.parent_payload.email,mx_Age:'21-24',mx_Education:'Engineering',mx_Message:'Highest education: Postgraduate'}]};
 }});
 assert.equal(calls,1);assert.equal(report.provider_writes,0);assert.equal(report.result,'lookup_passed_update_not_sent');assert(report.fields.every(x=>x.matches_saved_profile));
 assert.deepEqual(f.queries.filter(x=>!x.startsWith('SELECT')),['BEGIN READ ONLY','ROLLBACK','released']);
 assert.doesNotMatch(JSON.stringify(report),/synthetic-key|synthetic-secret|9876543210|person@example/);
});
test('profile diagnostic identifies denied lookup and ambiguous match without writes',async()=>{
 const f=fixture();
 const denied=await diagnoseProfile({pool:f.pool,profileId:id,env,fetcher:async()=>({ok:false,status:403,json:async()=>({Message:'private provider response'})})});
 assert.equal(denied.lookup_http_status,403);assert.equal(denied.result,'CRM_FOLLOWUP_FAILED');assert.doesNotMatch(JSON.stringify(denied),/private provider/);
 const ambiguous=await diagnoseProfile({pool:f.pool,profileId:id,env,fetcher:async()=>({ok:true,status:200,json:async()=>[{ProspectID:id,Phone:f.row.parent_payload.phone},{ProspectID:id,Phone:f.row.parent_payload.phone}]})});
 assert.equal(ambiguous.lookup_count,2);assert.equal(ambiguous.result,'CRM_ORIGINAL_UNCONFIRMED');assert.equal(ambiguous.provider_writes,0);
});
test('optional field rules reveal only types/permission flags and never actual profile values',async()=>{
 const f=fixture();let calls=0;
 const report=await diagnoseProfile({pool:f.pool,profileId:id,env,includeFields:true,pause:async()=>{},fetcher:async(url,opts)=>{
  calls++;assert.equal(opts.method,'GET');
  if(url.pathname.endsWith('RetrieveLeadByPhoneNumber'))return {ok:true,status:200,json:async()=>[{ProspectID:id,Phone:f.row.parent_payload.phone,EmailAddress:f.row.parent_payload.email,CanUpdate:false}]};
  assert(url.pathname.endsWith('LeadsMetaData.Get'));
  const field=url.searchParams.get('schemaName');
  return {ok:true,status:200,json:async()=>[{SchemaName:field,DataType:field==='mx_Age'?'Number':'Select',Options:[{Value:'synthetic-option'}],IsReadOnly:false,MaxLength:'100'}]};
 }});
 assert.equal(calls,4);assert.equal(report.provider_writes,0);assert.equal(report.lead_update_allowed,false);
 assert.equal(report.field_rules[0].data_type,'Number');assert.equal(report.field_rules[0].numeric_value,false);
 assert(report.field_rules.every(f=>f.matches_allowed_option===false));
 assert.doesNotMatch(JSON.stringify(report),/synthetic-option|private|21-24|Engineering|Postgraduate|9876543210/);
});
