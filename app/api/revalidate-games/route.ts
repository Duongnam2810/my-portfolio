import { revalidatePath, revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { GAMES_CACHE_TAG, isValidSlug } from "@/src/lib/games";

function readToken(request: NextRequest): string | null {
  const auth = request.headers.get("authorization");
  if (auth?.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  return request.headers.get("x-revalidate-secret")?.trim() || null;
}

export async function POST(request: NextRequest) {
  const expectedSecret = process.env.REVALIDATE_SECRET?.trim();
  if (!expectedSecret) {
    return Response.json(
      { ok: false, error: "REVALIDATE_SECRET is not configured on the server." },
      { status: 503 }
    );
  }

  const provided = readToken(request);
  if (!provided || provided !== expectedSecret) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let slug: string | null = null;
  try {
    const body = (await request.json()) as { slug?: unknown };
    if (typeof body?.slug === "string" && isValidSlug(body.slug)) {
      slug = body.slug;
    }
  } catch {
    // Empty body is allowed when revalidating all games.
  }

  revalidateTag(GAMES_CACHE_TAG, { expire: 0 });
  if (slug) {
    revalidateTag(`powerpoint-game:${slug}`, { expire: 0 });
    revalidatePath(`/play/${slug}`);
  }
  revalidatePath("/");

  return Response.json({
    ok: true,
    revalidated: true,
    slug,
    now: new Date().toISOString(),
  });
}
