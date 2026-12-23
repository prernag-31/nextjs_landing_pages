export { campaignDefinitions as campaigns } from "../../../contracts/campaigns.mjs";
import { campaignDefinitions as campaigns } from "../../../contracts/campaigns.mjs";
export function resolveCampaign(path) {
  return Object.entries(campaigns).find(
    ([, c]) => path === c.path || path === c.path + "/thankyou",
  );
}
