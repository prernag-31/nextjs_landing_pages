import { getSession } from "./session.mjs";

export function landingValues(path, session, body, origin) {
  if (
    typeof path !== "string" ||
    path.length > 4096 ||
    !path.startsWith("/") ||
    path.startsWith("//") ||
    /[\x00-\x1f]/.test(path)
  )
    throw new Error("INVALID_PATH");
  const url = new URL(path, origin);
  if (url.pathname !== "/" || url.origin !== new URL(origin).origin)
    throw new Error("INVALID_PATH");
  const values = {
    CSRF: session.csrf,
    PAGE_URL: url.href,
    EMAIL_HASH: "",
    PHONE_HASH: "",
    PAGE_READY: true,
  };
  for (const [, name] of body.matchAll(/__QUERY_([a-z_]+)__/g)) {
    const entries = url.searchParams.getAll(name);
    values["QUERY_" + name] =
      entries.length === 1
        ? entries[0].slice(0, 500)
        : name === "utm_source"
          ? url.searchParams.has("fbclid")
            ? "Facebook"
            : url.searchParams.has("gclid")
              ? "Google"
              : "Website"
          : "";
  }
  return values;
}

export function createPageContextHandler(body, configuredOrigin) {
  return function handler(req, res) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Vary", "Cookie, Origin");
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return res.status(405).json({ message: "POST required." });
    }
    let allowed = false;
    try {
      const origin = new URL(req.headers.origin);
      allowed =
        origin.host === req.headers.host &&
        ["http:", "https:"].includes(origin.protocol);
    } catch {}
    if (!allowed || req.headers["x-requested-with"] !== "XMLHttpRequest")
      return res.status(403).json({ message: "Forbidden." });
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body) ||
      Object.keys(req.body).some((k) => k !== "path")
    )
      return res.status(400).json({ message: "Invalid page context." });
    const origin =
      configuredOrigin ||
      req.headers.origin ||
      "http://127.0.0.1:3300";
    // Validate before creating a session; no provider call or applicant record is made.
    try {
      landingValues(req.body.path, { csrf: "" }, body, origin);
    } catch {
      return res.status(400).json({ message: "Invalid page path." });
    }
    try {
      return res
        .status(200)
        .json(landingValues(req.body.path, getSession(req, res), body, origin));
    } catch {
      return res
        .status(503)
        .json({ message: "Form session unavailable. Please retry." });
    }
  };
}
