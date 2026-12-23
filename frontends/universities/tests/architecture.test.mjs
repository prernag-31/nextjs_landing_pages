import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { campaigns, resolveCampaign } from "../config/campaigns.mjs";
import { landingPaths, publicValues, sessionValues } from "../lib/pages.mjs";
import { mapPresentation, renderValues } from "../lib/presentation.mjs";
import { getSession, createSessionManager, canViewThankyou } from "../lib/session.mjs";

test('BVDU brochure uses the approved PHP public PDF without changing campaign access',()=>{
  const campaign=campaigns['bvdu-otp'];
  assert.equal(campaign.brochureUrl,'https://jaro-website.s3.ap-south-1.amazonaws.com/wp-content/uploads/2026/06/MBA-Brochure.pdf');
  assert.equal(campaign.otpRequired,true);
  assert.equal(canViewThankyou({},campaign),false);
  assert.deepEqual(Object.keys(campaigns),['bvdu-otp']);
});
test("thank-you access requires a completed campaign session and OTP where required", () => {
  for (const campaign of Object.values(campaigns)) {
    assert.equal(canViewThankyou({}, campaign), false);
    assert.equal(canViewThankyou({ submitted: true }, campaign), false);
    const completed = { submitted: true, backendSubmission: "synthetic-submission" };
    assert.equal(canViewThankyou(completed, campaign), !campaign.otpRequired);
    assert.equal(canViewThankyou({ ...completed, verified: true }, campaign), true);
  }
});
test("dedicated landing route share a registry and ISR public values contain no session data", () => {
  assert.equal(landingPaths().length, Object.keys(campaigns).length);
  for (const [id, c] of Object.entries(campaigns)) {
    assert.equal(resolveCampaign(c.path)[0], id);
    assert.equal(resolveCampaign(c.path + "/thankyou")[0], id);
  }
  assert.equal(resolveCampaign("/bvdu/mba/unknown"), undefined);
  assert.equal(publicValues.CSRF, "");
  assert.equal(publicValues.PAGE_READY, false);
});
test("campaign cookies isolate sessions on a common domain", () => {
  const cookies = [],
    res = {
      setHeader: (k, v) => cookies.push(...(Array.isArray(v) ? v : [v])),
    },
    req = { headers: {}, socket: {} };
  const otp = getSession(req, res, "mba-otp"),
    direct = getSession(req, res, "mba-direct");
  assert.notEqual(otp.csrf, direct.csrf);
  const cookie = cookies[0].split(";")[0];
  assert.equal(
    getSession({ ...req, headers: { cookie } }, res, "mba-otp"),
    otp,
  );
  assert.notEqual(
    getSession({ ...req, headers: { cookie } }, res, "mba-direct"),
    otp,
  );
});
test("encrypted workflow cookies recover across restarts without applicant data and reject tampering or expiry", () => {
  let now = 1000000;
  const options = {
    secretFor: () => "synthetic-service-token-for-cookie-tests-only",
    clock: () => now,
  };
  const response = () => ({
    headers: {},
    getHeader(k) {
      return this.headers[k];
    },
    setHeader(k, v) {
      this.headers[k] = v;
    },
    end() {},
  });
  const req = { headers: { "x-forwarded-proto": "https" }, socket: {} };
  const first = response(),
    session = createSessionManager({ ...options, store: new Map() })(
      req,
      first,
      "mba-otp",
    );
  Object.assign(session, {
    backendToken: "b".repeat(64),
    backendSubmission: "test-submission",
    submitted: true,
    lead: { email: "private@example.invalid" },
    busy: true,
  });
  first.end();
  const cookies = first.headers["Set-Cookie"];
  assert.ok(
    cookies.every((c) => c.includes("HttpOnly") && c.includes("Secure")),
  );
  const cookie = cookies.map((c) => c.split(";")[0]).join("; ");
  const restore = (value, campaign = "mba-otp") =>
    createSessionManager({ ...options, store: new Map() })(
      { ...req, headers: { ...req.headers, cookie: value } },
      response(),
      campaign,
    );
  const recovered = restore(cookie);
  assert.equal(recovered.backendSubmission, "test-submission");
  assert.equal(recovered.csrf, session.csrf);
  assert.equal(recovered.lead, undefined);
  assert.equal(recovered.busy, undefined);
  assert.equal(restore(cookie, "mba-direct").submitted, undefined);
  const damaged = cookie.replace("_state=", "_state=X");
  assert.equal(restore(damaged).submitted, undefined);
  now += 1800001;
  assert.equal(restore(cookie).submitted, undefined);
});
test("route adaptation preserves external assets and uses campaign-specific calls and JS", () => {
  const c = { path: "/amrita/mba/nonotp", university: "amrita", campaignId: "mba-direct" };
  const x = mapPresentation(
    {
      head: '<link href="/site.css">',
      html: '<a href="javascript:void(0) ">x</a><img src="./images/a.png">',
      body: 'fetch("./process/enquiry-form-submit");location.href="./thankyou"',
      src: "/js/script.js",
      external: "https://example.invalid/a.css",
    },
    c,
  );
  assert.ok(x.head.includes("/amrita/site.css"));
  assert.doesNotMatch(x.html, /javascript:/);
  assert.ok(x.html.includes("#brochure"));
  assert.ok(x.html.includes("/amrita/images/a.png"));
  assert.ok(x.body.includes("/api/campaigns/mba-direct/enquiry-form-submit"));
  assert.ok(x.body.includes("/amrita/mba/nonotp/thankyou"));
  assert.equal(x.src, "/amrita/nonotp/js/script.js");
  assert.equal(x.external, "https://example.invalid/a.css");
});
test("dynamic attribution is bounded and escaped without entering static cached content", () => {
  const values = sessionValues(
    "https://example.invalid/bvdu/mba/otp?utm_campaign=%3Cscript%3E",
    "synthetic",
  );
  assert.equal(values.CSRF, "synthetic");
  assert.equal(values.PAGE_READY, true);
  assert.equal(
    renderValues("__QUERY_utm_campaign__", values),
    "&lt;script&gt;",
  );
  assert.equal(publicValues.CSRF, "");
});
test("asset adaptation preserves compiled Tailwind selectors and same-document scrolling", () => {
  const c = { ...campaigns["bvdu-otp"], campaignId: "bvdu-otp" };
  const classes = "bg-[url(./img/pgoverview.png)] bg-cover text-white";
  const source = {
    html: `<div class="${classes}"><a href="#overview">Overview</a><img src="./img/pgoverview.png"></div>`,
    className: classes,
  };
  const result = mapPresentation(source, c);
  assert.ok(result.html.includes(`class="${classes}"`));
  assert.equal(result.className, classes);
  assert.ok(result.html.includes('src="/bvdu/img/pgoverview.png"'));
  assert.ok(result.html.includes('href="#overview"'));
});
test("ISR and SSR boundaries remain explicit", async () => {
  const landing = await readFile(
    new URL(
      "../pages/[university]/[program]/[variant]/index.js",
      import.meta.url,
    ),
    "utf8",
  );
  const thanks = await readFile(
    new URL(
      "../pages/[university]/[program]/[variant]/thankyou.js",
      import.meta.url,
    ),
    "utf8",
  );
  assert.match(landing, /revalidate:\s*300/);
  assert.doesNotMatch(landing, /getSession|getServerSideProps/);
  assert.match(thanks, /getServerSideProps/);
  assert.match(thanks, /private, no-store/);
});
