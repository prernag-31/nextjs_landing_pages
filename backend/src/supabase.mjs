export function createStore({url, key, fetcher = fetch}) {
  const raw=String(url||'').trim().replace(/^(['"])(.*)\1$/,'$2');
  const base = new URL(raw);
  // The Supabase dashboard also supplies a REST base URL ending in /rest/v1.
  // Normalize that exact suffix; reject unrelated paths and URL credentials.
  if(base.protocol !== 'https:' || base.username || base.password || base.search || base.hash || !['/','/rest/v1','/rest/v1/'].includes(base.pathname))
    throw new Error('SUPABASE_CONFIGURATION_REQUIRED');
  base.pathname='/';
  async function request(path, {method='GET', body}={}) {
    const headers = {apikey:key, 'Content-Type':'application/json', Prefer:'return=representation'};
    // Legacy JWT keys also use Authorization; new secret keys authenticate via apikey.
    if(!key.startsWith('sb_secret_')) headers.Authorization=`Bearer ${key}`;
    let res;
    try {res=await fetcher(new URL(`/rest/v1/${path}`,base), {
      method,headers,body:body===undefined?undefined:JSON.stringify(body),
      redirect:'error',signal:AbortSignal.timeout(10000),
    });}catch(error){
      const networkCode=['ENOTFOUND','EAI_AGAIN','ECONNREFUSED','ECONNRESET','ETIMEDOUT'].includes(error.cause?.code)?error.cause.code:error.name==='TimeoutError'?'TIMEOUT':'NETWORK';
      throw Object.assign(new Error('STORAGE_UNAVAILABLE'),{code:`SUPABASE_${networkCode}`});
    }
    if(!res.ok)throw Object.assign(new Error('STORAGE_UNAVAILABLE'),{code:`SUPABASE_HTTP_${res.status}`});
    return res.status===204?null:res.json();
  }
  const rpc=(name,args)=>request(`rpc/${name}`,{method:'POST',body:args});
  const patchReferral=async(id,body)=>{const rows=await request(`mba_followups?id=eq.${encodeURIComponent(id)}&delivery=eq.sending`,{method:'PATCH',body});if(!Array.isArray(rows)||rows.length!==1)throw Error('REFERRAL_CHECKPOINT_FAILED');};
  return {
    limit: async (key,max=30) => rpc('mba_rate_limit',{p_key:key,p_max:max}),
    begin: async data => rpc('mba_begin_submission',data),
    get: async (id,session,campaign) => (await request(`mba_submissions?id=eq.${encodeURIComponent(id)}&session_hash=eq.${session}&campaign=eq.${encodeURIComponent(campaign)}&select=*`))[0],
    prepareOtp: async (id,hash) => rpc('mba_prepare_otp',{p_id:id,p_hash:hash}),
    verify: async (id,hash) => rpc('mba_verify_otp',{p_id:id,p_hash:hash}),
    claim: async id => rpc('mba_claim_delivery',{p_id:id}),
    finish: async (id,state) => request(`mba_submissions?id=eq.${encodeURIComponent(id)}`,{method:'PATCH',body:{delivery:state,updated_at:new Date().toISOString()}}),
    followupContext: async (id,session,campaign) => rpc('mba_followup_context',{p_id:id,p_session:session,p_campaign:campaign}),
    beginFollowup: async data => rpc('mba_begin_followup',data),
    claimFollowup: async id => rpc('mba_claim_followup',{p_id:id}),
    finishFollowup: async (id,state) => request(`mba_followups?id=eq.${encodeURIComponent(id)}`,{method:'PATCH',body:{delivery:state}}),
    claimReferral: async () => rpc('mba_claim_referral',{}),
    referralDiagnostic: async () => (await request('mba_followups?kind=eq.referral&delivery=eq.pending&last_error=eq.LSQ_OPPORTUNITY_RESPONSE_INVALID&select=id,workflow&order=created_at.desc&limit=1'))[0],
    capturedReferral: async () => (await request('mba_followups?kind=eq.referral&delivery=eq.review&last_error=eq.LSQ_CAPTURE_NOT_VERIFIED&workflow->>stage=eq.capture_confirmed&select=id,payload,workflow&order=created_at.desc&limit=1'))[0],
    reconcileCapturedReferral: async (job) => {
      const rows=await request(`mba_followups?id=eq.${encodeURIComponent(job.id)}&delivery=eq.review&last_error=eq.LSQ_CAPTURE_NOT_VERIFIED&workflow->>referral_id=eq.${encodeURIComponent(job.workflow.referral_id)}&workflow->>owner_id=eq.${encodeURIComponent(job.workflow.owner_id)}&workflow->>opportunity_id=eq.${encodeURIComponent(job.workflow.opportunity_id)}&workflow->>stage=eq.capture_confirmed`, {method:'PATCH',body:{delivery:'sent',last_error:null,locked_at:null,workflow:{...job.workflow,stage:'completed',read_only_reconciled_at:new Date().toISOString()}}});
      if(!Array.isArray(rows)||rows.length!==1)throw Error('REFERRAL_CHECKPOINT_FAILED');
    },
    checkpointReferral: async (id,workflow) => patchReferral(id,{workflow}),
    finishReferral: async (id,delivery,last_error,minutes) => patchReferral(id,{delivery,last_error,next_retry_at:new Date(Date.now()+minutes*60000).toISOString(),locked_at:null}),
    referralStatus: async (id,session,campaign) => rpc('mba_referral_status',{p_id:id,p_session:session,p_campaign:campaign}),
  };
}
