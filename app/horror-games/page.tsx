import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Flame, Ghost, Globe, Skull } from 'lucide-react';
import AdsterraBanner from '@/components/AdsterraBanner';
import GameCard from '@/components/GameCard';
import { ACTION_GAMES } from '@/lib/action-games';
import { getGamesAdmin, stripCatalogCardGame } from '@/lib/firestore-admin';
import type { Game } from '@/lib/firestore';
import { isHorrorGame } from '@/lib/game-filters';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Free Online Horror Games & Desi Scary Games (Browser & APK) | AvatarPlay',
  description:
    'Play free online horror and survival games on mobile & PC! Explore Ghost of Modi – Mann Ki Raat, Chudail Ka Gaon, Vichhu: Always, Tatya Bichhu, Daddi Ka Adda, and Shadow Tide.',
  keywords: [
    'free online horror games',
    'indian horror games',
    'desi scary games',
    'horror browser games no download',
    'ghost of modi game',
    'chudail ka gaon game',
    'daddi ka adda game',
    'AvatarPlay horror games',
  ],
  alternates: {
    canonical: 'https://avatarplay.in/horror-games',
  },
  openGraph: {
    title: 'Free Online Horror & Scary Survival Games | AvatarPlay',
    description:
      'Play viral Indian horror games and 3D survival escapes free on AvatarPlay.in — instant browser play and clean Android/PC downloads.',
    url: 'https://avatarplay.in/horror-games',
    type: 'website',
  },
};

const HORROR_FAQS = [
  {
    question: 'Are these horror and survival games free to play?',
    answer:
      'Yes! Every horror and survival game listed on AvatarPlay is 100% free. Browser horror titles launch directly on the web with no download, and Android/PC titles have clean download links.',
  },
  {
    question: 'Which Indian horror games are available here?',
    answer:
      'You can play desi viral horror favorites including Ghost of Modi – Mann Ki Raat, Chudail Ka Gaon, Vichhu: Always, Tatya Bichhu Cought in 4K, and Daddi Ka Adda.',
  },
  {
    question: 'Can I play 3D survival horror games directly in my browser?',
    answer:
      'Yes! Shadow Tide: Cala Verde and Ghost of Modi – Mann Ki Raat run right in your browser without needing heavy installs.',
  },
];

export default async function HorrorGamesPage() {
  let horrorGames: Game[] = [];
  try {
    const allGames = await getGamesAdmin();
    horrorGames = allGames.filter(isHorrorGame).map(stripCatalogCardGame);
  } catch {
    horrorGames = [];
  }

  const featured3DPicks = ACTION_GAMES.slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Free Online Horror Games & Desi Survival Hits | AvatarPlay',
        url: 'https://avatarplay.in/horror-games',
        description:
          'Curated hub of free online horror browser games, Indian scary meme games, and 3D survival adventures.',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: horrorGames.length,
          itemListElement: horrorGames.map((g, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: g.title,
            url: `https://avatarplay.in/game/${g.id}`,
          })),
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: HORROR_FAQS.map((faq) => ({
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

      {/* Compact Horror Hub Header */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_top,rgba(220,38,38,0.18),transparent_60%),linear-gradient(to_bottom,rgba(15,23,42,0.9),#07090f)]">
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
                <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 border border-red-400/30 px-2.5 py-1 font-bold text-red-300">
                  <Ghost className="w-3 h-3" />
                  Horror &amp; Survival Hub
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                Free Online Horror &amp; Scary Games
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
                Play {horrorGames.length} spooky horror-comedy &amp; survival escapes — featuring
                Indian viral horror hits and 3D WebGL survival challenges.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs shrink-0">
              <Link
                href="/3d-action"
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 px-4 py-2.5 font-bold text-white shadow-lg shadow-cyan-500/20 transition-all"
              >
                <Flame className="w-4 h-4" />
                <span>3D Action ({ACTION_GAMES.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/indian-games"
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 px-3.5 py-2.5 font-semibold text-white transition-colors"
              >
                <span>Indian Games</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-10">
        <AdsterraBanner className="mx-auto" />

        {/* Horror & Survival Grid */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Skull className="w-5 h-5 text-red-400" />
              All Horror &amp; Survival Games ({horrorGames.length})
            </h2>
            <Link
              href="/mobile-games"
              prefetch={false}
              className="text-xs font-semibold text-cyan-400 hover:underline"
            >
              Play No-Download Mobile Games →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {horrorGames.map((game) => (
              <GameCard key={game.id} game={game} variant="clean" />
            ))}
          </div>
        </section>

        {/* Cross-promo Strip to 3D Action */}
        <section className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-slate-900 via-slate-900/90 to-cyan-950/40 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-cyan-400" />
                Also Play Instant 3D Browser Action &amp; Racing
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Switch from scares to high-speed 3D WebGL racing, mech combat, and instant arcade fun
              </p>
            </div>
            <Link
              href="/3d-action"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs px-4 py-2 shrink-0 transition-colors"
            >
              <span>Open 3D Arcade</span>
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
            Frequently Asked Questions — Horror &amp; Survival Games
          </h2>
          <div className="grid sm:grid-cols-3 gap-3.5">
            {HORROR_FAQS.map((faq) => (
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
