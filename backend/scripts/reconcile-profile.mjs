// Explicit --apply updates only an existing, uniquely verified lead; never captures a lead.
import {pathToFileURL} from 'node:url';
import {createPostgresPool} from '../src/postgres-pool.mjs';
import {lsqUrl} from '../src/providers/lsq-url.mjs';
import {reconcileProfile} from '../src/profile-reconciliation.mjs';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 let pool;
 try{
  const id=process.argv[2];if(!/^[a-f0-9-]{36}$/i.test(id||''))throw Error('INVALID_PROFILE_ID');
  pool=await createPostgresPool();
  const {rows}=await pool.query(`SELECT f.id,f.kind,f.payload,f.payload_hash,f.workflow,f.delivery,
   s.payload AS parent_payload,s.campaign,s.delivery AS enquiry_delivery,s.otp_verified
   FROM landingpage.form_followups f JOIN landingpage.form_submissions s ON s.id=f.submission_id
   WHERE f.id=$1 AND f.kind='profile' AND s.campaign='bvdu-otp'`,[id]);
  const record=rows[0];
  async function request(endpoint,params,body){
   if(!['RetrieveLeadByPhoneNumber','Leads.GetById','Lead.Update'].includes(endpoint))throw Error('ENDPOINT_BLOCKED');
   if(body!==undefined&&endpoint!=='Lead.Update')throw Error('WRITE_BLOCKED');
   const url=lsqUrl(process.env.LSQ_API_BASE_URL,endpoint,{...params,accessKey:process.env.LSQ_ACCESS_KEY,secretKey:process.env.LSQ_SECRET_KEY});
   const response=await fetch(url,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(20000)});
   let data;try{data=await response.json();}catch{}
   if(body===undefined){if(!response.ok||data===undefined)throw Error('LOOKUP_UNAVAILABLE');return data;}
   return {ok:response.ok&&data?.Status==='Success',status:response.status,
    fields:['mx_Age','mx_Education','mx_Message'].filter(f=>JSON.stringify(data||{}).includes(f))};
  }
  const result=await reconcileProfile({record,apply:process.argv.includes('--apply'),
   lookup:phone=>request('RetrieveLeadByPhoneNumber',{phone}),byId:id=>request('Leads.GetById',{id}),
   update:(leadId,fields)=>request('Lead.Update',{leadId},fields),
   claim:async leadId=>(await pool.query(`UPDATE landingpage.form_followups
    SET workflow=workflow||jsonb_build_object('profile_repair_started',true,'profile_repair_lead_id',$3::text)
    WHERE id=$1 AND delivery='review' AND payload_hash=$2 AND NOT(workflow ? 'profile_repair_started') RETURNING id`,[id,record.payload_hash,leadId])).rows.length===1,
   finish:async()=>(await pool.query(`UPDATE landingpage.form_followups SET delivery='sent',last_error=null
    WHERE id=$1 AND delivery='review' AND payload_hash=$2 RETURNING id`,[id,record.payload_hash])).rows.length===1,
   note:code=>pool.query(`UPDATE landingpage.form_followups SET last_error=$3
    WHERE id=$1 AND delivery='review' AND payload_hash=$2`,[id,record.payload_hash,code]),
  });
  console.log(JSON.stringify(result));
 }catch{console.log(JSON.stringify({check:'profile_reconciliation',result:'check_failed_no_details_logged'}));process.exitCode=1;}
 finally{await pool?.end();}
}
