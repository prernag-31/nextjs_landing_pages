import { test } from "node:test";
import assert from "node:assert/strict";
import { customHostAllows, bvduOtpHostname, bvduOtpOrigin } from "../../../contracts/custom-host.mjs";
import { campaigns } from "../../../backend/src/campaigns.mjs";
import config from "../next.config.mjs";

test("BVDU custom host routes root and restricts other campaigns on every host", async () => {
  for (const path of ["/", "/bvdu/mba/otp", "/bvdu/mba/otp/thankyou", "/api/campaigns/bvdu-otp/context", "/bvdu/site.css", "/_next/static/chunk.js", "/_next/data/build/bvdu/mba/otp.json"])
    assert.equal(customHostAllows(bvduOtpHostname, path), true, path);
  for (const path of ["/amrita/mba/otp", "/bvdu/mba/nonotp", "/onlinembadegree/mba/nonotp", "/api/campaigns/bvdu-direct/context", "/_next/data/build/amrita/mba/otp.json"])
    assert.equal(customHostAllows(bvduOtpHostname, path), false, path);
  assert.equal(customHostAllows("mba-university-pages.onrender.com", "/amrita/mba/otp"), false);
  for (const host of ["NEXTJSUAT.JARO.IN", "nextjsuat.jaro.in:443", "nextjsuat.jaro.in."])
    assert.equal(customHostAllows(host, "/amrita/mba/otp"), false);
  const redirects = await config.redirects();
  assert.equal(redirects[0].has[0].value, bvduOtpHostname);
  assert.equal(redirects[0].destination, "/bvdu/mba/otp");
  assert.equal(redirects[1].destination, "/bvdu/mba/otp");
  assert.ok(campaigns['bvdu-otp'].origins.includes(bvduOtpOrigin));
  for (const [id, campaign] of Object.entries(campaigns))
    if (id !== 'bvdu-otp') assert.equal(campaign.origins.includes(bvduOtpOrigin), false);
});
