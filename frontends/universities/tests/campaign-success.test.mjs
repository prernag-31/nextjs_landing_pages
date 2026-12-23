import { test } from "node:test";
import assert from "node:assert/strict";
import { campaigns } from "../config/campaigns.mjs";
import { campaignSuccessEvent } from "../lib/session.mjs";
import { emitCampaignSuccess } from "../lib/campaign-success.mjs";
import { rewritePresentation } from "../lib/presentation.mjs";

function browserFor(storage = new Map()) {
  let queue = Promise.resolve();
  return {
    dataLayer: [],
    localStorage: { getItem: k => storage.get(k) || null, setItem: (k,v) => storage.set(k,v) },
    navigator: { locks: { request: (key, fn) => { const result = queue.then(fn); queue = result.catch(() => {}); return result; } } },
  };
}
test("enabled campaign emit only server-confirmed success, once across repeats and reloads", async () => {
  for (const [campaignId, campaign] of Object.entries(campaigns)) {
    assert.equal(campaignSuccessEvent({}, campaign, campaignId), null);
    const session = { submitted: true, backendSubmission: "synthetic-submission", verified: !campaign.otpRequired };
    if (campaign.otpRequired) assert.equal(campaignSuccessEvent(session, campaign, campaignId), null);
    session.verified = campaign.otpRequired;
    const event = campaignSuccessEvent(session, campaign, campaignId);
    assert.equal(event.campaign_id, campaignId);
    assert.equal(event.university, campaign.university);
    assert.equal(event.variant, campaign.otpRequired ? "otp" : "nonotp");
    assert.equal(event.event_id, event.transaction_id);
    assert.doesNotMatch(JSON.stringify(event), /synthetic-submission|email|phone|csrf|token/i);
    const storage = new Map(), browser = browserFor(storage);
    assert.deepEqual(await Promise.all([emitCampaignSuccess(event, browser), emitCampaignSuccess(event, browser)]), [true, false]);
    assert.equal(browser.dataLayer.length, 1);
    assert.equal(await emitCampaignSuccess(event, browserFor(storage)), false);
    const next = campaignSuccessEvent({ ...session, backendSubmission: "another-submission" }, campaign, campaignId);
    assert.equal(await emitCampaignSuccess(next, browser), true);
  }
});
test("unavailable storage or locking does not risk duplicate conversion events", async () => {
  const event = campaignSuccessEvent({ submitted: true, verified: true, backendSubmission: "test" }, campaigns["bvdu-otp"], "bvdu-otp");
  assert.equal(await emitCampaignSuccess(event, {}), false);
  const browser = browserFor();
  browser.localStorage.setItem = () => { throw Error("storage unavailable"); };
  assert.equal(await emitCampaignSuccess(event, browser), false);
  assert.equal(browser.dataLayer.length, 0);
});
test("unified presentation suppresses old success events without changing redirects", () => {
  const source = 'if(typeof pushDataLayer === "function") pushDataLayer(data.email, data.phone); pushDataLayer(email, phone); window.location.href="./thankyou";';
  const result = rewritePresentation(source, { university: "amrita", campaignId: "mba-direct", path: "/amrita/mba/nonotp" });
  assert.doesNotMatch(result, /pushDataLayer\(/);
  assert.match(result, /if\(typeof pushDataLayer === "function"\) void 0;/);
  assert.match(result, /\/amrita\/mba\/nonotp\/thankyou/);
});
