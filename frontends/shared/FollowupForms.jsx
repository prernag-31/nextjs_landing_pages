import {visitorMessage} from './visitor-messages.mjs';
import { useEffect, useRef, useState } from "react";
import parse, { attributesToProps, domToReact } from "html-react-parser";
import { profileSchema } from "../../contracts/profiles.mjs";
import { profileTimerState, profileConfirmation } from "./profile-timer.mjs";
export function ProfileTimer(props) {
  const timer = profileTimerState(props);
  return <div className={`profile-timer-badge is-${timer.state}`} role="timer" aria-label={`${timer.title}: ${timer.label}`}>
    <span className="profile-timer-ring" style={{ "--timer-progress": `${Math.max(0, Math.min(60, props.seconds)) * 6}deg` }} aria-hidden="true"><b>{timer.label}</b></span>
    <span className="profile-timer-copy"><strong>{timer.title}</strong><small>{timer.detail}</small></span>
  </div>;
}
export function ProfileFields({ preset = "standard", disabled = false }) {
  return (
    <>
      {profileSchema(preset).fields.map((field) => (
        <fieldset key={field.name} disabled={disabled}>
          <legend>
            {field.label}
            {field.required && <span className="req"> *</span>}
          </legend>
          <div className="options">
            {field.options.map((option) => (
              <label key={option} className="opt">
                <input
                  type="radio"
                  name={field.name}
                  value={option}
                  required={field.required}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </>
  );
}
export function ReferralPanel({
  onSubmit,
  disabled,
  message,
  success,
  onReset,
  university,
  appearance = "default",
  accent = "#B60649",
  config = {},
}) {
  return (
    <aside
      className={appearance === "bvdu" ? "refer" : "mba-referral"}
      style={{ "--followup-accent": accent }}
      aria-labelledby="refer-title"
    >
      <div className="refer-inner">
        <div className="refer-top">
          <span className="pill">Refer &amp; Earn</span>
          {config.counter && <span className="count">{config.counter}</span>}
        </div>
        <h2 id="refer-title">
          {config.title || "Know someone who may be interested? Refer them."}
        </h2>
        {config.rewardAmount && (
          <div className="earn">
            <span className="amt">{config.rewardAmount}</span>
            <span className="txt">
              <b>{config.rewardTitle || "Referral rewards"}</b>
              <small>{config.rewardTerms}</small>
            </span>
          </div>
        )}
        <p className="intro">
          Share their details and we’ll help them explore the same program.
        </p>
        <ol className="referral-steps" aria-label="Referral process">
          <li>
            <span>1</span>You refer
          </li>
          <li>
            <span>2</span>They enrol
          </li>
        </ol>
        <div className={`card${success ? " sent" : ""}`} id="referCard">
          <form id="referForm" onSubmit={onSubmit} hidden={success}>
            <fieldset
              disabled={disabled}
              style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}
            >
              <div className="grid">
                <div className="field">
                  <label htmlFor="referral-name">Referral name</label>
                  <input
                    id="referral-name"
                    className="input"
                    name="referral_name"
                    placeholder="Their full name"
                    required
                    maxLength={100}
                  />
                </div>
                <div className="field">
                  <label htmlFor="referral-mobile">Mobile number</label>
                  <div className="phone">
                    <span className="cc">+91</span>
                    <input
                      id="referral-mobile"
                      className="input"
                      name="referral_mobile"
                      inputMode="tel"
                      pattern="[0-9]{10}"
                      maxLength={10}
                      placeholder="10-digit number"
                      required
                    />
                  </div>
                </div>
                <div className="field" style={{ gridColumn: "1/-1" }}>
                  <label htmlFor="referral-email">Email ID</label>
                  <input
                    id="referral-email"
                    className="input"
                    name="referral_email"
                    type="email"
                    placeholder="name@example.com"
                    required
                    maxLength={254}
                  />
                </div>
              </div>
              <fieldset className="rel">
                <legend className="lbl">
                  Relationship with referral{" "}
                  <small className="optional">optional</small>
                </legend>
                <div className="options">
                  {["Friend", "Colleague", "Family", "Other"].map((value) => (
                    <label key={value} className="opt">
                      <input type="radio" name="ref_relation" value={value} />
                      <span>{value}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="consent">
                <input type="checkbox" name="fld_terms" value="Yes" required />I
                have informed them, and they are happy to hear from {university}{" "}
                about this program.
              </label>
              <button className="btn btn-gold" type="submit">
                Submit referral
              </button>
            </fieldset>
            <p role="status" aria-live="polite">
              {message}
            </p>
          </form>
          {success && (
            <div className="refer-done" role="status">
              <h3>Referral submitted</h3>
              <p>
                We’ll reach out to them and mention that you recommended us.
              </p>
              <button
                className="btn btn-outline"
                type="button"
                onClick={onReset}
              >
                Refer someone else
              </button>
            </div>
          )}
        </div>
        <p className="intro">
          We’ll only contact them about this program and let them know you
          recommended it.
        </p>
      </div>
    </aside>
  );
}
// One workflow component for both universities and verification policies.
export default function FollowupForms({
  api = "/process",
  csrf,
  submitted,
  template,
  accent = "#B60649",
  university = "the university",
  preset = "standard",
  referral = {},
  homeHref = "/",
  brochureUrl = "",
}) {
  const [referralDone, setReferralDone] = useState(false);
  const [seconds, setSeconds] = useState(0),
    [completed, setCompleted] = useState(false),
    [profileDelivery, setProfileDelivery] = useState('saved'),
    [busy, setBusy] = useState(""),
    [messages, setMessages] = useState({}),
    [ready, setReady] = useState(false),
    started = useRef(false),
    expiresAt = useRef(0);
  async function request(action, data = {}) {
    const response = await fetch(`${api}/${action}`, {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
      },
      body: JSON.stringify({ ...data, csrf_token: csrf }),
      signal: AbortSignal.timeout(45000),
    });
    const result = await response.json();
    if (!response.ok || !result.status)
      throw Error(visitorMessage(result.message));
    return result;
  }
  useEffect(() => {
    if (!submitted || started.current) return;
    started.current = true;
    let active = true;
    request("followup-context")
      .then((result) => {
        if (active) {
          expiresAt.current = Date.now() + result.seconds_remaining * 1000;
          setSeconds(result.seconds_remaining);
          setCompleted(result.profile_completed);
          setProfileDelivery(result.profile_delivery||'saved');
          setReady(true);
        }
      })
      .catch((error) => {
        if (active) setMessages({ profile: visitorMessage(error.message) });
      });
    return () => {
      active = false;
    };
  }, [submitted]);
  useEffect(() => {
    if (!ready) return;
    const update = () =>
      setSeconds(
        Math.max(0, Math.ceil((expiresAt.current - Date.now()) / 1000)),
      );
    const timer = setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [ready]);
  async function submit(event, kind) {
    event.preventDefault();
    event.stopPropagation();
    if (busy) return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    const payload =
      kind === "profile"
        ? Object.fromEntries(
            profileSchema(preset).fields.map((field) => [
              field.name,
              data[field.name],
            ]),
          )
        : {
            referral_name: data.referral_name || data.name,
            referral_mobile: data.referral_mobile || data.phone,
            referral_email: data.referral_email || data.email,
            ref_relation: data.ref_relation || data.rel || "",
            fld_terms: data.fld_terms,
            page_url: window.location.origin + window.location.pathname,
          };
    setBusy(kind);
    setMessages((m) => ({ ...m, [kind]: "Saving…" }));
    try {
      const result = await request(
        kind === "profile" ? "lead-profile-submit" : "referral-form-submit",
        payload,
      );
      setMessages((m) => ({ ...m, [kind]: kind === "referral" ? "Thank you. Your referral details have been received." : visitorMessage(result.message) }));
      if (kind === "profile") {
        setProfileDelivery(result.profile_delivery||'saved');
        setCompleted(true);
      }
      else {
        form.reset();
        setReferralDone(true);
      }
    } catch (error) {
      setMessages((m) => ({ ...m, [kind]: visitorMessage(error.message) }));
    } finally {
      setBusy("");
    }
  }
  const available = ready && seconds > 0 && !completed;
  const profileMessage=profileConfirmation(profileDelivery);
  const timer = <ProfileTimer submitted={submitted} ready={ready} completed={completed} seconds={seconds} delivery={profileDelivery} />;
  const notice = completed
    ? "Your profile details have already been submitted."
    : !submitted
      ? "Submit an enquiry first to access these forms."
      : !ready
        ? "Preparing follow-up forms…"
        : seconds <= 0
          ? "The profile completion window has ended."
          : `${seconds}s remaining`;
  const msg = (kind) => (
    <p role="status" aria-live="polite">
      {kind === "profile" && completed ? profileMessage : messages[kind]}
    </p>
  );
  const panel = (appearance) => (
    <ReferralPanel
      appearance={appearance}
      onSubmit={(e) => submit(e, "referral")}
      disabled={!ready || Boolean(busy)}
      message={messages.referral}
      success={referralDone}
      onReset={() => {
        setReferralDone(false);
        setMessages((m) => ({ ...m, referral: "" }));
      }}
      university={university}
      accent={accent}
      config={referral}
    />
  );
  if (template) {
    const config = {
      replace(node) {
        if (node.type !== "tag") return;
        if (node.name === "a") {
          const text = node.children
            .filter((c) => c.type === "text")
            .map((c) => c.data)
            .join("");
          if (text.includes("Back to Home"))
            return (
              <a {...attributesToProps(node.attribs)} href={homeHref}>
                {domToReact(node.children, config)}
              </a>
            );
          if (text.includes("Download Brochure"))
            return (
              <a
                {...attributesToProps(node.attribs)}
                href={brochureUrl || undefined}
                aria-disabled={!brochureUrl}
                onClick={
                  !brochureUrl
                    ? (e) => {
                        e.preventDefault();
                        setMessages((m) => ({
                          ...m,
                          profile:
                            "The brochure is currently unavailable. Please contact us for a copy.",
                        }));
                      }
                    : undefined
                }
              >
                {domToReact(node.children, config)}
              </a>
            );
        }
        if (
          node.name === "aside" &&
          node.attribs?.class?.split(" ").includes("refer")
        )
          return panel("bvdu");
        if (
          node.name === "fieldset" &&
          node.parent?.attribs?.id === "profileForm"
        ) {
          const first = node.parent.children.find(
            (child) => child.name === "fieldset",
          );
          return node === first ? (
            <ProfileFields
              preset={preset}
              disabled={!available || Boolean(busy)}
            />
          ) : (
            <></>
          );
        }
        if (node.attribs?.id === "ptimerBox") return timer;
        if (node.attribs?.class?.split(" ").includes("p-expired")) return <></>;
        if (node.attribs?.id === "profileUnavailableMessage")
          return <p {...attributesToProps(node.attribs)}>{notice}</p>;
        if (
          node.name === "form" &&
          ["profileForm", "referForm"].includes(node.attribs?.id)
        ) {
          const kind =
            node.attribs.id === "profileForm" ? "profile" : "referral";
          return (
            <form
              {...attributesToProps(node.attribs)}
              onSubmit={(e) => submit(e, kind)}
            >
              <fieldset
                disabled={
                  Boolean(busy) || (kind === "profile" ? !available : !ready)
                }
                style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}
              >
                {domToReact(node.children, config)}
              </fieldset>
              {!(kind === "profile" && completed) && msg(kind)}
              {kind === "profile" && !completed && <p role="status">{notice}</p>}
            </form>
          );
        }
        if (node.name === "button" && node.attribs?.id === "profileSubmit")
          return (
            <span className="profile-save-actions"><button
              {...attributesToProps(node.attribs)}
              disabled={!available || Boolean(busy)}
            >
              Save my details
            </button>{completed && <span className="profile-save-success" role="status">{profileMessage}</span>}</span>
          );
        if (node.name === "input" && node.attribs?.name === "fld_terms")
          return (
            <input
              {...attributesToProps(node.attribs)}
              defaultChecked={false}
              checked={undefined}
            />
          );
      },
    };
    return <>{parse(template, config)}</>;
  }
  return (
    <section className="mba-followups" style={{ "--followup-accent": accent }}>
      <section
        className="mba-profile-card"
        aria-labelledby="followup-profile-title"
      >
        <h2 id="followup-profile-title">Complete your profile</h2>
        {timer}
        {!completed && <p className="mba-profile-status" role="status">
          {notice}
        </p>}
        <form
          className="mba-profile-form"
          onSubmit={(e) => submit(e, "profile")}
        >
          <fieldset disabled={!available || Boolean(busy)}>
            <ProfileFields
              preset={preset}
              disabled={!available || Boolean(busy)}
            />
          </fieldset>
          <div className="profile-save-actions"><button type="submit" disabled={!available || Boolean(busy)}>Save my details</button>
          {completed && <span className="profile-save-success" role="status">{profileMessage}</span>}</div>
          {!completed && msg("profile")}
        </form>
      </section>
      {panel("default")}
    </section>
  );
}
