import {
  randomBytes,
  timingSafeEqual,
  createCipheriv,
  createDecipheriv,
  createHash,
} from "node:crypto";
import { campaigns } from "../config/campaigns.mjs";
const sessions = (globalThis[Symbol.for("university.sessions")] ||= new Map());
// Persist only workflow references, never applicant fields, in an authenticated encrypted cookie.
export function createSessionManager({
  store = sessions,
  secretFor = (id) => process.env[campaigns[id]?.tokenEnv],
  clock = Date.now,
} = {}) {
  return function getSession(req, res, campaign, { commitImmediately = false } = {}) {
    const now = clock();
    for (const [id, s] of store) if (s.expires < now) store.delete(id);
    const name = "university_" + campaign.replaceAll("-", "_");
    let id = String(req.headers.cookie || "").match(
      new RegExp("(?:^|;\\s*)" + name + "=([a-f0-9]{64})(?:;|$)"),
    )?.[1];
    const secret = secretFor(campaign);
    const key =
      typeof secret === "string" && secret.length >= 32
        ? createHash("sha256")
            .update("university-session-v1:" + campaign + ":" + secret)
            .digest()
        : null;
    let session = store.get(campaign + ":" + id);
    if (!session && key && id) {
      const encoded = String(req.headers.cookie || "").match(
        new RegExp(
          "(?:^|;\\s*)" + name + "_state=([A-Za-z0-9_-]{50,3800})(?:;|$)",
        ),
      )?.[1];
      try {
        const bytes = Buffer.from(encoded || "", "base64url");
        const decipher = createDecipheriv(
          "aes-256-gcm",
          key,
          bytes.subarray(0, 12),
        );
        decipher.setAAD(Buffer.from(campaign + ":" + id));
        decipher.setAuthTag(bytes.subarray(12, 28));
        const saved = JSON.parse(
          Buffer.concat([
            decipher.update(bytes.subarray(28)),
            decipher.final(),
          ]).toString(),
        );
        if (
          saved.expires > now &&
          saved.expires <= now + 1800000 &&
          /^[a-f0-9]{64}$/.test(saved.csrf)
        )
          session = saved;
      } catch {
        /* Invalid, expired or rotated-key cookies start a new session. */
      }
    }
    if (!session) {
      if (store.size >= 5000) throw Error("SESSION_CAPACITY");
      id = randomBytes(32).toString("hex");
      session = {
        csrf: randomBytes(32).toString("hex"),
        backendToken: randomBytes(32).toString("hex"),
        expires: now + 1800000,
      };
    }
    store.set(campaign + ":" + id, session);
    let committed = false;
    const commit = () => {
      if (committed || res.headersSent) return;
      committed = true;
      const attrs = `; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.max(0, Math.floor((session.expires - clock()) / 1000))}${req.headers["x-forwarded-proto"] === "https" || req.socket?.encrypted ? "; Secure" : ""}`;
      const cookies = [`${name}=${id}${attrs}`];
      if (key) {
        const saved = Object.fromEntries(
          [
            "csrf",
            "expires",
            "backendToken",
            "backendSubmission",
            "submitted",
            "verified",
            "requestId",
            "payloadHash",
          ]
            .filter((k) => session[k] !== undefined)
            .map((k) => [k, session[k]]),
        );
        saved.followupRequests = Object.fromEntries(
          Object.entries(session.followupRequests || {}).slice(-8),
        );
        const iv = randomBytes(12),
          cipher = createCipheriv("aes-256-gcm", key, iv);
        cipher.setAAD(Buffer.from(campaign + ":" + id));
        const encrypted = Buffer.concat([
          cipher.update(JSON.stringify(saved)),
          cipher.final(),
        ]);
        cookies.push(
          `${name}_state=${Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64url")}${attrs}`,
        );
      }
      const previous = res.getHeader?.("Set-Cookie");
      res.setHeader("Set-Cookie", [
        ...(Array.isArray(previous) ? previous : previous ? [previous] : []),
        ...cookies,
      ]);
    };
    for (const method of ["writeHead", "end"])
      if (typeof res[method] === "function") {
        const original = res[method];
        res[method] = function (...args) {
          commit();
          return original.apply(this, args);
        };
      }
    // Lightweight test responses do not implement the Node response lifecycle.
    if (commitImmediately || (!res.end && !res.writeHead)) commit();
    return session;
  };
}
export const getSession = createSessionManager();
export function canViewThankyou(session, campaign) {
  return session.submitted === true && Boolean(session.backendSubmission) &&
    (!campaign.otpRequired || session.verified === true);
}
export function campaignSuccessEvent(session, campaign, campaignId) {
  if (!canViewThankyou(session, campaign)) return null;
  const id = createHash("sha256").update(`mba-success-v1:${campaignId}:${session.backendSubmission}`).digest("hex");
  return { event: "mba_campaign_success", event_id: id, transaction_id: id,
    campaign_id: campaignId, university: campaign.university, program: campaign.program,
    variant: campaign.otpRequired ? "otp" : "nonotp", otp_verified: campaign.otpRequired };
}
export function sameToken(a, b) {
  return (
    typeof a === "string" &&
    typeof b === "string" &&
    Buffer.byteLength(a) === Buffer.byteLength(b) &&
    timingSafeEqual(Buffer.from(a), Buffer.from(b))
  );
}
const limits = new Map();
export function rateLimit(req, action) {
  const now = Date.now();
  for (const [k, r] of limits) if (r.until < now) limits.delete(k);
  const key = (req.socket?.remoteAddress || "unknown") + action;
  const r = limits.get(key) || { count: 0, until: now + 600000 };
  if (limits.size >= 10000 && !limits.has(key)) return false;
  limits.set(key, r);
  return ++r.count <= 30;
}
