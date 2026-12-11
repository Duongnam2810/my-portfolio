import { cacheLife, cacheTag } from "next/cache";
import { createSupabasePublicClient, getGamesBucket, getSupabaseUrl } from "./supabase";
import {
  GAMES_CACHE_TAG,
  getGameIframeSrc,
  isValidSlug,
  isValidVersion,
  normalizeSafeRelativePath,
  type PowerPointGame,
} from "./games-shared";

export {
  GAMES_CACHE_TAG,
  getGameIframeSrc,
  isValidSlug,
  isValidVersion,
  normalizeSafeRelativePath,
  type PowerPointGame,
};

type PowerPointGameRow = {
  slug: string;
  title: string;
  description: string | null;
  alt: string | null;
  thumbnail_url: string;
  entry_file: string | null;
  storage_prefix: string | null;
  version: string | null;
  is_playable: boolean;
  sort_order: number | null;
  updated_at: string | null;
};

export function buildStoragePublicUrl(
  slug: string,
  version: string,
  pathSegments: string[]
): string | null {
  const supabaseUrl = getSupabaseUrl();
  if (!supabaseUrl) return null;

  const bucket = getGamesBucket();
  const encodedPath = pathSegments.map((segment) => encodeURIComponent(segment)).join("/");
  return `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodeURIComponent(slug)}/${encodeURIComponent(version)}/${encodedPath}`;
}

function mapRowToGame(row: PowerPointGameRow): PowerPointGame {
  const version = row.version?.trim() || null;
  const storagePrefix = row.storage_prefix?.trim() || null;
  const entryFile = (row.entry_file?.trim() || "index.html").replace(/^\/+/, "");

  return {
    slug: row.slug,
    title: row.title,
    description: row.description?.trim() || "",
    alt: row.alt?.trim() || row.title,
    thumbnailUrl: row.thumbnail_url,
    entryFile,
    storagePrefix,
    version,
    isPlayable: Boolean(row.is_playable && storagePrefix && version),
    sortOrder: row.sort_order ?? 0,
    updatedAt: row.updated_at,
  };
}

export async function getPowerPointGames(): Promise<PowerPointGame[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(GAMES_CACHE_TAG);

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from("powerpoint_games")
      .select(
        "slug, title, description, alt, thumbnail_url, entry_file, storage_prefix, version, is_playable, sort_order, updated_at"
      )
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("title", { ascending: true });

    if (error || !data || data.length === 0) {
      return [];
    }

    return (data as PowerPointGameRow[]).map(mapRowToGame);
  } catch {
    return [];
  }
}

export async function getPowerPointGameBySlug(slug: string): Promise<PowerPointGame | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(GAMES_CACHE_TAG, `powerpoint-game:${slug}`);

  if (!isValidSlug(slug)) {
    return null;
  }

  const games = await getPowerPointGames();
  return games.find((game) => game.slug === slug) ?? null;
}
