import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains; preload",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.youtube.com https://s.ytimg.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://images.unsplash.com https://storage.amcmep.in https://assets.amcmep.in https://amcmep.in https://i.ytimg.com https://*.ytimg.com",
      "font-src 'self' data:",
      "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
      "connect-src 'self' https://storage.amcmep.in https://assets.amcmep.in https://amcmep.in https://translate.googleapis.com",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  redirects: async () => [
    {
      source: "/projects",
      destination: "/about#projects",
      permanent: true,
    },
    {
      source: "/contact",
      destination: "/about#contact",
      permanent: true,
    },
    ...["credential", "team-members", "documents", "textures", "banners", "models"].map((dir) => ({
      source: `/${dir}/:path*`,
      destination: `https://assets.amcmep.in/sites/sge/${dir}/:path*`,
      permanent: false,
    })),
  ],
  headers: async () => [
    {
      source: "/:path*",
      headers: securityHeaders,
    },
    {
      source: "/ebooks/:path*",
      headers: [
        {
          key: "X-Frame-Options",
          value: "SAMEORIGIN",
        },
      ],
    },
  ],
  experimental: {
    turbopackFileSystemCacheForDev: false,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "storage.amcmep.in",
      },
      {
        protocol: "https",
        hostname: "amcmep.in",
      },
    ],
  },
};

export default nextConfig;

