import type { NextConfig } from "next";

const rawSupabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)
  ?.trim()
  .replace(/\/+$/, "");
const supabaseUrl = rawSupabaseUrl && /^https?:\/\//i.test(rawSupabaseUrl) ? rawSupabaseUrl : "";
const gamesBucket = process.env.SUPABASE_GAMES_BUCKET?.trim() || "powerpoint-games";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [40, 75],
    minimumCacheTTL: 2678400, // 31 days (game covers use immutable cover-<timestamp> filenames)
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async headers() {
    const immutableGameHeaders = [
      { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
      { key: "CDN-Cache-Control", value: "public, max-age=31536000, immutable" },
      { key: "Vercel-CDN-Cache-Control", value: "public, max-age=31536000, immutable" },
    ];
    const staticAssetHeaders = [
      { key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" },
    ];

    return [
      {
        // Rewritten versioned game assets (.js, .css, images, fonts, audio, video)
        source: "/games/:slug/:version/:path((?!.*\\.[hH][tT][mM][lL]?$).+)",
        headers: immutableGameHeaders,
      },
      {
        source: "/moments/:path*",
        headers: staticAssetHeaders,
      },
      {
        source: "/:file(duong-tan-nam\\.webp|zalo-qr\\.png)",
        headers: staticAssetHeaders,
      },
    ];
  },
  async rewrites() {
    if (!supabaseUrl) {
      return [];
    }

    return {
      beforeFiles: [
        // Hybrid Proxy: stream non-HTML static & media assets (.js, .css, .mp3, .mp4, images, fonts)
        // directly from Supabase Storage CDN via Edge rewrite (supports Range 206, avoids 4.5MB Serverless limit,
        // keeps same-origin for XHR/fetch/canvas). HTML/HTM files fall through to the Route Handler.
        {
          source: "/games/:slug/:version/:path((?!.*\\.[hH][tT][mM][lL]?$).+)",
          destination: `${supabaseUrl}/storage/v1/object/public/${gamesBucket}/:slug/:version/:path`,
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
