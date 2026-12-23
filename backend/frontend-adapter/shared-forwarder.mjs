import { createHash, randomBytes, randomUUID } from "node:crypto";
import {visitorHeaders} from './visitor-metadata.mjs';
const actions = new Set([
  "enquiry-form-submit",
  "popup-data-submit",
  "festive-form-submit",
  "otp-send",
  "otp-send-pop",
  "otp-check",
  "otp-check-pop",
  "followup-context",
  "lead-profile-submit",
  "referral-form-submit",
]);
function requestReference(token, kind, hash) {
  const bytes = createHash("sha256")
    .update(token + ":" + kind + ":" + hash)
    .digest();
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = bytes.subarray(0, 16).toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
export function createForwarder({
  getSession,
  sameToken,
  rateLimit,
  settings,
  getServiceToken = () => undefined,
  fetcher = fetch,
  logger = console.error,
  checkReady,
  trustedProxyCidrs = process.env.TRUSTED_PROXY_CIDRS || '',
}) {
  return async function handler(req, res) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const reply = (code, status, message, extra = {}) =>
      res.status(code).json({
        status,
        message,
        message_type: status ? "success" : "error",
        ...extra,
      });
    const action = String(req.query.action || "").replace(/\.php$/, "");
    if (!actions.has(action)) return reply(404, false, "Unknown form action.");
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return reply(405, false, "POST required.");
    }
    let origin;
    let stage = "configuration",
      upstreamStatus;
    try {
      origin = new URL(req.headers.origin);
      if (
        origin.host !== req.headers.host ||
        !["https:", "http:"].includes(origin.protocol)
      )
        throw Error();
    } catch {
      return reply(403, false, "Forbidden.");
    }
    if (req.headers["x-requested-with"] !== "XMLHttpRequest")
      return reply(403, false, "Forbidden.");
    const session = getSession(req, res),
      data = req.body;
    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      !sameToken(data.csrf_token, session.csrf)
    )
      return reply(403, false, "Form session expired. Refresh and try again.");
    if (!rateLimit(req, action))
      return reply(429, false, "Too many requests. Please wait.");
    if (session.busy)
      return reply(409, false, "A submission is already in progress.");
    session.busy = true;
    try {
      const base = new URL(settings.apiBaseUrl);
      if (
        base.protocol !== "https:" &&
        !(
          base.protocol === "http:" &&
          ["127.0.0.1", "localhost"].includes(base.hostname)
        )
      )
        throw Error();
      const serviceToken = getServiceToken();
      if (typeof serviceToken !== "string" || serviceToken.length < 32)
        return reply(
          503,
          false,
          "Submission service setup is pending. Please contact the site administrator.",
        );
      stage = "readiness";
      if (checkReady && !(await checkReady()))
        return reply(
          503,
          false,
          "The submission service is waking up. Your details have not been sent. Please wait a moment and retry.",
        );
      session.backendToken ||= randomBytes(32).toString("hex");
      const payload = { ...data };
      delete payload.csrf_token;
      // These values are derived from this request, never browser form assertions.
      for(const key of ['ip','device','os','visitor','visitor_ip','user_agent','visitor_ip_source','visitor_ip_trusted'])delete payload[key];
      const isFollowup = [
        "followup-context",
        "lead-profile-submit",
        "referral-form-submit",
      ].includes(action);
      if (isFollowup) {
        if (!session.submitted || !session.backendSubmission)
          return reply(403, false, "Complete the enquiry first.");
        payload.submission_id = session.backendSubmission;
        // Per-form request IDs survive retries without overwriting the parent enquiry.
        if (action !== "followup-context") {
          const hash = createHash("sha256")
            .update(JSON.stringify([action, Object.entries(payload).sort()]))
            .digest("hex");
          // Stable across restarts without an unbounded per-payload session map.
          payload.request_id =
            session.followupRequests?.[hash] ||
            requestReference(session.backendToken, "followup", hash);
        }
      } else if (!action.startsWith("otp-")) {
        const hash = createHash("sha256")
          .update(JSON.stringify([action, Object.entries(payload).sort()]))
          .digest("hex");
        if (session.payloadHash !== hash) {
          session.payloadHash = hash;
          session.requestId = requestReference(
            session.backendToken,
            "enquiry",
            hash,
          );
          session.backendSubmission = null;
          delete session.submitted;
          delete session.verified;
        }
        payload.request_id = session.requestId;
      } else payload.submission_id = session.backendSubmission;
      stage = "connection";
      const upstream = await fetcher(
        new URL(`/v1/campaigns/${settings.campaignId}/${action}`, base),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Origin: origin.origin,
            Authorization: `Bearer ${session.backendToken}`,
            "X-MBA-Service-Token": serviceToken,
            ...visitorHeaders(req,trustedProxyCidrs),
          },
          body: JSON.stringify(payload),
          redirect: "error",
          signal: AbortSignal.timeout(45000),
        },
      );
      upstreamStatus = upstream.status;
      stage = "response";
      const result = await upstream.json();
      if (result.submission_id)
        session.backendSubmission = result.submission_id;
      if (result.status && !action.startsWith("otp-") && !isFollowup)
        session.lead = data;
      if (result.status && result.completed) {
        session.submitted = true;
        // Only the server-controlled campaign's completed OTP flow sets this flag.
        session.verified = settings.otpRequired;
      }
      const extra =
        action === "followup-context" && result.status
          ? {
              seconds_remaining: result.seconds_remaining,
              profile_completed: result.profile_completed,
              profile_delivery: result.profile_delivery,
              referral_jobs: result.referral_jobs,
            }
          : {};
      return reply(
        upstream.status,
        Boolean(result.status),
        String(
          result.message ||
            (result.status ? "Ready." : "Unable to complete the request."),
        ),
        { ...extra,
          ...(action==='lead-profile-submit'&&result.status?{
            profile_saved:result.profile_saved===true,
            profile_delivery:['confirmed','processing','saved'].includes(result.profile_delivery)?result.profile_delivery:'saved',
          }:{}), completed: result.completed === true },
      );
    } catch (error) {
      const reference = randomUUID();
      logger(
        JSON.stringify({
          event: "backend_request_unavailable",
          reference,
          action,
          stage,
          upstream_status: upstreamStatus,
          code:
            error?.name === "TimeoutError"
              ? "TIMEOUT"
              : error?.name === "SyntaxError"
                ? "NON_JSON_RESPONSE"
                : "NETWORK_OR_RESPONSE_FAILURE",
        }),
      );
      return reply(
        503,
        false,
        "Submission status could not be confirmed. Retry the same details or contact support. Reference: " +
          reference,
      );
    } finally {
      session.busy = false;
    }
  };
}
