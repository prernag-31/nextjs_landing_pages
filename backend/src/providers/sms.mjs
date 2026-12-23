export async function sendOtp(phone, code) {
  const url = new URL(process.env.OTP_SMS_URL);
  for (const [k, v] of Object.entries({
    key: process.env.OTP_SMS_API_KEY,
    to: phone,
    from: process.env.OTP_SMS_SENDER || "JaroEd",
    body: `Your Jaro Education OTP Number is ${code}`,
    entityid: process.env.OTP_SMS_ENTITY_ID,
    templateid: process.env.OTP_SMS_TEMPLATE_ID,
  }))
    url.searchParams.set(k, v);
  const r = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok || String((await r.json()).status) !== "100")
    throw new Error("OTP_PROVIDER_FAILED");
}
