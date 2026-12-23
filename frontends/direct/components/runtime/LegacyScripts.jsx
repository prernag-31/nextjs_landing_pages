import { useEffect } from "react";
export default function LegacyScripts({ scripts }) {
  useEffect(() => {
    if (!scripts?.length || window.__mbaRuntimeStarted) return;
    window.__mbaRuntimeStarted = true;
    window.mbaReady = (fn) =>
      document.readyState === "loading"
        ? document.addEventListener("DOMContentLoaded", fn, { once: true })
        : fn();
    window.mbaLoaded = (fn) =>
      document.readyState === "complete"
        ? fn()
        : window.addEventListener("load", fn, { once: true });
    (async () => {
      for (const item of scripts) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.async = false;
          if (item.src) {
            script.src = item.src;
            script.onload = resolve;
            script.onerror = () =>
              reject(
                new Error("A page resource could not load. Refresh the page."),
              );
          } else script.textContent = item.body;
          document.body.appendChild(script);
          if (!item.src) resolve();
        });
      }
    })().catch((error) => {
      console.error(error.message);
      const warning = document.createElement("p");
      warning.setAttribute("role", "alert");
      warning.textContent = "Part of this page could not load. Please refresh the page.";
      document.body.appendChild(warning);
    });
  }, [scripts]);
  return null;
}
