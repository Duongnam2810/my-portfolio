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
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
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
