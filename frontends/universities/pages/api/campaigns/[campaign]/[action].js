import { campaigns } from "../../../../config/campaigns.mjs";
import { getSession, sameToken, rateLimit } from "../../../../lib/session.mjs";
import { createForwarder } from "../../../../lib/shared-forwarder.mjs";
import { backendReady } from "../../../../../../backend/frontend-adapter/backend-readiness.mjs";
export const config = { api: { bodyParser: { sizeLimit: "24kb" } } };
export default function handler(req, res) {
  const id = req.query.campaign,
    campaign = Object.hasOwn(campaigns, id) && campaigns[id];
  if (!campaign)
    return res.status(404).json({ status: false, message: "Unknown page." });
  const settings = {
    ...campaign,
    campaignId: id,
    apiBaseUrl:
      process.env.MBA_API_BASE_URL || "http://127.0.0.1:4100",
  };
  return createForwarder({
    getSession: (r, s) => getSession(r, s, id),
    sameToken,
    rateLimit,
    settings,
    getServiceToken: () => process.env[campaign.tokenEnv],
    checkReady: () => backendReady(settings.apiBaseUrl),
  })(req, res);
}
