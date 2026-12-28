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
    const noindex=[{key:"X-Robots-Tag",value:"noindex, nofollow, noarchive"}];
    const release=process.env.VERCEL_ENV==="production"&&process.env.PORTFOLIO_INDEXING_ENABLED==="true";
    return [
      ...(!release?[{source:"/:path*",headers:noindex}]:[{source:"/:path*",missing:[{type:"host" as const,value:"bengespoir\\.vercel\\.app"}],headers:noindex}]),
      {source:"/owner/:path*",headers},{source:"/api/:path*",headers:noindex},{source:"/api/owner/:path*",headers},
      {source:"/reading-room/:path*",headers},{source:"/review/:path*",headers:noindex},
      {source:"/owner/owner-sw.js",headers:[{key:"Service-Worker-Allowed",value:"/owner"},{key:"Cache-Control",value:"no-cache"}]}
    ];
  },
};

export default nextConfig;
