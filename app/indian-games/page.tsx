import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Flame, Gamepad2, Globe, Sparkles } from 'lucide-react';
import AdsterraBanner from '@/components/AdsterraBanner';
import GameCard from '@/components/GameCard';
import { ACTION_GAMES } from '@/lib/action-games';
import { getGamesAdmin, isCatalogVisibleGame, stripCatalogCardGame, toCatalogCardGames } from '@/lib/firestore-admin';
import type { Game } from '@/lib/firestore';
import { isIndianViralGame } from '@/lib/game-filters';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Viral Indian Meme Games & Desi Browser Games Free Online | AvatarPlay',
  description:
    'Play the best viral Indian indie games, desi meme games, auto-rickshaw racers, scooter chases, and horror-comedy games free online! Play Gali Gali, Awadh Undercity, Meter Down, Ghost of Modi & more.',
  keywords: [
    'indian meme games',
    'desi browser games',
    'viral indian games online',
    'free indian indie games',
    'gali gali scooter game',
    'meter down bengaluru game',
    'awadh undercity game',
    'ghost of modi game online',
    'hit machar game',
    'AvatarPlay Indian games',
  ],
  alternates: {
    canonical: 'https://avatarplay.in/indian-games',
  },
  openGraph: {
    title: 'Viral Indian Meme & Desi Indie Games Free Online | AvatarPlay',
    description:
      'Play Awadh Undercity, Meter Down, Gali Gali, Ghost of Modi – Mann Ki Raat, Hit Machar, and more viral Indian browser & Android games free.',
    url: 'https://avatarplay.in/indian-games',
    type: 'website',
  },
};

const INDIAN_FAQS = [
  {
    question: 'Are these viral Indian meme and indie games free to play?',
    answer:
      'Yes! Almost every desi web game on AvatarPlay runs free directly inside your phone or PC browser with zero downloads, and Android hits come with clean direct download pages.',
  },
  {
    question: 'Which Indian browser games work smoothly on mobile phones?',
    answer:
      'Awadh Undercity, Meter Down, Gali Gali, Ghost of Modi – Mann Ki Raat, Hit Machar, and CID Pipe Pursuit are all popular mobile-ready favorites on AvatarPlay.',
  },
  {
    question: 'Can Indian indie developers submit their own games here?',
    answer:
      'Yes! Visit our Submit Your Game page (/submit-game) to share your browser game or indie release for free promotion to our daily players.',
  },
];

export default async function IndianGamesPage() {
  let indianGames: Game[] = [];
  try {
    const allGames = await getGamesAdmin();
    const visible = toCatalogCardGames(allGames);
    const matched = allGames
      .filter((g) => isIndianViralGame(g) && (isCatalogVisibleGame(g) || Boolean(g.showInIndianGames)))
      .map(stripCatalogCardGame);
    indianGames = matched.length > 0 ? matched : visible;
  } catch {
    indianGames = [];
  }

  const featured3DPicks = ACTION_GAMES.slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Viral Indian Meme Games & Desi Indie Games | AvatarPlay',
        url: 'https://avatarplay.in/indian-games',
        description:
          'Handpicked collection of viral Indian meme games, street auto & scooter racers, desi horror parodies, and indie browser games.',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: indianGames.length,
          itemListElement: indianGames.map((g, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: g.title,
            url: `https://avatarplay.in/game/${g.id}`,
          })),
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: INDIAN_FAQS.map((faq) => ({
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

      {/* Compact Desi Arcade Header */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_top,rgba(249,115,22,0.16),transparent_60%),linear-gradient(to_bottom,rgba(15,23,42,0.9),#07090f)]">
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
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 border border-orange-400/30 px-2.5 py-1 font-bold text-orange-300">
                  <Sparkles className="w-3 h-3" />
                  Desi &amp; Indian Indie Spotlight
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                Viral Indian Meme &amp; Indie Games
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
                Play {indianGames.length} trending Indian browser and mobile games — street scooter
                &amp; auto races, Bollywood/meme spoofs, horror escapes, and original desi indie hits.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs shrink-0">
              <Link
                href="/3d-action"
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 px-4 py-2.5 font-bold text-white shadow-lg shadow-cyan-500/20 transition-all"
              >
                <Flame className="w-4 h-4" />
                <span>Play 3D Action Games ({ACTION_GAMES.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/submit-game"
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 px-3.5 py-2.5 font-semibold text-white transition-colors"
              >
                <span>Submit Your Game</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-10">
        <AdsterraBanner className="mx-auto" />

        {/* Desi & Indian Indie Grid */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-orange-400" />
              All Trending Indian Browser &amp; Meme Hits
            </h2>
            <Link
              href="/racing-games"
              prefetch={false}
              className="text-xs font-semibold text-cyan-400 hover:underline"
            >
              See All Racing Games →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {indianGames.map((game) => (
              <GameCard key={game.id} game={game} variant="clean" />
            ))}
          </div>
        </section>

        {/* Cross-promo Strip straight to Global 3D Action Arcade */}
        <section className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-slate-900 via-slate-900/90 to-cyan-950/40 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-cyan-400" />
                Also Try Global 3D WebGL Action &amp; Formula Racers
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Zero-install 3D mech action, Formula GP, sky racing, and multiplayer FPS in one arcade
              </p>
            </div>
            <Link
              href="/3d-action"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs px-4 py-2 shrink-0 transition-colors"
            >
              <span>Open 3D Action ({ACTION_GAMES.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {featured3DPicks.map((game) => (
              <Link
                key={game.id}
                href={`/game/${game.id}`}
                prefetch={false}
                className="group rounded-xl overflow-hidden border border-white/10 bg-slate-950/70 hover:border-cyan-400/50 transition-colors"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-black">
                  <img
                    src={game.cardImage}
                    alt={game.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2.5">
                  <div className="text-xs font-bold text-white truncate group-hover:text-cyan-300">
                    {game.title}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{game.genre}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <AdsterraBanner className="mx-auto" />

        {/* FAQ Section */}
        <section className="rounded-2xl border border-white/10 bg-slate-900/40 p-5 sm:p-7 space-y-5">
          <h2 className="text-lg sm:text-xl font-bold text-white">
            Frequently Asked Questions — Indian Browser &amp; Meme Games
          </h2>
          <div className="grid sm:grid-cols-3 gap-3.5">
            {INDIAN_FAQS.map((faq) => (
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
