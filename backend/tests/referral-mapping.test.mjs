import { test } from "node:test";
import assert from "node:assert/strict";
import { referralPayload } from "../src/providers/referral-mapping.mjs";
import { campaignDefinitions } from "../../contracts/campaigns.mjs";

test("BVDU OTP use the original referral schema without enquiry extras", () => {
  for (const id of ["bvdu-otp"]) {
    const campaign = campaignDefinitions[id];
    const parent = { fname: "Original", lname: "Applicant", email: "parent@example.invalid", phone: "9876543210",
      university: campaign.universityName, program: campaign.program, utm_source: "google", utm_campaign: "Approved campaign",
      utm_medium: "cpc", utm_content: "content", utm_id: "tracking-id", utm_term: "mba", gclid: "click-id",
      location: "Parent city", education_level: "Graduation", page_url: "https://landing.example.invalid" };
    const data = { name: "Referral Person", fname: "Referral", lname: "Person", phone: "9123456789", email: "referral@example.invalid",
      ref_relation: "Colleague", page_url: `https://frontend.example.invalid${campaign.path}/thankyou`, OwnerId: "untrusted", university: "untrusted", program: "untrusted" };
    const values = Object.fromEntries(referralPayload(data, parent, "verified-owner").map(f => [f.Attribute, f.Value]));
    assert.deepEqual(values, {
      SearchBy: "Phone", FirstName: "Referral Person", Phone: data.phone, EmailAddress: data.email, OwnerId: "verified-owner",
      mx_Message: "Colleague", mx_University: parent.university, mx_Product: parent.program, Source: "Google", mx_Custom_47: "Google",
      mx_Source_Campaign: "Approved campaign", SourceMedium: "cpc", SourceContent: "content", mx_UTM_ID: "tracking-id",
      mx_Source_Term: "mba", mx_GCL_ID: "click-id", mx_Website_Campaign: data.page_url,
      mx_Website_Lead_Capture: "Yes", mx_SubSource: "Lead Reference", mx_Secondary_Lead_Source: "Website",
      mx_Referee_Name: "Original Applicant", mx_Referee_Email: parent.email, mx_Referee_Contact: parent.phone,
      Notes: `Program Interested : ${parent.program}`, mx_OTP_Verified: "No",
    }, id);
    assert.equal(new Set(referralPayload(data, parent, "verified-owner").map(f => f.Attribute)).size, 25);
  }
});

test("organic referrals retain Website defaults and never inherit a comparison applicant's name", () => {
  const parent = { full_name: "Original Full Name", fname: "Original", lname: "Full Name", university: "Approved university", program: "MBA",
    comparison_message: "Parent-only selection", phone: "9876543210", email: "parent@example.invalid" };
  const values = Object.fromEntries(referralPayload({ fname: "Referral", lname: "Person", phone: "9123456789", email: "referral@example.invalid", page_url: "https://example.invalid/thankyou" }, parent, "owner").map(f => [f.Attribute, f.Value]));
  assert.equal(values.FirstName, "Referral Person");
  assert.equal(values.mx_Referee_Name, "Original Full Name");
  assert.equal(values.mx_Source_Campaign, "Website");
  assert.equal(values.Source, "Website");
  assert.equal(values.mx_Custom_47, "Website");
  assert.equal(values.mx_Message, "");
  assert.equal(values.mx_Eligibility_Check_1, undefined);
  assert.equal(values.mx_Eligibility_Check_2, undefined);
  assert.equal(values.mx_City, undefined);
});
