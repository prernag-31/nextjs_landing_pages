import { securityHeaders } from "../otp/config/security-headers.mjs";
import { sharedModules } from "../shared/webpack.mjs";
import { bvduOtpHostname, bvduOtpPath } from "../../contracts/custom-host.mjs";
export default {
  async redirects(){return [
    {source:'/',has:[{type:'host',value:bvduOtpHostname}],destination:bvduOtpPath,permanent:false},
    {source:'/',destination:bvduOtpPath,permanent:false},
  ];},
  webpack: (config) => sharedModules(config, import.meta.url),
  experimental: { externalDir: true },
  reactStrictMode: false,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};
