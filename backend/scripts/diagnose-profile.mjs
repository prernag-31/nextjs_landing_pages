// Read-only support check. Never call Lead.Capture/Lead.Update or mutate database rows.
import {pathToFileURL} from 'node:url';
import {createPostgresPool} from '../src/postgres-pool.mjs';
import {createFollowupProvider} from '../src/providers/followup.mjs';
import {lsqUrl} from '../src/providers/lsq-url.mjs';

const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const number=v=>{
  const digits=String(v||'').replace(/\D/g,'');
  return digits.length===12&&digits.startsWith('91')?digits.slice(2):digits;
};
export async function diagnoseProfile({pool,profileId,fetcher=fetch,env=process.env,includeFields=false,pause=ms=>new Promise(r=>setTimeout(r,ms))}) {
  if(!uuid.test(profileId||''))return {check:'invalid_profile_id'};
  const report={check:'read_only_profile',provider_writes:0};
  const client=await pool.connect();let row;
  try {
    await client.query('BEGIN READ ONLY');
    const result=await client.query(`SELECT f.payload, f.delivery, s.payload AS parent_payload,
      s.delivery AS enquiry_delivery, s.otp_verified
      FROM landingpage.form_followups f JOIN landingpage.form_submissions s ON s.id=f.submission_id
      WHERE f.id=$1 AND f.kind='profile' AND s.campaign='bvdu-otp'`,[profileId]);
    if(result.rows.length!==1)return {...report,check:'profile_not_found'};
    row=result.rows[0];report.profile_status=row.delivery;
  } finally {try{await client.query('ROLLBACK');}finally{client.release();}}
  if(row.enquiry_delivery!=='sent'||!row.otp_verified)return {...report,check:'parent_not_completed'};
  let original,plannedFields=[];
  const provider=createFollowupProvider({env,fetcher:async(url,options)=>{
    // A future provider refactor still cannot turn this diagnostic into a write.
    if(options.method!=='GET'){
      if(!['/Lead.Update','/Lead.Capture'].some(endpoint=>url.pathname.endsWith(endpoint)))throw Error('DIAGNOSTIC_WRITE_BLOCKED');
      const fields=JSON.parse(options.body);
      plannedFields=fields.filter(f=>['mx_Age','mx_Education','mx_Message'].includes(f.Attribute));
      report.lookup_valid=true;
      report.fields=plannedFields.map(({Attribute,Value})=>({
        field: ['mx_Age','mx_Education','mx_Message'].includes(Attribute)?Attribute:'unexpected_field',
        present: Object.hasOwn(original||{},Attribute),
        matches_saved_profile: String(original?.[Attribute]??'')===String(Value),
      }));
      report.result='lookup_passed_update_not_sent';
      throw Error('DIAGNOSTIC_UPDATE_BLOCKED');
    }
    if(!url.pathname.endsWith('/RetrieveLeadByPhoneNumber'))throw Error('DIAGNOSTIC_ENDPOINT_BLOCKED');
    const response=await fetcher(url,{...options,method:'GET'});
    report.lookup_http_status=response.status;
    let data;
    try{data=await response.json();}catch{throw Error('DIAGNOSTIC_NON_JSON');}
    report.lookup_is_array=Array.isArray(data);
    if(Array.isArray(data)){
      report.lookup_count=data.length;
      report.phone_match_count=data.filter(r=>[r.Phone,r.Mobile].some(v=>number(v)===number(row.parent_payload.phone))).length;
      original=data.length===1?data[0]:undefined;
      report.email_matches=Boolean(original?.EmailAddress && row.parent_payload.email && original.EmailAddress.trim().toLowerCase()===row.parent_payload.email.trim().toLowerCase());
    }
    return {ok:response.ok,json:async()=>data};
  }});
  try {await provider('profile',row.payload,{payload:row.parent_payload});}
  catch(error){
    report.result=report.lookup_valid?'lookup_passed_update_not_sent':
      ['CRM_ORIGINAL_UNCONFIRMED','CRM_FOLLOWUP_FAILED','DIAGNOSTIC_NON_JSON','DIAGNOSTIC_WRITE_BLOCKED','DIAGNOSTIC_ENDPOINT_BLOCKED'].includes(error.message)?error.message:'READ_ONLY_CHECK_FAILED';
  }
  if(includeFields&&report.lookup_valid){
    const canUpdate=original?.CanUpdate;
    report.lead_update_allowed=[true,'true',1,'1'].includes(canUpdate)?true:[false,'false',0,'0'].includes(canUpdate)?false:null;
    report.field_rules=[];
    for(const {Attribute,Value} of plannedFields){
      if(!['mx_Age','mx_Education','mx_Message'].includes(Attribute))continue;
      await pause(500);
      // Dedicated fixed GET endpoint for support only; production allowlist is unchanged.
      const validated=lsqUrl(env.LSQ_API_BASE_URL,'Leads.GetById');
      const url=new URL('/v2/LeadManagement.svc/LeadsMetaData.Get',validated.origin);
      for(const [k,v] of Object.entries({accessKey:env.LSQ_ACCESS_KEY,secretKey:env.LSQ_SECRET_KEY,schemaName:Attribute}))url.searchParams.set(k,v);
      const item={field:Attribute};
      try{
        const response=await fetcher(url,{method:'GET',redirect:'error',signal:AbortSignal.timeout(20000)});
        item.http_status=response.status;
        if(!response.ok){report.field_rules.push(item);continue;}
        const data=await response.json();
        const matches=Array.isArray(data)?data.filter(x=>x.SchemaName===Attribute):[];
        item.metadata_unique=matches.length===1;
        if(matches.length===1){
          const m=matches[0];
          item.data_type=['String','Text','Number','Integer','Decimal','Select','MultiSelect','Boolean','Date'].includes(m.DataType)?m.DataType:'other';
          item.read_only=typeof m.IsReadOnly==='boolean'?m.IsReadOnly:null;
          const max=Number(m.MaxLength);item.within_max_length=Number.isFinite(max)&&max>0?String(Value).length<=max:null;
          item.numeric_value=/^[-+]?\d+(?:\.\d+)?$/.test(String(Value));
          item.options_available=Array.isArray(m.Options)&&m.Options.length>0;
          item.matches_allowed_option=item.options_available?m.Options.some(x=>String(x.Value)===String(Value)):null;
        }
      }catch{item.check='metadata_unavailable';}
      report.field_rules.push(item);
    }
  }
  return report;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  let pool;
  try {
    pool=await createPostgresPool();
    console.log(JSON.stringify(await diagnoseProfile({pool,profileId:process.argv[2],includeFields:process.argv.includes('--fields')})));
  } catch {console.log(JSON.stringify({check:'read_only_check_failed',provider_writes:0}));process.exitCode=1;}
  finally {await pool?.end();}
}
