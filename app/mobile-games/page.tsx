import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Flame, Smartphone, Sparkles, Zap } from 'lucide-react';
import AdsterraBanner from '@/components/AdsterraBanner';
import GameCard from '@/components/GameCard';
import { ACTION_GAMES } from '@/lib/action-games';
import { getGamesAdmin, stripCatalogCardGame } from '@/lib/firestore-admin';
import type { Game } from '@/lib/firestore';
import { isMobileBrowserGame } from '@/lib/game-filters';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Free Mobile Browser Games — Play Without Download | AvatarPlay',
  description:
    'Play 20+ free mobile browser games on Android and iPhone with zero APK download! Enjoy Clear Skies, Gali Gali, Meter Down, Awadh Undercity, Auto Rush, Strada & Game Gacha 3D.',
  keywords: [
    'free mobile browser games',
    'play games on phone without download',
    'no download mobile games online',
    'html5 touch games android ios',
    'free online mobile games india',
    'AvatarPlay mobile games',
  ],
  alternates: {
    canonical: 'https://avatarplay.in/mobile-games',
  },
  openGraph: {
    title: 'Free Mobile Browser Games (No Download / No APK) | AvatarPlay',
    description:
      'Instant touch-friendly browser games that run smoothly in Chrome and Safari on your phone with zero installs.',
    url: 'https://avatarplay.in/mobile-games',
    type: 'website',
  },
};

const MOBILE_FAQS = [
  {
    question: 'Do I need to download any APK or app to play these mobile games?',
    answer:
      'No! Every game on this page is a browser-based HTML5 or WebGL game that runs directly inside Chrome or Safari on Android and iPhone with zero storage used.',
  },
  {
    question: 'Which games work best in embedded touch mode on phones?',
    answer:
      'Clear Skies, Gali Gali, Meter Down, Awadh Undercity, Auto Rush, Strada: Passo Sera, Buna Jantar, Hanuman Mission, and Game Gacha 3D Claw Machine all launch smoothly right inside AvatarPlay.',
  },
  {
    question: 'Are these mobile online games completely free?',
    answer:
      'Yes, 100% free with no logins, paywalls, or app-store redirects.',
  },
];

export default async function MobileGamesPage() {
  let mobileGames: Game[] = [];
  try {
    const allGames = await getGamesAdmin();
    const filtered = allGames.filter(isMobileBrowserGame).map(stripCatalogCardGame);
    // Prioritize instant in-page embedded games first, then external-tab titles
    mobileGames = filtered.sort((a, b) => Number(Boolean(a.openInNewTab)) - Number(Boolean(b.openInNewTab)));
  } catch {
    mobileGames = [];
  }

  const embeddedCount = mobileGames.filter((g) => !g.openInNewTab).length;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Free Mobile Browser Games (No Download) | AvatarPlay',
        url: 'https://avatarplay.in/mobile-games',
        description:
          'Play touch-friendly mobile browser games directly inside Chrome or Safari with zero APK downloads.',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: mobileGames.length,
          itemListElement: mobileGames.map((g, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: g.title,
            url: `https://avatarplay.in/game/${g.id}`,
          })),
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: MOBILE_FAQS.map((faq) => ({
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

      {/* Compact Mobile Arcade Header */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.16),transparent_60%),linear-gradient(to_bottom,rgba(15,23,42,0.9),#07090f)]">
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
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1 font-bold text-emerald-300">
                  <Smartphone className="w-3 h-3" />
                  Zero-APK Touch Arcade
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                Free Mobile Browser Games (No Download)
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
                Play {mobileGames.length} phone-ready online games ({embeddedCount} instant embed)
                straight in Android Chrome or iOS Safari — zero storage, zero installs.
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
                href="/racing-games"
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 px-3.5 py-2.5 font-semibold text-white transition-colors"
              >
                <span>Racing Games</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-10">
        <AdsterraBanner className="mx-auto" />

        {/* Mobile Browser Grid */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-400" />
              Instant Touch &amp; Mobile Web Games ({mobileGames.length})
            </h2>
            <Link
              href="/indian-games"
              prefetch={false}
              className="text-xs font-semibold text-cyan-400 hover:underline inline-flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Explore Indian Viral Hits →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {mobileGames.map((game) => (
              <GameCard key={game.id} game={game} variant="clean" />
            ))}
          </div>
        </section>

        <AdsterraBanner className="mx-auto" />

        {/* FAQ Section */}
        <section className="rounded-2xl border border-white/10 bg-slate-900/40 p-5 sm:p-7 space-y-5">
          <h2 className="text-lg sm:text-xl font-bold text-white">
            Frequently Asked Questions — Mobile Browser Games
          </h2>
          <div className="grid sm:grid-cols-3 gap-3.5">
            {MOBILE_FAQS.map((faq) => (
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
