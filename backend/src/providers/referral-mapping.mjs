import { sourceLabel } from "./lead-mapping.mjs";

// PHP referral schema plus the owner-approved original LSQ capture fields.
export function referralPayload(data, parent, owner) {
  const source = sourceLabel(parent);
  const map = {
    SearchBy: "Phone",
    FirstName: data.name || [data.fname, data.lname].filter(Boolean).join(" "),
    Phone: data.phone,
    EmailAddress: data.email,
    OwnerId: owner,
    mx_Message: data.ref_relation,
    mx_University: parent.university,
    mx_Product: parent.program,
    Source: source,
    mx_Custom_47: source,
    mx_Source_Campaign: parent.utm_campaign || "Website",
    SourceMedium: parent.utm_medium,
    SourceContent: parent.utm_content,
    mx_UTM_ID: parent.utm_id,
    mx_Source_Term: parent.utm_term,
    mx_GCL_ID: parent.gclid,
    mx_Website_Campaign: data.page_url,
    mx_Website_Lead_Capture: "Yes",
    mx_SubSource: "Lead Reference",
    mx_Secondary_Lead_Source: "Website",
    mx_Referee_Name: parent.full_name || parent.name || [parent.fname, parent.lname].filter(Boolean).join(" "),
    mx_Referee_Email: parent.email,
    mx_Referee_Contact: parent.phone,
    Notes: `Program Interested : ${parent.program}`,
    mx_OTP_Verified: "No",
  };
  return Object.entries(map).map(([Attribute, Value]) => ({ Attribute, Value: Value || "" }));
}
