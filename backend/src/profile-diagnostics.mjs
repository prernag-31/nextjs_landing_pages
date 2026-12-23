// Only fixed codes/stages enter logs or last_error; never raw provider text.
export function profileFailure(error) {
  const raw=error?.code||error?.message;
  const allowed=['CRM_ORIGINAL_UNCONFIRMED','CRM_FOLLOWUP_FAILED','CRM_PROFILE_FAILED',
    'CRM_FOLLOWUP_NETWORK_FAILED','CRM_FOLLOWUP_RESPONSE_INVALID','CRM_PROFILE_NOT_VERIFIED','CRM_PROFILE_CAPTURE_UNCONFIRMED','POSTGRES_UNAVAILABLE'];
  const code=allowed.includes(raw)?raw:'PROFILE_DELIVERY_UNCONFIRMED';
  const stage=['profile_lookup','profile_update','profile_capture','profile_verification','profile_status'].includes(error?.profileStage)
    ?error.profileStage:code==='POSTGRES_UNAVAILABLE'?'profile_status':'profile_delivery';
  const result={code,stage};
  if(Number.isInteger(error?.providerStatus)&&error.providerStatus>=100&&error.providerStatus<=599)result.provider_status=error.providerStatus;
  if(Array.isArray(error?.rejectedFields))result.fields=error.rejectedFields.filter(f=>['mx_Age','mx_Education','mx_Message'].includes(f));
  return result;
}
