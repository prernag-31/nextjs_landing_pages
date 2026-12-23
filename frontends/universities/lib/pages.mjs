import { readFile } from "node:fs/promises";
import { campaigns, resolveCampaign } from "../config/campaigns.mjs";
import { mapPresentation } from "./presentation.mjs";
import { runtimeScriptsFor, gtmBootstrap } from "../../otp/lib/tracking.mjs";
import tracking from "../../otp/config/site.mjs";
export const publicValues = {
  CSRF: "",
  PAGE_URL: "",
  EMAIL_HASH: "",
  PHONE_HASH: "",
  SECONDS: "0",
  PAGE_READY: false,
};
export function campaignForParams(params) {
  const path = `/${params.university}/${params.program}/${params.variant}`;
  return resolveCampaign(path);
}
export function landingPaths() {
  return Object.values(campaigns).map((c) => {
    const [university, program, variant] = c.path.slice(1).split("/");
    return { params: { university, program, variant } };
  });
}
export function sessionValues(path, csrf) {
  const url = new URL(path, "https://local.invalid");
  const values = {
    ...publicValues,
    CSRF: csrf,
    PAGE_URL: path,
    PAGE_READY: true,
  };
  for (const name of [
    "utm_source",
    "utm_medium",
    "utm_content",
    "utm_id",
    "utm_campaign",
    "utm_keyword",
    "utm_term",
    "utm_adgroup",
    "gclid",
    "fbclid",
  ]) {
    values["QUERY_" + name] =
      url.searchParams.getAll(name).length === 1
        ? url.searchParams.get(name).slice(0, 500)
        : name === "utm_source"
          ? url.searchParams.has("fbclid")
            ? "Facebook"
            : url.searchParams.has("gclid")
              ? "Google"
              : "Website"
          : "";
  }
  return values;
}
export async function pageData(
  campaignId,
  campaign,
  thankyou = false,
  values = publicValues,
) {
  const variant =
    campaign.university === "amrita"
      ? `/${campaign.otpRequired ? "otp" : "nonotp"}`
      : "";
  const page = JSON.parse(
    await readFile(
      `content/${campaign.university}${variant}/${thankyou ? "thankyou" : "index"}.json`,
      "utf8",
    ),
  );
  if (campaign.university === 'onlinembadegree') page.head += '<link rel="stylesheet" href="/onlinembadegree/logo-layout.css">';
  if (campaign.university !== 'amrita' && !page.scripts.some(s => s.body?.includes('googletagmanager.com/gtm.js'))) page.scripts.unshift(gtmBootstrap);
  page.scripts = runtimeScriptsFor(
    page,
    values,
    tracking,
  );
  if (page.sections) delete page.body; // Do not ship the entire page twice.
  return mapPresentation(page, { ...campaign, campaignId });
}
