// Workflow rules stay in the existing transactional SQL functions.
export const schemaVersion = 'bvdu-pg-20261217-001';
const signatures = {
  landingpage_rate_limit: {p_key:'text',p_max:'integer'},
  landingpage_begin_submission: {p_session:'text',p_campaign:'text',p_request:'uuid',p_payload:'jsonb',p_payload_hash:'text',p_variant:'text',p_otp_required:'boolean'},
  landingpage_prepare_otp: {p_id:'uuid',p_hash:'text'},
  landingpage_verify_otp: {p_id:'uuid',p_hash:'text'},
  landingpage_claim_delivery: {p_id:'uuid'},
  landingpage_followup_context: {p_id:'uuid',p_session:'text',p_campaign:'text'},
  landingpage_begin_followup: {p_id:'uuid',p_session:'text',p_campaign:'text',p_kind:'text',p_request:'uuid',p_payload:'jsonb',p_hash:'text'},
  landingpage_claim_followup: {p_id:'uuid'},
  landingpage_claim_referral: {},
  landingpage_referral_status: {p_id:'uuid',p_session:'text',p_campaign:'text'},
};

export function createPostgresStore({pool}) {
  async function query(text,values=[]) {
    try {return await pool.query(text,values);}
    catch {throw Object.assign(new Error('STORAGE_UNAVAILABLE'),{code:'POSTGRES_UNAVAILABLE'});}
  }
  async function rpc(name,args) {
    const entries=Object.entries(signatures[name]);
    const sql=entries.map(([key,type],i)=>`${key} => $${i+1}::${type}`).join(',');
    return (await query(`select landingpage.${name}(${sql}) as result`,entries.map(([key])=>args[key]))).rows[0].result;
  }
  async function one(sql,args) {
    const result=await query(sql,args);
    if(result.rows.length!==1)throw Object.assign(new Error('REFERRAL_CHECKPOINT_FAILED'),{code:'POSTGRES_CHECKPOINT_FAILED'});
  }
  return {
    async ready() {
      const {rows}=await query('select version from landingpage.bvdu_schema_versions where version=$1',[schemaVersion]);
      if(rows.length!==1)throw Object.assign(new Error('STORAGE_SCHEMA_REQUIRED'),{code:'POSTGRES_SCHEMA_REQUIRED'});
      const permissions=await query(`select
        not r.rolsuper and not r.rolbypassrls and not r.rolcreaterole and not r.rolcreatedb
        and pg_has_role(current_user,'landingpage_app_role','member')
        and not pg_has_role(current_user,'pg_database_owner','member')
        and not has_schema_privilege(current_user,'landingpage','CREATE')
        and not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
          where n.nspname='landingpage' and c.relname in ('form_submissions','form_followups','form_request_limits')
          and c.relowner=r.oid) as safe from pg_roles r where r.rolname=current_user`);
      if(permissions.rows[0]?.safe!==true)throw Object.assign(new Error('STORAGE_SCHEMA_REQUIRED'),{code:'POSTGRES_SCHEMA_REQUIRED'});
      await query('select id from landingpage.form_submissions limit 0');
      await query('select id from landingpage.form_followups limit 0');
      return true;
    },
    close:()=>pool.end(),
    limit:(key,max=30)=>rpc('landingpage_rate_limit',{p_key:key,p_max:max}),
    begin:data=>rpc('landingpage_begin_submission',data),
    get:async(id,session,campaign)=>(await query('select * from landingpage.form_submissions where id=$1 and session_hash=$2 and campaign=$3',[id,session,campaign])).rows[0],
    prepareOtp:(id,hash)=>rpc('landingpage_prepare_otp',{p_id:id,p_hash:hash}),
    verify:(id,hash)=>rpc('landingpage_verify_otp',{p_id:id,p_hash:hash}),
    claim:id=>rpc('landingpage_claim_delivery',{p_id:id}),
    finish:async(id,state,prospectId=null)=>{
      if(prospectId!==null && (state!=='sent' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(prospectId)))
        throw Object.assign(new Error('DELIVERY_CHECKPOINT_FAILED'),{code:'POSTGRES_CHECKPOINT_FAILED'});
      const result=await query(`update landingpage.form_submissions set delivery=$2,updated_at=now(),
        payload=case when $3::text is null then payload else jsonb_set(payload,'{_lsq_prospect_id}',to_jsonb($3::text)) end
        where id=$1 and ($3::text is null or (delivery='sending' and
          (payload->>'_lsq_prospect_id' is null or payload->>'_lsq_prospect_id'=$3::text))) returning id`,[id,state,prospectId]);
      if(result.rows.length!==1)throw Object.assign(new Error('DELIVERY_CHECKPOINT_FAILED'),{code:'POSTGRES_CHECKPOINT_FAILED'});
      return result.rows;
    },
    followupContext:(id,session,campaign)=>rpc('landingpage_followup_context',{p_id:id,p_session:session,p_campaign:campaign}),
    profileDelivery:async id=>(await query("select delivery from landingpage.form_followups where submission_id=$1 and kind='profile'",[id])).rows[0]?.delivery,
    beginFollowup:data=>rpc('landingpage_begin_followup',data),
    claimFollowup:id=>rpc('landingpage_claim_followup',{p_id:id}),
    finishFollowup:async(id,state,code=null)=>(await query('update landingpage.form_followups set delivery=$2,last_error=$3 where id=$1 returning id',[id,state,code])).rows,
    claimReferral:()=>rpc('landingpage_claim_referral',{}),
    referralDiagnostic:async()=>(await query("select id,workflow from landingpage.form_followups where kind='referral' and delivery='pending' and last_error='LSQ_OPPORTUNITY_RESPONSE_INVALID' order by created_at desc limit 1")).rows[0],
    capturedReferral:async()=>(await query("select id,payload,workflow from landingpage.form_followups where kind='referral' and delivery='review' and last_error='LSQ_CAPTURE_NOT_VERIFIED' and workflow->>'stage'='capture_confirmed' order by created_at desc limit 1")).rows[0],
    reconcileCapturedReferral:async job=>{
      const w=job.workflow;
      if(!w||!['referral_id','owner_id','opportunity_id'].every(k=>typeof w[k]==='string'&&w[k]))throw Error('REFERRAL_CHECKPOINT_FAILED');
      await one(`update landingpage.form_followups set delivery='sent',last_error=null,locked_at=null,workflow=$5::jsonb
        where id=$1 and delivery='review' and last_error='LSQ_CAPTURE_NOT_VERIFIED'
        and workflow->>'referral_id'=$2 and workflow->>'owner_id'=$3 and workflow->>'opportunity_id'=$4
        and workflow->>'stage'='capture_confirmed' returning id`,
      [job.id,w.referral_id,w.owner_id,w.opportunity_id,{...w,stage:'completed',read_only_reconciled_at:new Date().toISOString()}]);
    },
    checkpointReferral:(id,workflow)=>one("update landingpage.form_followups set workflow=$2::jsonb where id=$1 and delivery='sending' returning id",[id,workflow]),
    finishReferral:(id,delivery,last_error,minutes)=>one("update landingpage.form_followups set delivery=$2,last_error=$3,next_retry_at=now()+($4::double precision * interval '1 minute'),locked_at=null where id=$1 and delivery='sending' returning id",[id,delivery,last_error,minutes]),
    referralStatus:(id,session,campaign)=>rpc('landingpage_referral_status',{p_id:id,p_session:session,p_campaign:campaign}),
  };
}
