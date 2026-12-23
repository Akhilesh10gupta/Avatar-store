import Hero from "@/components/Hero";
import { getGames, getTopRatedGames, getMostDownloadedGames, Game } from "@/lib/firestore";
import { getGamesAdmin, getMostDownloadedGamesAdmin, toCatalogCardGames } from "@/lib/firestore-admin";
import FeaturedGames from "@/components/FeaturedGames";
import RecentlyPlayedStrip from "@/components/RecentlyPlayedStrip";
import TopRatedGames from "@/components/TopRatedGames";
import AdsterraBanner from "@/components/AdsterraBanner";
import { ACTION_GAMES } from "@/lib/action-games";
import { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Gamepad2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Avatar Play - Play & Download Viral Indian Meme Games & Desi APKs",
  description: "Play and download the funniest viral Indian meme games for Android & PC! Featuring Sheru Bhai, Flying Thala, Big B's Bouncing Journey, Chappal Run 3D, and more free desi games on Avatar Play.",
  keywords: [
    "Indian meme games",
    "viral games",
    "desi games",
    "Sheru Bhai game",
    "Flying Thala",
    "free android games",
    "free browser games",
    "free online games",
    "online games",
    "Avatar Play"
  ],
  openGraph: {
    title: "Avatar Play - Play & Download Viral Indian Meme Games & Desi APKs",
    description: "Play and download the funniest viral Indian meme games for Android & PC! Featuring Sheru Bhai, Flying Thala, and more free desi games.",
    url: "https://avatarplay.in",
    siteName: "Avatar Play",
    locale: "en_IN",
    type: "website",
  },
};

// ISR Cache: Cache homepage for 8 hours (28800s; auto-revalidated on game edits) to keep Vercel within free limits
export const revalidate = 28800;

export default async function Home() {
  // Try to fetch games from DB
  let games: Game[] = [];
  let popularGames: Game[] = [];

  try {
    const [latest, popular] = await Promise.all([
      getGamesAdmin(),
      getMostDownloadedGamesAdmin()
    ]);
    games = latest;
    popularGames = popular;
  } catch (e) {
    console.error("Error loading games from DB on homepage:", e);
  }

  // Exclude standalone / dedicated 3D games and strip detail-only fields from homepage RSC payload
  const displayGames = toCatalogCardGames(games);
  const visiblePopular = toCatalogCardGames(popularGames);
  const displayPopular = visiblePopular.length > 0 ? visiblePopular : displayGames;

  // Exclude the 6 Hero spotlight games from FeaturedGames so fresh other games surface right below Hero
  const heroLatest = displayGames.slice(0, 3);
  const heroPopular = displayPopular
    .filter((g) => !heroLatest.some((l) => l.id === g.id))
    .slice(0, 3);
  const heroGameIds = new Set([...heroLatest, ...heroPopular].map((g) => g.id));
  const nonHeroGames = displayGames.filter((g) => !heroGameIds.has(g.id));
  const featuredGames = nonHeroGames.length >= 4 ? nonHeroGames : displayGames;

  return (
    <div className="flex flex-col gap-12 pb-16">
      {/* Semantic SEO Heading for search engines */}
      <h1 className="sr-only">Avatar Play - India's #1 Hub for Viral Meme Games & Desi APKs</h1>
      <Hero latestGames={heroLatest} popularGames={displayPopular.slice(0, 6)} />

      {/* Top Banner Ad */}
      <div className="container mx-auto px-4 max-w-5xl">
        <AdsterraBanner />
      </div>

      {/* Browser-local Recently Played Strip (hidden until >= 1 game played) */}
      <RecentlyPlayedStrip />

      {/* Featured Games Section */}
      <FeaturedGames games={featuredGames} />

      {/* Top Rated Games Section */}
      <TopRatedGames games={displayPopular} />

      {/* Slim 3D Browser Arcade Discovery Strip (Internal SEO + Traffic Bridge, zero extra load) */}
      <section className="container mx-auto px-4 max-w-6xl">
        <div className="rounded-2xl border border-cyan-500/20 bg-gradient-to-r from-slate-900/90 via-slate-900/80 to-cyan-950/40 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-400">
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Free Browser Games • Zero Download</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Play {ACTION_GAMES.length} Free Online 3D Racing, Drift &amp; Action Games
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Jump straight into instant WebGL circuit racers, multiplayer arenas, and open-world drives right in your browser.
            </p>
          </div>
          <Link
            href="/3d-action"
            prefetch={false}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs sm:text-sm px-5 py-3 shrink-0 shadow-lg shadow-cyan-500/20 transition-all"
          >
            <span>Open 3D Arcade</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
