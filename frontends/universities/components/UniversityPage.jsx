import {visitorMessage,visitorMessages} from '../../shared/visitor-messages.mjs';
import { useEffect, useState, memo, useMemo, useRef } from "react";
import Head from "next/head";
import parse, { attributesToProps, domToReact } from "html-react-parser";
import dynamic from "next/dynamic";
const FollowupForms = dynamic(() => import("../../shared/FollowupForms.jsx"));
import LegacyScripts from "../../otp/components/runtime/LegacyScripts.jsx";
import { renderValues } from "../lib/presentation.mjs";
import TemplatePage from "../../otp/components/page/TemplatePage.mjs";
import { createNativeSections as nativeOtp } from "../../otp/components/page/NativeSections.mjs";
import { createNativeSections as nativeDirect } from "../../direct/components/page/NativeSections.mjs";
import cities from "../../shared/cities.json";
import { emitCampaignSuccess } from "../lib/campaign-success.mjs";
import {showFormFeedback, validateLead} from '../lib/form-feedback.mjs';
import {installFormPopupPolicy} from '../lib/popup-dismissal.mjs';
const NativePage = memo(TemplatePage);

// Components receive presentation configuration; neither variants nor universities copy handlers.
export const ContentSection = memo(function ContentSection({
  html,
  values,
  ready = true,
  eager = false,
}) {
  const options = {
    replace(node) {
      if (node.type !== "tag") return;
      if (node.name === "form")
        return (
          <form
            {...attributesToProps(node.attribs)}
            inert={!ready ? true : undefined}
          >
            {domToReact(node.children, options)}
          </form>
        );
      if (
        node.name === "select" &&
        node.attribs["data-apply-field"] === "location"
      )
        return cities.length ? (
          <select {...attributesToProps(node.attribs)} defaultValue="">
            <option value="">Select City</option>
            {cities.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        ) : (
          <input
            {...attributesToProps(node.attribs)}
            type="text"
            placeholder="Enter your city"
            aria-label="Location (City)"
            maxLength={100}
          />
        );
      // Translate only audited legacy UI actions. Never evaluate imported handler text.
      const action = /^(openBrochurePopup|closeBrochurePopup)\(\)\s*;?$/.exec(
        node.attribs?.onclick || "",
      )?.[1];
      if (action) {
        const props = attributesToProps(node.attribs);
        delete props.onclick;
        return (
          <node.name
            {...props}
            onClick={(event) => {
              event.preventDefault();
              if (typeof window[action] === "function") window[action]();
            }}
          >
            {domToReact(node.children, options)}
          </node.name>
        );
      }
      if (
        ["input", "select", "textarea"].includes(node.name) &&
        !node.attribs["aria-label"] &&
        node.attribs.placeholder
      )
        node.attribs["aria-label"] = node.attribs.placeholder;
      if (node.name === "img")
        return (
          <img
            {...attributesToProps(node.attribs)}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
          />
        );
      if (node.attribs["data-tabs"]) {
        const props = attributesToProps(node.attribs),
          target = node.attribs["data-tabs"];
        return (
          <node.name
            {...props}
            role="button"
            tabIndex={0}
            aria-controls={target}
            aria-expanded="false"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.currentTarget.click();
              }
            }}
            onClick={(e) => {
              const panel = document.getElementById(target);
              e.currentTarget.setAttribute(
                "aria-expanded",
                String(panel?.style.display === "block"),
              );
            }}
          >
            {domToReact(node.children, options)}
          </node.name>
        );
      }
    },
  };
  return <>{parse(renderValues(html, values), options)}</>;
});
export const Header = ContentSection,
  Hero = ContentSection,
  FAQ = ContentSection,
  Footer = ContentSection;
function OtpDialog({
  busy,
  code,
  setCode,
  onVerify,
  onResend,
  onClose,
  remaining,
  message,
  accent,
}) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="university-otp"
      aria-labelledby="otp-title"
      aria-describedby="otp-description"
      onCancel={(e) => {
        e.preventDefault();
      }}
      style={{ "--followup-accent": accent }}
    >
      <button className="university-otp-close" type="button" aria-label="Close OTP dialog" disabled={busy} onClick={onClose}>×</button>
      <h2 id="otp-title">Verify your phone</h2>
      <p id="otp-description">Enter the 5-digit code sent to your phone.</p>
      <form onSubmit={onVerify} aria-busy={busy}>
        <label>
          Enter 5-digit OTP
          <input
            autoFocus
            aria-describedby="otp-feedback"
            autoComplete="one-time-code"
            inputMode="numeric"
            pattern="[0-9]{5}"
            maxLength={5}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
        </label>
        <p id="otp-feedback" className="university-otp-feedback" role="status" aria-live="polite">{message}</p>
        <button disabled={busy} type="submit">
          Verify OTP
        </button>
        <button
          disabled={busy || remaining > 0}
          type="button"
          onClick={onResend}
        >
          Resend{remaining > 0 ? ` (${remaining}s)` : ""}
        </button>
      </form>
    </dialog>
  );
}

