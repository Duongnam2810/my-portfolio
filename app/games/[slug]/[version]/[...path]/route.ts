import type { NextRequest } from "next/server";
import {
  buildStoragePublicUrl,
  isValidSlug,
  isValidVersion,
  normalizeSafeRelativePath,
} from "@/src/lib/games";
import { GAME_SHIM_VERSION, injectGamePerfShim } from "@/src/lib/game-perf-shim";

const HTML_EXTENSION_RE = /\.(?:html|htm)$/i;
const IMMUTABLE_CACHE_CONTROL = "public, max-age=31536000, immutable";

function buildHtmlHeaders(extra?: Record<string, string>): Headers {
  const headers = new Headers({
    "Content-Type": "text/html; charset=utf-8",
    "X-Frame-Options": "SAMEORIGIN",
    "Content-Security-Policy": "frame-ancestors 'self'",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "same-origin",
    "Cache-Control": IMMUTABLE_CACHE_CONTROL,
    "CDN-Cache-Control": IMMUTABLE_CACHE_CONTROL,
    "Vercel-CDN-Cache-Control": IMMUTABLE_CACHE_CONTROL,
    ...extra,
  });
  return headers;
}

async function handleProxy(
  request: NextRequest,
  context: { params: Promise<{ slug: string; version: string; path: string[] }> },
  isHead: boolean
) {
  const { slug, version, path } = await context.params;

  if (!isValidSlug(slug) || !isValidVersion(version)) {
    return new Response("Invalid game identifier.", { status: 400 });
  }

  const safeSegments = normalizeSafeRelativePath(path);
  if (!safeSegments) {
    return new Response("Invalid asset path.", { status: 400 });
  }

  const upstreamUrl = buildStoragePublicUrl(slug, version, safeSegments);
  if (!upstreamUrl) {
    return new Response("Game storage is not configured.", { status: 503 });
  }

  const fileName = safeSegments[safeSegments.length - 1];
  const isHtml = HTML_EXTENSION_RE.test(fileName);

  // Hybrid Proxy fallback for non-HTML assets: redirect directly to Supabase Storage CDN
  // so large audio/video (.mp3, .mp4) supports Range 206 and never hits Vercel's 4.5MB limit.
  if (!isHtml) {
    const redirectUrl = new URL(upstreamUrl);
    if (request.nextUrl.search) {
      redirectUrl.search = request.nextUrl.search;
    }

    return new Response(null, {
      status: 307,
      headers: {
        Location: redirectUrl.toString(),
        "Cache-Control": IMMUTABLE_CACHE_CONTROL,
        "CDN-Cache-Control": IMMUTABLE_CACHE_CONTROL,
        "Vercel-CDN-Cache-Control": IMMUTABLE_CACHE_CONTROL,
      },
    });
  }

  // Entry & sub-page HTML files are fetched and returned with proper text/html & framing headers
  // because Supabase Storage serves .html with text/plain / sandboxed headers by default.
  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(upstreamUrl, {
      method: isHead ? "HEAD" : "GET",
      redirect: "follow",
      ...(isHead ? {} : { cache: "force-cache" }),
    });
  } catch {
    return new Response("Unable to reach game storage.", {
      status: 502,
      headers: {
        "Cache-Control": "no-store",
        "CDN-Cache-Control": "no-store",
      },
    });
  }

  if (!upstreamResponse.ok) {
    const status = upstreamResponse.status === 404 || upstreamResponse.status === 400 ? 404 : 502;
    return new Response(status === 404 ? "Game file not found." : "Upstream storage error.", {
      status,
      headers: {
        "Cache-Control": "no-store",
        "CDN-Cache-Control": "no-store",
      },
    });
  }

  const bypassShim = request.nextUrl.searchParams.get("raw") === "1";
  const headers = buildHtmlHeaders(
    bypassShim
      ? {
          "Cache-Control": "no-store",
          "CDN-Cache-Control": "no-store",
          "Vercel-CDN-Cache-Control": "no-store",
        }
      : undefined
  );
  const etag = upstreamResponse.headers.get("etag");
  if (etag) {
    const resolvedEtag = bypassShim
      ? etag
      : etag.endsWith('"')
        ? `${etag.slice(0, -1)}-shim${GAME_SHIM_VERSION}"`
        : `${etag}-shim${GAME_SHIM_VERSION}`;
    headers.set("ETag", resolvedEtag);
  }

  if (isHead) {
    return new Response(null, { status: 200, headers });
  }

  const htmlBuffer = await upstreamResponse.arrayBuffer();
  if (bypassShim) {
    return new Response(htmlBuffer, {
      status: 200,
      headers,
    });
  }

  const rawHtml = new TextDecoder("utf-8").decode(htmlBuffer);
  const optimizedHtml = injectGamePerfShim(rawHtml);
  return new Response(optimizedHtml, {
    status: 200,
    headers,
  });
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string; version: string; path: string[] }> }
) {
  return handleProxy(request, context, false);
}

export async function HEAD(
  request: NextRequest,
  context: { params: Promise<{ slug: string; version: string; path: string[] }> }
) {
  return handleProxy(request, context, true);
}
