export function sourceLabel(lead) {
  const s = lead.utm_source || "";
  if (
    s.toLowerCase() === "brand" &&
    ["Instagram", "Facebook"].includes(lead.utm_medium)
  )
    return lead.utm_medium;
  const map = {
    google: "Google",
    google_search: "Google Search",
    googlesearch: "Google Search",
    facebook: "Facebook",
    bing: "Bing",
    pr: "PR",
    "mass-sms": "Mass SMS",
    "mass-mail": "Mass Mail",
    affiliate: "Affiliate",
  };
  return (
    map[s.toLowerCase()] ||
    s ||
    (lead.fbclid ? "Facebook" : lead.gclid ? "Google" : "Website")
  );
}
export function leadRecord(d, verified = false, popup = false) {
  const row = {
    fld_fname: d.fname,
    fld_lname: d.lname,
    fld_mobile: d.phone,
    fld_email: d.email,
    fld_experiance: d.work_experience || "",
    fld_location: d.location || "",
    fld_education: d.education_level,
    fld_language: d.language || "",
    fld_graduate_marks: Object.hasOwn(d, "graduate") ? "0" : "1",
    fld_terms: "1",
    university: d.university || "Amrita Vishwa Vidyapeetham",
    program: d.program || "MBA(General Management)",
    otp_verify: verified ? "Yes" : "No",
    is_lsq_passed: "No",
    utm_source: sourceLabel(d),
    page_url: d.page_url || "",
  };
  for (const key of [
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_id",
    "utm_keyword",
    "utm_adgroup",
    "utm_term",
    "gclid",
  ])
    row[key] = d[key] || "";
  if (popup) {
    row.fld_name = d.name || `${d.fname} ${d.lname}`.trim();
    row.fld_terms = String(d.terms || "1");
    row.fld_graduate_marks = d.graduate || "";
    delete row.utm_id;
    delete row.fld_fname;
    delete row.fld_lname;
    delete row.fld_education;
    delete row.fld_language;
    delete row.otp_verify;
    delete row.is_lsq_passed;
  }
  return row;
}

export function lsqPayload(d, otpVerified = false, popup = false) {
  if (d.comparison_message) {
    const source = sourceLabel(d);
    const map = {
      FirstName: d.full_name, EmailAddress: d.email, Phone: d.phone, Company: "",
      mx_Website_Campaign: d.page_url, mx_Custom_47: "Website", Source: source,
      mx_Secondary_Lead_Source: source, mx_Source_Campaign: d.utm_campaign,
      mx_Source_Keyword: d.utm_keyword, mx_Source_Adgroup: d.utm_adgroup,
      SourceContent: d.utm_content, SourceMedium: d.utm_medium,
      mx_Source_Term: d.utm_term, mx_SubSource: d.utm_term,
      mx_University: d.university, mx_Product: d.program, mx_Message: d.comparison_message,
      mx_State: d.state, mx_City: d.city, mx_Work_Experience: d.work_experience || d.experiance,
      mx_Education: d.work_experience || d.experiance, mx_GCL_ID: d.gclid, mx_OTP_Verified: "No",
    };
    return Object.entries(map).map(([Attribute, Value]) => ({ Attribute, Value: Value || "" }));
  }
  const source = sourceLabel(d),
    map = {
      FirstName: d.fname,
      LastName: d.lname,
      EmailAddress: d.email,
      Phone: d.phone,
      mx_Website_Campaign: d.page_url,
      mx_Custom_47: source,
      Source: source,
      mx_Secondary_Lead_Source: source,
      mx_Source_Campaign: d.utm_campaign,
      SourceContent: d.utm_content,
      mx_UTM_ID: d.utm_id,
      SourceMedium: d.utm_medium,
      mx_Source_Term: d.utm_term,
      mx_UTM_Keyword: d.utm_keyword,
      mx_UTM_Adgroup: d.utm_adgroup,
      mx_University: d.university || "Amrita Vishwa Vidyapeetham",
      mx_Product: d.program || "MBA(General Management)",
      mx_City: d.location,
      mx_Work_Experience: d.work_experience,
      mx_Preferred_Language: d.language,
      mx_Education: d.education_level,
      mx_GCL_ID: d.gclid,
      mx_Eligibility_Check_2: "Yes",
      mx_OTP_Verified: otpVerified ? "Yes" : "No",
    };
  if (popup) {
    map.FirstName = d.name || `${d.fname} ${d.lname}`.trim();
    for (const key of [
      "LastName",
      "mx_UTM_ID",
      "mx_UTM_Keyword",
      "mx_UTM_Adgroup",
      "mx_Preferred_Language",
      "mx_Education",
    ])
      delete map[key];
    map.mx_SubSource = "";
    map.mx_Eligibility_Check_1 = "50%+";
    map.mx_Referee_Name = "";
    map.mx_Referee_Contact = "";
  }
  if(d.university==='Bharati Vidyapeeth') {
    // Original BVDU PHP fields missing from the generic Amrita-oriented mapper.
    map.SearchBy='Phone';map.Company='';map.mx_SubSource='';
    map.mx_Referee_Name='';map.mx_Referee_Contact='';
    if(popup)map.mx_UTM_ID=d.utm_id||'';
    // Preserve existing lead/profile values when the disabled initial field has no value.
    const education=d.fld_education||d.education_level||d.education;
    if(education)map.mx_Education=education;
    if(d.graduation)map.mx_Graduation_Status=d.graduation;
  }
  return Object.entries(map).map(([Attribute, Value]) => ({
    Attribute,
    Value: Value || "",
  }));
}
