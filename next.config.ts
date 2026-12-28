import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers(){
    const headers=[
      {key:"Cache-Control",value:"private, no-store, max-age=0"},
      {key:"X-Robots-Tag",value:"noindex, nofollow"},
      {key:"Referrer-Policy",value:"no-referrer"},
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"Content-Security-Policy",value:"frame-ancestors 'none'"},
    ];
    return [{source:"/owner/:path*",headers},{source:"/api/owner/:path*",headers},{source:"/owner/owner-sw.js",headers:[{key:"Service-Worker-Allowed",value:"/owner"},{key:"Cache-Control",value:"no-cache"}]}];
  },
};

export default nextConfig;
