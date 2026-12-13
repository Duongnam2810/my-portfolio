import { GAME_SHIM_VERSION } from "./game-perf-shim";

export const GAMES_CACHE_TAG = "powerpoint-games";

export type PowerPointGame = {
  slug: string;
  title: string;
  description: string;
  alt: string;
  thumbnailUrl: string;
  entryFile: string;
  storagePrefix: string | null;
  version: string | null;
  isPlayable: boolean;
  sortOrder: number;
  updatedAt?: string | null;
};

const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SAFE_VERSION_RE = /^[a-zA-Z0-9._-]+$/;

export function isValidSlug(value: string): boolean {
  return value.length > 0 && value.length <= 80 && SAFE_SLUG_RE.test(value);
}

export function isValidVersion(value: string): boolean {
  return (
    value.length > 0 &&
    value.length <= 64 &&
    value !== "." &&
    value !== ".." &&
    !value.includes("..") &&
    SAFE_VERSION_RE.test(value)
  );
}

export function normalizeSafeRelativePath(segments: string[]): string[] | null {
  if (!segments.length) return null;

  const cleaned: string[] = [];
  for (const rawSegment of segments) {
    const segment = rawSegment.trim();
    if (
      !segment ||
      segment === "." ||
      segment === ".." ||
      segment.includes("\\") ||
      segment.includes("/") ||
      segment.includes("\0")
    ) {
      return null;
    }
    cleaned.push(segment);
  }
  return cleaned;
}

export function getGameIframeSrc(game: PowerPointGame): string | null {
  if (!game.isPlayable || !game.version || !game.storagePrefix) {
    return null;
  }

  if (!isValidSlug(game.slug) || !isValidVersion(game.version)) {
    return null;
  }

  const rawEntry = (game.entryFile || "index.html").replace(/^\/+/, "");
  const entrySegments = normalizeSafeRelativePath(rawEntry.split("/").filter(Boolean));
  if (!entrySegments) return null;

  const encodedEntry = entrySegments.map((segment) => encodeURIComponent(segment)).join("/");
  return `/games/${encodeURIComponent(game.slug)}/${encodeURIComponent(game.version)}/${encodedEntry}?shim=${GAME_SHIM_VERSION}`;
}
