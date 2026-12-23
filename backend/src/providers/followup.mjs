import { lsqUrl } from "./lsq-url.mjs";
import { lsqPayload, sourceLabel } from "./lead-mapping.mjs";
export function profileFields(data) {
  return Object.entries({
    ...(data.age ? { mx_Age: data.age } : {}),
    ...(data.academic_stream ? { mx_Education: data.academic_stream } : {}),
    ...(data.fld_education ? { mx_Message: "Highest education: " + data.fld_education } : {}),
  }).map(([Attribute,Value])=>({Attribute,Value}));
}
// Original PHP lead-profile-submit.php mapping; stored parent values, not browser overrides.
export function profileCaptureFields(data, parent, leadId) {
  const source=sourceLabel(parent);
  const fields={
    SearchBy:'Phone', FirstName:parent.fname, EmailAddress:parent.email, Phone:parent.phone,
    Company:'', mx_Website_Campaign:parent.page_url, mx_Custom_47:source,
    Source:source, mx_Secondary_Lead_Source:source, mx_Source_Campaign:parent.utm_campaign,
    mx_UTM_ID:parent.utm_id, SourceContent:parent.utm_content, SourceMedium:parent.utm_medium,
    mx_Source_Term:parent.utm_term, mx_SubSource:'', mx_University:parent.university,
    mx_Product:parent.program, mx_City:parent.location, mx_GCL_ID:parent.gclid,
    ...Object.fromEntries(profileFields(data).map(f=>[f.Attribute,f.Value])),
    mx_Eligibility_Check_2:'Yes', mx_Referee_Name:'', mx_Referee_Contact:'',
    // Pin to the uniquely verified existing lead; never use an anonymous visitor ID.
    ProspectID:leadId,
  };
  return Object.entries(fields).map(([Attribute,Value])=>({Attribute,Value:Value??''}));
}
export function createFollowupProvider({
  fetcher = fetch,
  env = process.env,
} = {}) {
  async function request(endpoint, params, body, deadline) {
    const profileStage=endpoint==='RetrieveLeadByPhoneNumber'?'profile_lookup':endpoint==='Leads.GetById'?'profile_verification':endpoint==='Lead.Capture'?'profile_capture':'profile_update';
    const url = lsqUrl(env.LSQ_API_BASE_URL, endpoint, {
      ...params,
      accessKey: env.LSQ_ACCESS_KEY,
      secretKey: env.LSQ_SECRET_KEY,
    });
    let response;
    try {response = await fetcher(url, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      redirect: "error",
      signal: deadline ? AbortSignal.any([deadline, AbortSignal.timeout(20000)]) : AbortSignal.timeout(20000),
    });} catch {throw Object.assign(Error('CRM_FOLLOWUP_NETWORK_FAILED'),{profileStage});}
    if (!response.ok) throw Object.assign(Error("CRM_FOLLOWUP_FAILED"),{profileStage,providerStatus:response.status});
    try {return await response.json();}
    catch {throw Object.assign(Error('CRM_FOLLOWUP_RESPONSE_INVALID'),{profileStage,providerStatus:response.status});}
  }
  return async (kind, data, parent) => {
    // Bound lookup, one capture and readback together below the frontend timeout.
    const deadline=kind==='profile'?AbortSignal.timeout(30000):undefined;
    const rows = await request("RetrieveLeadByPhoneNumber", {
      phone: parent.payload.phone,
    }, undefined, deadline);
    // Match PHP: strip +91 only for a 12-digit Indian number, never arbitrary prefixes.
    const phone = value => {
      const digits=String(value||'').replace(/\D/g,'');
      return digits.length===12 && digits.startsWith('91')?digits.slice(2):digits;
    };
    const expectedPhone=phone(parent.payload.phone);
    const original = Array.isArray(rows) && rows.length === 1 && rows[0];
    if (
      !original ||
      !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(original.ProspectID || "") ||
      (parent.payload._lsq_prospect_id && parent.payload._lsq_prospect_id!==original.ProspectID) ||
      !expectedPhone ||
      ![original.Phone, original.Mobile].some(
        (p) => phone(p) === expectedPhone,
      )
    )
      throw Object.assign(Error("CRM_ORIGINAL_UNCONFIRMED"),{profileStage:'profile_lookup'});
    if (kind === "profile") {
      const email=value=>String(value||'').trim().toLowerCase();
      if(!parent.payload.email || email(original.EmailAddress)!==email(parent.payload.email))
        throw Object.assign(Error('CRM_ORIGINAL_UNCONFIRMED'),{profileStage:'profile_lookup'});
      const fields=profileFields(data);
      const result = await request(
        "Lead.Capture",
        {},
        profileCaptureFields(data,parent.payload,original.ProspectID),
        deadline,
      );
      if (result?.Status !== "Success") throw Object.assign(Error("CRM_PROFILE_FAILED"),{
        profileStage:'profile_capture',
        rejectedFields:['mx_Age','mx_Education','mx_Message'].filter(field=>JSON.stringify(result).includes(field)),
      });
      if(result.Message?.RelatedId!==original.ProspectID || result.Message?.IsCreated!==false)
        throw Object.assign(Error('CRM_PROFILE_CAPTURE_UNCONFIRMED'),{profileStage:'profile_capture'});
      // Never repeat an uncertain capture. Verify the same lead and fields.
      const current=await request('Leads.GetById',{id:original.ProspectID},undefined,deadline);
      const lead=Array.isArray(current)&&current.length===1?current[0]:null;
      if(!lead || lead.ProspectID!==original.ProspectID ||
        ![lead.Phone,lead.Mobile].some(p=>phone(p)===expectedPhone) ||
        email(lead.EmailAddress)!==email(parent.payload.email) ||
        !fields.every(({Attribute,Value})=>String(lead[Attribute]??'')===String(Value)))
        throw Object.assign(Error('CRM_PROFILE_NOT_VERIFIED'),{profileStage:'profile_verification'});
      return {verified:true};
    } else {
      const tracking = Object.fromEntries(
        Object.entries(parent.payload).filter(
          ([k]) => k.startsWith("utm_") || ["gclid", "fbclid"].includes(k),
        ),
      );
      const fields = lsqPayload({ ...tracking, ...data }, false, true);
      fields.push({ Attribute: "SearchBy", Value: "Phone" });
      for (const field of fields) {
        if (field.Attribute === "mx_Referee_Name")
          field.Value = [parent.payload.fname, parent.payload.lname]
            .filter(Boolean)
            .join(" ");
        if (field.Attribute === "mx_Referee_Contact")
          field.Value = parent.payload.phone;
      }
      const result = await request("Lead.Capture", {}, fields);
      if (result.Status !== "Success") throw Error("CRM_REFERRAL_FAILED");
    }
  };
}
export const deliverFollowup = createFollowupProvider();
