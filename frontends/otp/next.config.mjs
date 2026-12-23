import {securityHeaders} from './config/security-headers.mjs';
import {sharedModules} from '../shared/webpack.mjs';
export default {
  experimental:{externalDir:true},
  webpack:config=>sharedModules(config,import.meta.url),
  reactStrictMode: false,
  async headers() { return [{source:'/:path*',headers:securityHeaders}]; },
  poweredByHeader: false,
  async rewrites() {
    return [
      { source: "/process/:action", destination: "/api/process/:action" },
    ];
  },
  async redirects() {
    return [
      { source: "/index.php", destination: "/", permanent: false },
      { source: "/thankyou.php", destination: "/thankyou", permanent: false },
    ];
  },
};

