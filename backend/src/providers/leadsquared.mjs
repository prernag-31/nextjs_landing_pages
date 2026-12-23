import { lsqPayload } from "./lead-mapping.mjs";
import {lsqUrl} from './lsq-url.mjs';
export function createLeadProvider({env=process.env,fetcher=fetch}={}) {
 return async function capture(lead, otpVerified = false, popup = false) {
  const url = lsqUrl(env.LSQ_API_BASE_URL,'Lead.Capture');
  url.searchParams.set("accessKey", env.LSQ_ACCESS_KEY);
  url.searchParams.set("secretKey", env.LSQ_SECRET_KEY);
  const r = await fetcher(url, {
    method: "POST",
    redirect: "error",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(lsqPayload(lead, otpVerified, popup)),
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error("CRM_PROVIDER_FAILED");
  const result=await r.json();
  const prospectId=result?.Message?.RelatedId;
  if (result?.Status !== "Success" || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(prospectId||''))
    throw new Error("CRM_PROVIDER_FAILED");
  return {prospectId};
 };
}
export const captureLead=createLeadProvider();
