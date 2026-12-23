import { validateLead } from "./lead-validation.mjs";
import { profileSchema } from "../../contracts/profiles.mjs";
export const followupActions = [
  "followup-context",
  "lead-profile-submit",
  "referral-form-submit",
];
export function validateProfile(body, preset = "standard") {
  const schema = profileSchema(preset);
  const result = {};
  for (const field of schema.fields) {
    if (!field.options.includes(body[field.name]))
      throw Error("Choose valid profile options.");
    result[field.name] = body[field.name];
  }
  return { ...result, schema_id: schema.id, schema_version: schema.version };
}
export function validateReferral(body, parent, origin, campaign) {
  const page = new URL(body.page_url || "");
  const paths = campaign?.path
    ? [
        campaign.path + "/thankyou",
        ...(!campaign.formSchema ? ["/thankyou", "/thankyou.php"] : []),
      ]
    : ["/thankyou", "/thankyou.php"];
  if (
    page.origin !== origin ||
    !paths.includes(page.pathname) ||
    page.username ||
    page.password
  )
    throw Error("Submit the referral from this enquiry’s thank-you page.");
  if (
    !["Friend", "Colleague", "Family", "Other", ""].includes(
      body.ref_relation || "",
    )
  )
    throw Error("Choose a valid relationship.");
  const lead = validateLead(
    {
      name: body.referral_name,
      phone: body.referral_mobile,
      email: body.referral_email,
      terms: body.fld_terms === "Yes" ? "yes" : "no",
      university: parent.university,
      program: parent.program,
      page_url: page.href,
    },
    "popup",
  );
  const phone = (s) => String(s).replace(/\D/g, "").slice(-10);
  if (
    phone(lead.phone) === phone(parent.phone) ||
    lead.email.toLowerCase() === parent.email.toLowerCase()
  )
    throw Error("Use a different phone number and email for the referral.");
  return {
    ...lead,
    ref_relation: body.ref_relation || "",
    referred_by: parent.phone,
  };
}
