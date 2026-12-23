import { validateName, validateEmail, validateMobile } from "./validation.mjs";

// Preserve the existing form/legacy contracts; unknown fields never enter canonical storage.
const leadFields=new Set(('fname lname name full_name phone email terms consent university program page_url education_level education work_experience language location graduate graduated_status state city experiance selected_universities other_universities comparison_message fld_id fld_fname fld_lname fld_name fld_mobile fld_email job_title fld_experiance fld_location fld_message message fld_alternate_number alternate_number fld_graduate_marks graduate_marks fld_education fld_terms is_core_engineering fld_graduation graduation fld_language mode fld_learning_mode learning_mode website utm_source utm_id utm_medium utm_content utm_campaign utm_keyword utm_adgroup utm_subsource utm_term gclid fbclid').split(' '));

export function validateLead(input, variant = "enquiry") {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new Error("Invalid request data.");
  const data = {};
  for (const [k, v] of Object.entries(input)) {
    if(['__proto__','prototype','constructor'].includes(k))throw new Error('Invalid field name.');
    if(!leadFields.has(k))continue;
    if (typeof v !== "string" && typeof v !== "boolean")
      throw new Error("Invalid field value.");
    if (String(v).length > 2048) throw new Error("Field value is too long.");
    data[k] = typeof v === "string" ? v.trim() : v;
  }
  const fullName = variant !== "enquiry";
  if (fullName) {
    if (
      typeof data.name !== "string" ||
      data.name.length < 2 ||
      data.name.length > 100 ||
      !/^[\p{L}\p{M} .'-]+$/u.test(data.name)
    )
      throw new Error("Please enter a valid name.");
    const [first, ...last] = data.name.split(/\s+/);
    data.fname = first;
    data.lname = last.join(" ");
  } else {
    if (
      typeof data.fname !== "string" ||
      typeof data.lname !== "string" ||
      data.fname.length > 100 ||
      data.lname.length > 100
    )
      throw new Error("Please enter a valid name.");
    const error =
      validateName(data.fname, "First Name") ||
      validateName(data.lname, "Last Name");
    if (error) throw new Error(error);
  }
  if (
    typeof data.email !== "string" ||
    data.email.length > 254 ||
    validateEmail(data.email)
  )
    throw new Error("Please enter a valid email address.");
  if (typeof data.phone !== "string")
    throw new Error("Please enter a valid mobile number.");
  if (variant === "festive")
    data.phone = data.phone.replace(/\D/g, "").slice(-10);
  if (variant === "popup") {
    if (!/^\+?[0-9]{7,15}$/.test(data.phone))
      throw new Error("Please enter a valid mobile number.");
  } else {
    const error = validateMobile(data.phone);
    if (error) throw new Error(error);
  }
  data.education_level = data.education_level || data.education;
  if (
    variant !== "popup" &&
    !["PostGraduate", "Graduation", "10th/12th/Diploma"].includes(
      data.education_level,
    )
  )
    throw new Error("Please select your education level.");
  if (!["yes", "1", true].includes(data.terms) && data.consent !== true)
    throw new Error("Please accept the Terms and Conditions.");
  if (variant !== "festive") {
    for (const key of ["university", "program", "page_url"])
      if (typeof data[key] !== "string" || !data[key])
        throw new Error("Invalid form details.");
    if (variant === "enquiry" && data.work_experience)
      throw new Error("Invalid work experience selection.");
  }
  for (const [key, value] of Object.entries(data))
    if (
      (key.startsWith("utm_") ||
        ["gclid", "fbclid", "location", "language", "work_experience"].includes(
          key,
        )) &&
      typeof value !== "string"
    )
      throw new Error("Invalid field value.");
  return data;
}
