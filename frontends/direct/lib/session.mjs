import { randomBytes, timingSafeEqual, createHash } from "node:crypto";
const store = (globalThis[Symbol.for("mba.shared.direct.sessions")] ??= {
  sessions: new Map(),
  limits: new Map(),
});
const { sessions, limits } = store;
export function getSession(req, res) {
  const now = Date.now();
  for (const [id, s] of sessions) if (s.expires < now) sessions.delete(id);
  const match = String(req.headers.cookie || "").match(
    /(?:^|;\s*)mba_shared_direct_session=([a-f0-9]{64})(?:;|$)/,
  );
  let id = match?.[1],
    session = sessions.get(id);
  if (!session) {
    if (sessions.size >= 5000) throw new Error("SESSION_CAPACITY");
    id = randomBytes(32).toString("hex");
    session = {
      csrf: randomBytes(32).toString("hex"),
      expires: now + 1800000,
      lead: null,
      otp: null,
    };
    sessions.set(id, session);
    res.setHeader(
      "Set-Cookie",
      `mba_shared_direct_session=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=1800${(req.headers["x-forwarded-proto"] === "https" || Boolean(req.socket?.encrypted)) ? "; Secure" : ""}`,
    );
  }
  return session;
}
export function sameToken(a, b) {
  if (
    typeof a !== "string" ||
    typeof b !== "string" ||
    Buffer.byteLength(a) !== Buffer.byteLength(b)
  )
    return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}
export function rateLimit(req, action) {
  const now = Date.now();
  for (const [k, v] of limits) if (v.expires < now) limits.delete(k);
  const ip = req.socket?.remoteAddress || "unknown";
  const key = createHash("sha256")
    .update(ip + action)
    .digest("hex");
  if (!limits.has(key)) {
    if (limits.size >= 10000) return false;
    limits.set(key, { count: 0, expires: now + 600000 });
  }
  const entry = limits.get(key);
  entry.count++;
  return entry.count <= (action.includes("otp-check") ? 10 : 5);
}
export function otpHash(code, salt) {
  return createHash("sha256")
    .update(salt + code)
    .digest("hex");
}
