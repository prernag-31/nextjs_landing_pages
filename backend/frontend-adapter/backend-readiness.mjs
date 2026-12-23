// Only GET readiness is retried by the page; applicant POSTs are never replayed automatically.
export function createBackendReadiness({
  fetcher = fetch,
  clock = Date.now,
} = {}) {
  const checks = new Map();
  return async function ready(base) {
    const url = new URL(base);
    if (
      url.protocol !== "https:" &&
      !(
        url.protocol === "http:" &&
        ["127.0.0.1", "localhost"].includes(url.hostname)
      )
    )
      return false;
    const entry = checks.get(url.origin);
    if (entry?.promise) return entry.promise;
    if (entry?.until > clock()) return entry.ready;
    const current = {};
    checks.set(url.origin, current);
    current.promise = Promise.resolve().then(async () => {
      try {
        const response = await fetcher(new URL("/ready", url), {
          method: "GET",
          redirect: "error",
          signal: AbortSignal.timeout(6000),
        });
        current.ready =
          response.ok &&
          (response.headers.get("content-type") || "").includes(
            "application/json",
          ) &&
          (await response.json()).status === "configured";
      } catch {
        current.ready = false;
      }
      current.until = clock() + (current.ready ? 10000 : 1000);
      current.promise = null;
      return current.ready;
    });
    return current.promise;
  };
}
export const backendReady = createBackendReadiness();
