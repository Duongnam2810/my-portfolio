import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import GamePlayer from "@/src/components/game-player";
import { getPowerPointGameBySlug, getPowerPointGames } from "@/src/lib/games";

const PLACEHOLDER_SLUG = "__placeholder__";

export async function generateStaticParams() {
  const games = await getPowerPointGames();
  if (games.length === 0) {
    return [{ slug: PLACEHOLDER_SLUG }];
  }
  return games.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const game = await getPowerPointGameBySlug(slug);

  if (!game) {
    return {
      title: "Không tìm thấy trò chơi · Dương Tấn Nam",
    };
  }

  return {
    title: `${game.title} · Trò chơi PowerPoint · Dương Tấn Nam`,
    description:
      game.description ||
      `Chơi trực tiếp trò chơi PowerPoint tương tác ${game.title} trên trình duyệt.`,
  };
}

async function GamePlayerLoader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === PLACEHOLDER_SLUG) {
    notFound();
  }

  const [game, allGames] = await Promise.all([
    getPowerPointGameBySlug(slug),
    getPowerPointGames(),
  ]);

  if (!game) {
    notFound();
  }

  return <GamePlayer key={game.slug} game={game} allGames={allGames} />;
}

function PlayerLoadingShell() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        padding: 24,
        background: "var(--background)",
        color: "var(--foreground)",
        fontFamily: "var(--font-geist-sans), 'Segoe UI', sans-serif",
      }}
    >
      <p style={{ margin: 0, fontSize: "0.95rem", opacity: 0.78 }}>Đang mở khung trò chơi 16:9...</p>
    </div>
  );
}

export default function PlayGamePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<PlayerLoadingShell />}>
      <GamePlayerLoader params={params} />
    </Suspense>
  );
}
