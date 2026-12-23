import { test } from "node:test";
import assert from "node:assert/strict";
import { createBackendReadiness } from "../frontend-adapter/backend-readiness.mjs";
import { createForwarder } from "../frontend-adapter/shared-forwarder.mjs";
test("readiness rejects Render HTML, retries GET after cooldown and shares concurrent probes", async () => {
  let now = 0,
    calls = 0;
  const ready = createBackendReadiness({
    clock: () => now,
    fetcher: async (url, options) => {
      calls++;
      assert.equal(options.method, "GET");
      assert.equal(url.pathname, "/ready");
      return {
        ok: true,
        headers: {
          get: () => (calls === 1 ? "text/html" : "application/json"),
        },
        json: async () => ({ status: "configured" }),
      };
    },
  });
  assert.deepEqual(
    await Promise.all([
      ready("https://api.example.invalid"),
      ready("https://api.example.invalid"),
    ]),
    [false, false],
  );
  assert.equal(calls, 1);
  now = 1001;
  assert.equal(await ready("https://api.example.invalid"), true);
  assert.equal(calls, 2);
  assert.equal(await ready("https://api.example.invalid"), true);
  assert.equal(calls, 2);
});
test("sleeping service blocks applicant POST before any data leaves frontend", async () => {
  let calls = 0;
  const session = { csrf: "synthetic" };
  const handler = createForwarder({
    settings: {
      apiBaseUrl: "https://api.example.invalid",
      campaignId: "bvdu-direct",
    },
    getSession: () => session,
    sameToken: (a, b) => a === b,
    rateLimit: () => true,
    getServiceToken: () => "synthetic-authentication-token-not-real",
    checkReady: async () => false,
    fetcher: async () => {
      calls++;
      throw Error("Unexpected POST");
    },
  });
  const res = {
    setHeader() {},
    status(code) {
      this.code = code;
      return this;
    },
    json(body) {
      this.body = body;
    },
  };
  await handler(
    {
      method: "POST",
      query: { action: "enquiry-form-submit" },
      headers: {
        origin: "https://page.example.invalid",
        host: "page.example.invalid",
        "x-requested-with": "XMLHttpRequest",
      },
      body: { csrf_token: "synthetic" },
    },
    res,
  );
  assert.equal(res.code, 503);
  assert.match(res.body.message, /not been sent/);
  assert.equal(calls, 0);
  assert.equal(session.busy, false);
});
