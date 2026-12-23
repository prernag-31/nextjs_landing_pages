export const bvduOtpHostname = "nextjsuat.jaro.in";
export const bvduOtpOrigin = `https://${bvduOtpHostname}`;
export const bvduOtpPath = "/bvdu/mba/otp";

// Restrict only this registered custom hostname; existing hosts keep their routes.
export function customHostAllows(host, pathname) {
  const hostname = String(host).toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
  // Dedicated local package restricts every hostname to BVDU OTP.
  const dataPath = /^\/_next\/data\/[^/]+(\/.*)\.json$/.exec(pathname);
  const path = dataPath ? dataPath[1] : pathname;
  return path === "/" || path === bvduOtpPath || path === `${bvduOtpPath}/thankyou` ||
    path === "/api/health" || path === "/api/readiness" || path.startsWith("/api/campaigns/bvdu-otp/") ||
    path.startsWith("/_next/static/") || path === "/_next/image" ||
    (path.startsWith("/bvdu/") && !path.startsWith("/bvdu/mba/"));
}
