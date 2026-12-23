import { useEffect, useState } from "react";
import LegacyScripts from "./LegacyScripts";

// ISR holds public content only. Session/attribution values arrive through a private request.
export default function SessionPage({ Component, pageProps }) {
  const [context, setContext] = useState(null),
    [failed, setFailed] = useState(false),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setFailed(false);
    const timer = setTimeout(() => controller.abort(), 10000);
    fetch("/api/page-context", {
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
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const value = await response.json();
        if (
          !/^[a-f0-9]{64}$/.test(value.CSRF) ||
          value.PAGE_READY !== true ||
          typeof value.PAGE_URL !== "string"
        )
          throw new Error();
        if (active) setContext(value);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => clearTimeout(timer));
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [retry]);
  return (
    <>
      <Component
        {...pageProps}
        markupValues={context || pageProps.markupValues}
      />
      {!context && (
        <div
          role={failed ? "alert" : "status"}
          className={failed ? "mba-session-error" : "sr-only"}
        >
          {failed
            ? "Forms could not initialize. Your details have not been submitted."
            : "Preparing secure forms…"}
          {failed && (
            <button type="button" onClick={() => setRetry((n) => n + 1)}>
              Retry secure forms
            </button>
          )}
        </div>
      )}
      {context && <LegacyScripts scripts={pageProps.runtimeScripts} />}
    </>
  );
}
