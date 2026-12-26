import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Flag, Flame, Gamepad2, Globe, Sparkles, Zap } from 'lucide-react';
import AdsterraBanner from '@/components/AdsterraBanner';
import GameCard from '@/components/GameCard';
import ThreeDActionArcade from '@/components/ThreeDActionArcade';
import { ACTION_GAMES, syncStaticActionGamesWithCatalog } from '@/lib/action-games';
import { getGamesAdmin, toCatalogCardGames } from '@/lib/firestore-admin';
import type { Game } from '@/lib/firestore';
import { isRacingGame } from '@/lib/game-filters';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Free 3D Racing, Drift & Bike Browser Games Online (No Download) | AvatarPlay',
  description:
    'Play free 3D car racing, Formula GP, highway drift, bike, and auto-rickshaw browser games online with zero downloads! Instant WebGL racing on PC & mobile at AvatarPlay.',
  keywords: [
    'free 3d racing games online',
    'car racing browser games no download',
    'bike racing games online free',
    'drift games browser free',
    'formula racing game online',
    'auto rickshaw racing game',
    'webgl racing games 2026',
    'AvatarPlay racing games',
  ],
  alternates: {
    canonical: 'https://avatarplay.in/racing-games',
  },
  openGraph: {
    title: 'Free 3D Racing & Drift Browser Games Online — No Download | AvatarPlay',
    description:
      'Instant browser Formula GP, midnight highway drift, dirt bike racing, and Indian street auto races — free on desktop & mobile.',
    url: 'https://avatarplay.in/racing-games',
    type: 'website',
  },
};

const RACING_FAQS = [
  {
    question: 'Can I play 3D car and bike racing games without downloading?',
    answer:
      'Yes! Every racing game on this page runs directly in Chrome, Safari, Edge, or mobile browsers via WebGL and HTML5 with zero APK or EXE installs.',
  },
  {
    question: 'Which racing games work smoothly on mobile phones?',
    answer:
      'Street and indie racers like Awadh Undercity, Meter Down, Sunflower Drive, Gali Gali, and Formula Racer include mobile-ready controls right inside your browser.',
  },
  {
    question: 'Where can I find even more 3D WebGL action and drift games?',
    answer:
      'Visit our 3D Browser Games Arcade (/3d-action) for 29 curated 3D racing, open-world driving, FPS, and flight-combat titles.',
  },
];

export default async function RacingGamesPage() {
  let allGames: Game[] = [];
  let catalogRacers: Game[] = [];
  try {
    allGames = await getGamesAdmin();
    catalogRacers = toCatalogCardGames(allGames).filter(isRacingGame);
  } catch {
    catalogRacers = [];
  }

  const arcadeRacers = syncStaticActionGamesWithCatalog(ACTION_GAMES, allGames).filter(
    (g) => g.category === 'Racing & Drift'
  );
  const totalCount = catalogRacers.length + arcadeRacers.length;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Free 3D Racing, Drift & Bike Browser Games | AvatarPlay',
        url: 'https://avatarplay.in/racing-games',
        description:
          'Play free online 3D Formula GP, street drift, rally, motocross, auto-rickshaw, and highway racing browser games with zero downloads.',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: totalCount,
          itemListElement: [
            ...catalogRacers.map((g, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: g.title,
              url: `https://avatarplay.in/game/${g.id}`,
            })),
            ...arcadeRacers.map((g, i) => ({
              '@type': 'ListItem',
              position: catalogRacers.length + i + 1,
              name: g.title,
              url: `https://avatarplay.in/game/${g.id}`,
            })),
          ],
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: RACING_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#07090f] text-slate-100 pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Compact Hero Header */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_top,rgba(244,63,94,0.14),transparent_60%),linear-gradient(to_bottom,rgba(15,23,42,0.9),#07090f)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Link
                  href="/"
                  prefetch={false}
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 px-2.5 py-1 text-slate-300 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Home</span>
                </Link>
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 border border-rose-400/30 px-2.5 py-1 font-bold text-rose-300">
                  <Flag className="w-3 h-3" />
                  Global &amp; Street Racing Hub
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                Free 3D Racing &amp; Drift Browser Games
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
                {totalCount}+ instant browser racers — from Formula GP circuits, midnight highway
                drifting, and dirt bikes to Indian street auto and scooter races with zero downloads.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs shrink-0">
              <Link
                href="/3d-action"
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 px-4 py-2.5 font-bold text-white shadow-lg shadow-cyan-500/20 transition-all"
              >
                <Flame className="w-4 h-4" />
                <span>Explore Full 3D Action Arcade ({ACTION_GAMES.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-10">
        <AdsterraBanner className="mx-auto" />

        {/* Section 1: Street, Bike, Auto & Highway Racers from Main Catalog */}
        {catalogRacers.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-400" />
                  Street, Bike, Auto &amp; Highway Racers
                </h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  Mobile-friendly street drives, bike stunts, and highway drift favorites
                </p>
              </div>
              <Link
                href="/indian-games"
                prefetch={false}
                className="text-xs font-semibold text-cyan-400 hover:underline inline-flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Explore Indian Viral Games →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {catalogRacers.map((game) => (
                <GameCard key={game.id} game={game} variant="clean" />
              ))}
            </div>
          </section>
        )}

        {/* Section 2: 3D WebGL Track, Formula & Drift Arcade */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-cyan-400" />
                3D WebGL Formula, Rally &amp; Sky Racers
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Curated tracks from our flagship{' '}
                <Link href="/3d-action" prefetch={false} className="text-cyan-400 hover:underline">
                  3D Action Arcade
                </Link>
              </p>
            </div>
            <Link
              href="/3d-action"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 px-3 py-1.5 text-xs font-bold text-cyan-300 transition-colors"
            >
              <span>All {ACTION_GAMES.length} 3D Games</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <ThreeDActionArcade games={arcadeRacers} />
        </section>

        <AdsterraBanner className="mx-auto" />

        {/* SEO FAQ Section */}
        <section className="rounded-2xl border border-white/10 bg-slate-900/40 p-5 sm:p-7 space-y-5">
          <div className="space-y-2 max-w-4xl">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-emerald-400" />
              Play Free Online Racing Games Worldwide — Zero Installs
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Whether you want high-speed circuit racing in Browser GP and Formula Racer, aerial
              sky-pod combat in Kitewake GP, dirt-bike jumps in Kick MX 3D, or street chaos in Awadh
              Undercity, Meter Down, and Gali Gali, AvatarPlay lets you race free across desktop and
              mobile browsers. Built a racing game?{' '}
              <Link href="/submit-game" prefetch={false} className="text-cyan-400 hover:underline">
                Submit your game for free promotion
              </Link>
              .
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            {RACING_FAQS.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl border border-white/10 bg-slate-950/60 p-4 space-y-1.5"
              >
                <h3 className="text-xs sm:text-sm font-bold text-white">{faq.question}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
