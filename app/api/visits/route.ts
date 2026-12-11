import type { NextRequest } from "next/server";
import { createSupabasePublicClient } from "@/src/lib/supabase";

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|zalo|telegrambot|discordbot|bingpreview|lighthouse|pagespeed|headlesschrome|phantomjs|puppeteer|playwright|curl|wget|python-requests|go-http-client|axios|node-fetch|uptime/i;

function isBotRequest(request: NextRequest): boolean {
  const ua = request.headers.get("user-agent")?.trim() ?? "";
  if (!ua) return true;
  return BOT_UA_PATTERN.test(ua);
}

function isLocalEnvironment(request: NextRequest): boolean {
  if (process.env.NODE_ENV !== "production") return true;
  const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || "").toLowerCase();
  return host.startsWith("localhost") || host.startsWith("127.0.0.1") || host.startsWith("[::1]");
}

function jsonResponse(payload: Record<string, unknown>, status = 200) {
  return Response.json(payload, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}

export async function GET() {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return jsonResponse({ ok: false, count: null });
  }

  const { data, error } = await supabase.rpc("get_site_visits", { stat_id: "home" });
  if (error || typeof data !== "number") {
    return jsonResponse({ ok: false, count: null });
  }

  return jsonResponse({ ok: true, count: data });
}

export async function POST(request: NextRequest) {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return jsonResponse({ ok: false, count: null, counted: false });
  }

  const skipIncrement = isBotRequest(request) || isLocalEnvironment(request);
  const rpcName = skipIncrement ? "get_site_visits" : "increment_site_visits";

  const { data, error } = await supabase.rpc(rpcName, { stat_id: "home" });
  if (error || typeof data !== "number") {
    return jsonResponse({ ok: false, count: null, counted: false });
  }

  return jsonResponse({
    ok: true,
    count: data,
    counted: !skipIncrement,
  });
}
