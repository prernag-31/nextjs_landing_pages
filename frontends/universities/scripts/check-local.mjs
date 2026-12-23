// No lead submissions or provider calls. Context requests only create private local sessions.
import assert from "node:assert/strict";
import { campaigns } from "../config/campaigns.mjs";
const base = new URL(process.env.LOCAL_FRONTEND_URL || "http://127.0.0.1:3500");
assert.ok(
  ["127.0.0.1", "localhost"].includes(base.hostname),
  "Local verification only",
);
for (const [id, campaign] of Object.entries(campaigns)) {
  const response = await fetch(new URL(campaign.path, base)),
    html = await response.text();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("set-cookie"), null);
  const data = JSON.parse(
    html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)[1],
  );
  assert.equal(data.props.pageProps.values.CSRF, "");
  assert.equal(data.props.pageProps.submitted, false);
  const context = await fetch(new URL(`/api/campaigns/${id}/context`, base), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: base.origin,
      "X-Requested-With": "XMLHttpRequest",
    },
    body: JSON.stringify({ path: campaign.path + "?utm_source=synthetic" }),
  });
  const values = await context.json();
  assert.equal(context.status, 200);
  assert.match(values.CSRF, /^[a-f0-9]{64}$/);
  assert.equal(values.QUERY_utm_source, "synthetic");
  assert.match(context.headers.get("cache-control"), /no-store/);
  const foreign = await fetch(new URL(`/api/campaigns/${id}/context`, base), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: base.origin,
      "X-Requested-With": "XMLHttpRequest",
    },
    body: JSON.stringify({ path: "/other/mba/otp" }),
  });
  assert.equal(foreign.status, 403);
  const thankyou = await fetch(new URL(campaign.path + "/thankyou", base));
  assert.equal(thankyou.status, 200);
  assert.match(thankyou.headers.get("cache-control"), /private.*no-store/);
  // Every local asset explicitly referenced in the page's presentation must exist.
  const refs = new Set(
    Array.from(
      html.matchAll(/(?:src|href)="(\/(?:amrita|bvdu)\/[^"?#]+)"/g),
      (m) => m[1],
    ),
  );
  for (const asset of refs) {
    const r = await fetch(new URL(asset, base), { method: "HEAD" });
    assert.equal(r.status, 200, "Missing local asset: " + asset);
  }
  console.log(
    `${campaign.path}: landing/context/thank-you passed; public data ${Buffer.byteLength(JSON.stringify(data.props.pageProps))} bytes; ${refs.size} local assets checked`,
  );
}
