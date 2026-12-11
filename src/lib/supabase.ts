import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import ws from "ws";

export type SupabasePublicConfig = {
  url: string;
  anonKey: string;
  bucket: string;
};

export function getGamesBucket(): string {
  return process.env.SUPABASE_GAMES_BUCKET?.trim() || "powerpoint-games";
}

export function getSupabaseUrl(): string | null {
  const raw = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)?.trim();
  if (!raw) return null;
  return raw.replace(/\/+$/, "");
}

export function getSupabasePublicConfig(): SupabasePublicConfig | null {
  const url = getSupabaseUrl();
  const anonKey =
    process.env.SUPABASE_ANON_KEY?.trim() ||
    process.env.SUPABASE_PUBLISHABLE_KEY?.trim() ||
    // Legacy names (kept for backward compatibility; prefer the unprefixed server-only names above)
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    "";

  if (!url || !anonKey) {
    return null;
  }

  return {
    url,
    anonKey,
    bucket: getGamesBucket(),
  };
}

/**
 * Stateless public Supabase client suitable for server-side cached reads (`use cache`).
 * Never reads cookies or browser storage.
 */
export function createSupabasePublicClient(): SupabaseClient | null {
  const config = getSupabasePublicConfig();
  if (!config) return null;

  return createClient(config.url, config.anonKey, {
    // Node.js < 22 has no native WebSocket; supabase-js requires a transport at construction time.
    realtime: { transport: ws as unknown as typeof WebSocket },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