export default function UniversityPage({
  page,
  campaign,
  campaignId,
  values: initialValues,
  thankyou,
  submitted,
  successEvent = null,
  needsPageContext = false,
}) {
  const [context, setContext] = useState(null),
    [contextError, setContextError] = useState(""),
    [serviceReady, setServiceReady] = useState(!needsPageContext),
    [attempt, setAttempt] = useState(0);
  const values = context || initialValues,
    ready = !needsPageContext || Boolean(context);
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [otp, setOtp] = useState(null),
    [code, setCode] = useState(""),
    [resendAt, setResendAt] = useState(0),
    [now, setNow] = useState(Date.now());
  const api = `/api/campaigns/${campaignId}`;
  useEffect(() => {
    if (!thankyou) return installFormPopupPolicy(document);
  }, [campaignId, thankyou]);
  useEffect(() => {
    if (campaign.formSchema !== "comparison" || thankyou) return;
    const send = async (data, selected) => {
      if (!ready || !serviceReady) throw Error("Please wait a moment while the form gets ready.");
      if (data.terms !== "yes") throw Error("Please accept the Terms and Conditions.");
      const result = await request("enquiry-form-submit", {
        ...data, selected_universities: JSON.stringify(selected), university: "",
        page_url: values.PAGE_URL,
      });
      if (!result.completed) throw Error("We could not confirm your request. Please contact us for help.");
      window.location.assign(campaign.path + "/thankyou");
    };
    window.mbaSubmitComparison = send;
    return () => { if (window.mbaSubmitComparison === send) delete window.mbaSubmitComparison; };
  }, [campaignId, campaign.formSchema, thankyou, ready, serviceReady, values.CSRF]);
  useEffect(() => {
    if (thankyou && submitted && successEvent)
      void emitCampaignSuccess(successEvent, window);
  }, [thankyou, submitted, successEvent]);
  const nativeComponents = useMemo(
    () =>
      page.nativeContent
        ? (campaign.otpRequired ? nativeOtp : nativeDirect)(
            page.nativeContent,
            thankyou ? "thankyou" : "landing",
          )
        : null,
    [page, campaign.otpRequired, thankyou],
  );
  useEffect(() => {
    if (!needsPageContext) return;
    const controller = new AbortController();
    let active = true;
    let retry;
    const began = Date.now();
    setContextError("");
    setServiceReady(false);
    async function initialize() {
      try {
        const response = await fetch(`${api}/context`, {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
            "X-Requested-With": "XMLHttpRequest",
          },
          body: JSON.stringify({
            path: window.location.pathname + window.location.search,
          }),
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(10000),
          ]),
        });
        if (!response.ok) throw Error();
        const v = await response.json();
        if (!/^[a-f0-9]{64}$/.test(v.CSRF || "") || v.PAGE_READY !== true)
          throw Error();
        if (!active) return;
        setContext((current) => current || v);
        setServiceReady(v.SERVICE_READY === true);
        if (v.CAMPAIGN_CONFIGURED === false) {
          setContextError("This form is temporarily unavailable. Please try again later.");
          return;
        }
        if (v.SERVICE_READY === true) {
          setContextError("");
          return;
        }
        setContextError(
          "Please wait a moment while the form gets ready.",
        );
        if (Date.now() - began < 120000) retry = setTimeout(initialize, 5000);
      } catch {
        if (active) {
          setContextError(
            "Please refresh the page to load the form.",
          );
          if (Date.now() - began < 120000) retry = setTimeout(initialize, 5000);
        }
      }
    }
    void initialize();
    return () => {
      active = false;
      clearTimeout(retry);
      controller.abort();
    };
  }, [campaignId, needsPageContext, attempt]);
  useEffect(() => {
    if (!otp) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [otp]);
  async function request(action, payload) {
    const r = await fetch(`${api}/${action}`, {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
      },
      body: JSON.stringify({ ...payload, csrf_token: values.CSRF }),
    });
    const result = await r.json();
    if (!r.ok || !result.status)
      throw Error(
        visitorMessage(result.message),
      );
    return result;
  }
  async function submit(event) {
    if (campaign.university !== "bvdu" && (!ready || !serviceReady)) {
      event.preventDefault();
      event.stopPropagation();
      showFormFeedback(event.target, "Please wait a moment. Your details are still in the form.");
      return;
    }
    // Amrita retains its established form scripts and validation without interception.
    if (campaign.university !== "bvdu") return;
    event.preventDefault();
    event.stopPropagation();
    if (busy) return;
    const form = event.target;
    const value = (...selectors) => {
      for (const selector of selectors) {
        const e = form.querySelector(selector);
        if (e)
          return e.type === "checkbox"
            ? e.checked
              ? "yes"
              : "no"
            : e.value.trim();
      }
      return "";
    };
    const popup = !form.matches("[data-apply-fields]");
    const name = value(
      '[data-apply-field="firstName"]',
      '[name="name"]',
      "#popup-name",
      "#firstName",
      'input[placeholder*="Name"]',
    );
    const data = {
      ...Object.fromEntries(new FormData(form)),
      fname: name,
      name,
      phone: value(
        '[data-apply-field="phone"]',
        '[name="phone"]',
        'input[type="tel"]',
      ),
      email: value(
        '[data-apply-field="email"]',
        '[name="email"]',
        'input[type="email"]',
      ),
      terms: value(
        '[data-apply-field="terms"]',
        '[name="terms"]',
        'input[type="checkbox"]',
      ),
      page_url: values.PAGE_URL,
      location: value('[data-apply-field="location"]', '[name="location"]'),
    };
    const invalid = validateLead(data);
    if (invalid) {
      showFormFeedback(form, invalid.message, invalid.field);
      return;
    }
    if (!ready || !serviceReady) {
      showFormFeedback(form, "Please wait a moment. Your details are still in the form.");
      return;
    }
    setBusy(true);
    setMessage("");
    showFormFeedback(form, "Submitting…", null, false);
    try {
      await request(popup ? "popup-data-submit" : "enquiry-form-submit", data);
      if (campaign.otpRequired) {
        showFormFeedback(form, "");
        setOtp({ popup });
        setCode("");
        setResendAt(Date.now() + 60000);
        setMessage("Enter the code sent to your phone.");
      } else window.location.assign(campaign.path + "/thankyou");
    } catch (error) {
      showFormFeedback(form, visitorMessage(error.message));
    } finally {
      setBusy(false);
    }
  }
  async function verify(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await request(otp.popup ? "otp-check-pop" : "otp-check", { otp: code });
      window.location.assign(campaign.path + "/thankyou");
    } catch (error) {
      setMessage(visitorMessage(error.message));
    } finally {
      setBusy(false);
    }
  }
  async function resend() {
    if (busy || Date.now() < resendAt) return;
    setBusy(true);
    try {
      const r = await request(otp.popup ? "otp-send-pop" : "otp-send", {});
      setMessage(visitorMessage(r.message));
      setResendAt(Date.now() + 60000);
    } catch (error) {
      setMessage(visitorMessage(error.message));
    } finally {
      setBusy(false);
    }
  }
  const head = page.head.replace(/<title[^>]*>[\s\S]*?<\/title>/gi, "");
  return (
    <>
      <Head>
        {parse(head)}
        <title>
          {campaign.title || (campaign.university === "bvdu"
            ? "Bharati Vidyapeeth Online MBA"
            : "Amrita University Online MBA")}
          {thankyou ? " — Thank you" : ""}
        </title>
      </Head>
      <div
        className={"university-" + campaign.university}
        onSubmitCapture={!thankyou ? submit : undefined}
        style={{ display: "contents" }}
      >
        {thankyou && campaign.university === "bvdu" ? (
          <FollowupForms
            api={api}
            csrf={values.CSRF}
            submitted={submitted}
            template={renderValues(page.body, values)}
            accent={campaign.accent}
            university={campaign.universityName}
            preset={campaign.profilePreset}
            referral={campaign.referral}
            homeHref={campaign.path}
            brochureUrl={campaign.brochureUrl}
          />
        ) : nativeComponents ? (
          <NativePage
            sections={page.sections}
            values={values}
            components={nativeComponents}
          />
        ) : (
          (page.sections || [{ key: "content", html: page.body }]).map(
            (section) => {
              const Component = section.key.includes("header")
                ? Header
                : section.key.includes("hero")
                  ? Hero
                  : section.key.includes("faq")
                    ? FAQ
                    : section.key.includes("footer")
                      ? Footer
                      : ContentSection;
              return (
                <Component
                  key={section.key}
                  html={section.html}
                  values={values}
                  ready={ready}
                  eager={
                    section.key.includes("hero") ||
                    section.key.includes("header")
                  }
                />
              );
            },
          )
        )}
      </div>
      {thankyou && campaign.university === "amrita" && (
        <FollowupForms
          api={api}
          csrf={values.CSRF}
          submitted={submitted}
          accent={campaign.accent}
          university="Amrita University"
          preset={campaign.profilePreset}
          referral={campaign.referral}
        />
      )}
      {message && !otp && campaign.university !== "bvdu" && (
        <p className="university-message" role="status" aria-live="polite">
          {message}
        </p>
      )}
      {otp && (
        <OtpDialog
          busy={busy}
          code={code}
          setCode={setCode}
          onVerify={verify}
          onResend={resend}
          onClose={() => setOtp(null)}
          remaining={Math.max(0, Math.ceil((resendAt - now) / 1000))}
          message={message}
          accent={campaign.accent}
        />
      )}
      {contextError && (
        <p className="university-message" role="alert">
          {contextError}{" "}
          <button onClick={() => setAttempt((n) => n + 1)}>Retry</button>
        </p>
      )}
      {ready && <LegacyScripts scripts={page.scripts} />}
    </>
  );
}
