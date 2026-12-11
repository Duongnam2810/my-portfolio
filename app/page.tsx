import Demo from "@/src/components/my-portfolio-template/demo";
import { getPowerPointGames } from "@/src/lib/games";

export default async function Home() {
  const powerPointGames = await getPowerPointGames();

  return <Demo powerPointGames={powerPointGames} />;
}
