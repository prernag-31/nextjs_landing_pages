import {profileFields} from './providers/followup.mjs';
import {validateProfile} from './followup.mjs';
const uuid=v=>/^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(v||'');
const phone=v=>String(v||'').replace(/\D/g,'').slice(-10);
const text=v=>String(v||'').trim().toLowerCase();
function identity(lead,parent,id){
 return uuid(lead?.ProspectID)&&(!id||lead.ProspectID===id)&&
  Boolean(phone(parent.phone))&&[lead.Phone,lead.Mobile].some(v=>phone(v)===phone(parent.phone))&&
  Boolean(text(parent.email))&&text(lead.EmailAddress)===text(parent.email);
}
const matches=(lead,fields)=>fields.every(f=>String(lead?.[f.Attribute]??'')===String(f.Value));

// No capture/create API is accepted by this recovery contract.
export async function reconcileProfile({record,apply=false,lookup,byId,update,claim,finish,note}){
 const out={check:'profile_reconciliation',provider_writes:0};
 if(!record||record.kind!=='profile'||record.campaign!=='bvdu-otp'||!record.otp_verified||record.enquiry_delivery!=='sent')return {...out,result:'parent_or_profile_not_eligible'};
 if(record.delivery==='sent')return {...out,result:'already_marked_sent'};
 if(record.delivery!=='review')return {...out,result:'profile_not_in_review'};
 const rows=await lookup(record.parent_payload.phone);
 if(!Array.isArray(rows)||rows.length!==1||!identity(rows[0],record.parent_payload))return {...out,result:'lead_identity_not_unique'};
 let validated;
 try{validated=validateProfile(record.payload,'standard');}catch{return {...out,result:'saved_profile_validation_failed'};}
 const lead=rows[0],fields=profileFields(validated);
 if(!fields.length)return {...out,result:'profile_fields_missing'};
 if(record.workflow?.profile_repair_lead_id&&record.workflow.profile_repair_lead_id!==lead.ProspectID)return {...out,result:'saved_lead_identity_changed'};
 if(matches(lead,fields)){
  if(apply&&!(await finish()))return {...out,result:'database_confirmation_failed'};
  return {...out,result:apply?'verified_and_marked_sent':'already_matches_read_only',fields_verified:true};
 }
 if(!apply)return {...out,result:'update_required_not_sent'};
 if(record.workflow?.profile_repair_started)return {...out,result:'prior_attempt_requires_review_no_resend'};
 if(![true,'true',1,'1'].includes(lead.CanUpdate))return {...out,result:'lead_update_permission_not_confirmed'};
 if(!(await claim(lead.ProspectID)))return {...out,result:'profile_already_claimed_no_resend'};
 out.provider_writes=1;
 let result;
 try{result=await update(lead.ProspectID,fields);}
 catch {await note('PROFILE_UPDATE_UNCONFIRMED').catch(()=>{});return {...out,result:'update_unconfirmed_no_resend'};}
 if(!result.ok){
  const code=Number.isInteger(result.status)&&result.status>=400?'PROFILE_UPDATE_HTTP_'+result.status:'PROFILE_UPDATE_REJECTED';
  await note(code).catch(()=>{});
  return {...out,result:'update_rejected_no_resend',http_status:result.status,rejected_fields:result.fields||[]};
 }
 let current;
 try{current=await byId(lead.ProspectID);}catch{}
 if(!Array.isArray(current)||current.length!==1||!identity(current[0],record.parent_payload,lead.ProspectID)||!matches(current[0],fields)){
  await note('PROFILE_READBACK_UNCONFIRMED').catch(()=>{});return {...out,result:'readback_unconfirmed_no_resend'};
 }
 if(!(await finish()))return {...out,result:'fields_verified_database_confirmation_failed',fields_verified:true};
 return {...out,result:'verified_and_marked_sent',fields_verified:true};
}
