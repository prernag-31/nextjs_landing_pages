export const isPlaceholder = (v) =>
  !v || ["abc", "xyz"].includes(String(v).trim().toLowerCase());
export function checkConfiguration(scope = "all") {
  const keys = [
    "DB_HOST",
    "DB_USER",
    "DB_PASSWORD",
    "DB_NAME",
    "OTP_SMS_URL",
    "OTP_SMS_API_KEY",
    "OTP_SMS_ENTITY_ID",
    "OTP_SMS_TEMPLATE_ID",
    "LSQ_API_BASE_URL",
    "LSQ_ACCESS_KEY",
    "LSQ_SECRET_KEY",
  ];
  const required = keys.filter(
    (k) =>
      scope === "all" ||
      (scope === "sms" && k.startsWith("OTP_")) ||
      (scope === "capture" && k.startsWith("LSQ_")) ||
      (scope === "otp" && (k.startsWith("DB_") || k.startsWith("OTP_"))) ||
      (scope === "crm" && (k.startsWith("DB_") || k.startsWith("LSQ_"))),
  );
  if (required.some((k) => isPlaceholder(process.env[k])))
    throw new Error("CONFIGURATION_REQUIRED");
  for (const key of ["OTP_SMS_URL", "LSQ_API_BASE_URL"].filter((k) =>
    required.includes(k),
  )) {
    let u;
    try {
      u = new URL(process.env[key]);
    } catch {
      throw new Error("CONFIGURATION_REQUIRED");
    }
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      ["xyz", "abc"].includes(u.hostname)
    )
      throw new Error("CONFIGURATION_REQUIRED");
  }
}
