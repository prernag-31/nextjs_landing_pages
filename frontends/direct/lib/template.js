import {runtimeScriptsFor} from './tracking.mjs';
import { createHash } from "node:crypto";
import { getPageDefinition } from "./page-registry";
import { getSession } from "./session.mjs";
import site from "../config/site.mjs";

export function pageProps(ctx, page = "index") {
  // Boolean arguments remain supported for existing callers.
  const key = typeof page === "boolean" ? (page ? "thankyou" : "index") : page;
  const definition = getPageDefinition(key);
  const { metadata, body, consumeSubmittedLead } = definition;
  const session = getSession(ctx.req, ctx.res),
    q = ctx.query;
  const values = {
    CSRF: session.csrf,
    PAGE_URL: new URL(
      ctx.resolvedUrl || "/",
      (ctx.req.headers.host ? `${ctx.req.headers["x-forwarded-proto"] === "https" ? "https" : "http"}://${ctx.req.headers.host}` : null) || "http://127.0.0.1:3400",
    ).href,
    EMAIL_HASH: "",
    PHONE_HASH: "",
  };
  if (consumeSubmittedLead && session.submitted && session.lead) {
    values.EMAIL_HASH = createHash("sha256")
      .update(session.lead.email.trim().toLowerCase())
      .digest("hex");
    values.PHONE_HASH = createHash("sha256")
      .update(session.lead.phone)
      .digest("hex");
    session.lead = null;
    session.otp = null;
    session.verified = false;
    session.submitted = false;
  }
  const markupValues = { ...values };
  for (const [, name] of body.matchAll(/__QUERY_([a-z_]+)__/g))
    markupValues["QUERY_" + name] =
      typeof q[name] === "string"
        ? q[name].slice(0, 500)
        : name === "utm_source"
          ? q.fbclid
            ? "Facebook"
            : q.gclid
              ? "Google"
              : "Website"
          : "";
  ctx.res.setHeader("Cache-Control", "private, no-store");
  ctx.res.setHeader("X-Content-Type-Options", "nosniff");
  const runtimeScripts = scriptsFor(metadata, values);
  return {
    props: { markupValues, runtimeScripts, pageTitle: definition.title, submitted:!!session.submitted },
  };
}

function scriptsFor(metadata, values) {
  return runtimeScriptsFor(metadata, values, site);
}

export function staticPageProps() {
  const definition = getPageDefinition("index");
  const markupValues = {
    CSRF: "",
    PAGE_URL: "",
    EMAIL_HASH: "",
    PHONE_HASH: "",
    PAGE_READY: false,
  };
  for (const [, name] of definition.body.matchAll(/__QUERY_([a-z_]+)__/g))
    markupValues["QUERY_" + name] = "";
  return {
    props: {
      markupValues,
      runtimeScripts: scriptsFor(definition.metadata, markupValues),
      pageTitle: definition.title,
      needsPageContext: true,
    },
    revalidate: 300,
  };
}
