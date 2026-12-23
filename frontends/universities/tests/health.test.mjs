import { test } from "node:test";
import assert from "node:assert/strict";
import handler from "../pages/api/health.js";
import { customHostAllows, bvduOtpHostname } from "../../../contracts/custom-host.mjs";

test("liveness is dependency-free, private-data-free and supports health probes", () => {
  for (const method of ["GET", "HEAD", "POST"]) {
    const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; },
      status(code) { this.code = code; return this; },
      json(body) { this.body = body; return this; }, end() { this.ended = true; return this; } };
    handler({ method }, res);
    assert.equal(res.code, method === "POST" ? 405 : 200);
    assert.equal(res.headers["Cache-Control"], "no-store");
    assert.deepEqual(res.body, method === "GET" ? { status: "ok" } : undefined);
  }
  assert.equal(customHostAllows(bvduOtpHostname, "/api/health"), true);
  assert.equal(customHostAllows(bvduOtpHostname, "/amrita/mba/otp"), false);
});
