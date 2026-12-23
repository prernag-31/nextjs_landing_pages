import { campaignDefinitions } from "../../contracts/campaigns.mjs";
import { bvduOtpOrigin } from "../../contracts/custom-host.mjs";
const shared = ["http://127.0.0.1:3500"];
if (process.env.UNIVERSITY_FRONTEND_ORIGIN) {
  try {
    const u = new URL(process.env.UNIVERSITY_FRONTEND_ORIGIN);
    if (
      u.protocol !== "https:" ||
      u.origin !== process.env.UNIVERSITY_FRONTEND_ORIGIN
    )
      throw Error();
    shared.push(u.origin);
  } catch {
    console.error(JSON.stringify({ event: "university_origin_invalid" }));
  }
}
const existing = {
  "mba-otp": "https://mba-otp-page.onrender.com",
  "mba-direct": "https://mba-direct-page.onrender.com",
};
export const campaigns = Object.freeze(
  Object.fromEntries(
    Object.entries(campaignDefinitions).map(([id, c]) => [
      id,
      {
        ...c,
        university: c.universityName,
        origins: [...shared, ...(existing[id] ? [existing[id]] : []), ...(id === 'bvdu-otp' ? [bvduOtpOrigin] : [])],
      },
    ]),
  ),
);
