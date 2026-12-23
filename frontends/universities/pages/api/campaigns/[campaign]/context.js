import { campaigns } from "../../../../config/campaigns.mjs";
import { getSession } from "../../../../lib/session.mjs";
import { sessionValues } from "../../../../lib/pages.mjs";
import { backendReady } from "../../../../../../backend/frontend-adapter/backend-readiness.mjs";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Vary", "Cookie, Origin");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "POST required." });
  }
  const id = req.query.campaign,
    campaign = Object.hasOwn(campaigns, id) && campaigns[id];
  if (!campaign) return res.status(404).json({ message: "Unknown page." });
  try {
    const origin = new URL(req.headers.origin);
    if (
      origin.host !== req.headers.host ||
      !["https:", "http:"].includes(origin.protocol) ||
      req.headers["x-requested-with"] !== "XMLHttpRequest"
    )
      throw Error();
    if (
      typeof req.body?.path !== "string" ||
      req.body.path.length > 4096 ||
      !req.body.path.startsWith("/") ||
      req.body.path.startsWith("//")
    )
      throw Error();
    const url = new URL(req.body.path, origin);
    if (url.origin !== origin.origin || url.pathname !== campaign.path)
      throw Error();
    const session = getSession(req, res, id);
    const campaignConfigured = (process.env[campaign.tokenEnv] || "").length >= 32;
    const serviceReady = await backendReady(
      process.env.MBA_API_BASE_URL || "http://127.0.0.1:4100",
    );
    return res.json({
      ...sessionValues(url.href, session.csrf),
      PAGE_READY: true,
      SERVICE_READY: serviceReady && campaignConfigured,
      CAMPAIGN_CONFIGURED: campaignConfigured,
    });
  } catch {
    return res.status(403).json({
      message: "Unable to initialize this page session. Refresh and try again.",
    });
  }
}
export const config = { api: { bodyParser: { sizeLimit: "8kb" } } };
