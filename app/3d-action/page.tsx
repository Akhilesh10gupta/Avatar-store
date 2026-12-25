import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Flame, Gamepad2, Globe, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import AdsterraBanner from '@/components/AdsterraBanner';
import ThreeDActionArcade from '@/components/ThreeDActionArcade';
import { ACTION_GAMES, mergeActionGamesWithCatalog } from '@/lib/action-games';
import { getGamesAdmin } from '@/lib/firestore-admin';

export const metadata: Metadata = {
  title: 'Free Online 3D Browser Games — Play Without Download | AvatarPlay',
  description:
    `Play ${ACTION_GAMES.length} free online games and 3D browser games without downloading! Race Formula & sky tracks, pilot Ruin Circuit mechs, fly in exo-armor, shoot, fight, and explore open worlds instantly at AvatarPlay.`,
  keywords: [
    'free online games',
    'online games',
    'free browser games',
    'free online 3D games',
    'play games online without download',
    '3D racing browser games',
    'WebGL action games',
    'Ruin Circuit game online',
    'Formula Racer browser game',
    'Kitewake GP Iron Skies',
    'Fall Line 3D ski snowboard game',
    'Fuji Drift browser game',
    'Karachi Rush 3D scooter game',
    'Stick Skate Riot Ink Streets 3D',
    'free online games India',
    'AvatarPlay',
  ],
  alternates: {
    canonical: 'https://avatarplay.in/3d-action',
  },
  openGraph: {
    title: `Free Online 3D Browser Games — ${ACTION_GAMES.length} Games Without Download | AvatarPlay`,
    description:
      'Play free online 3D racing, drift, mech action, powered-armor flight, multiplayer FPS, arcade fighting, and open-world browser games instantly with zero downloads.',
    url: 'https://avatarplay.in/3d-action',
    type: 'website',
  },
};

const ARCADE_FAQS = [
  {
    question: 'Can I play these free online 3D browser games without downloading anything?',
    answer:
      `Yes! All ${ACTION_GAMES.length} games in our 3D Browser Games Arcade run directly inside Google Chrome, Safari, Edge, or mobile browsers using WebGL and WebAssembly with zero APK or EXE downloads.`,
  },
  {
    question: 'Are all online games on AvatarPlay completely free to play?',
    answer:
      'Every game on AvatarPlay is 100% free to play online. You can launch Instant Embed games directly inside our player or open full-screen WebAssembly titles in a dedicated browser tab.',
  },
  {
    question: 'Do these free browser games work on both mobile phones and PC?',
    answer:
      'Most racing, drift, and casual 3D games work smoothly on both Android/iOS touchscreens and desktop keyboards, while multiplayer FPS and track racers give the best frame rates on Chrome or Edge.',
  },
  {
    question: 'Where can I find Indian viral meme games and desi downloads?',
    answer:
      'You can explore our entire collection of viral Indian meme games and desi browser & Android hits anytime on the AvatarPlay Indian Games or Browse page.',
  },
];

// Revalidate every 24h (auto-revalidated on game edits) & cache via Cloudflare CDN
export const revalidate = 86400;

export default async function ThreeDActionPage() {
  const approvedCatalog = await getGamesAdmin().catch(() => []);
  const arcadeGames = mergeActionGamesWithCatalog(ACTION_GAMES, approvedCatalog);
  const totalInstant = arcadeGames.filter((g) => !g.externalPlayUrl).length;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Free Online 3D Browser Games Arcade | AvatarPlay',
        url: 'https://avatarplay.in/3d-action',
        description:
          `Curated collection of ${arcadeGames.length} free online 3D racing, drift, mech action, flight, FPS, fighting, sports, and open-world browser games playable without downloads.`,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: arcadeGames.length,
          itemListElement: arcadeGames.map((game, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: game.title,
            url: `https://avatarplay.in/game/${game.id}`,
          })),
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: ARCADE_FAQS.map((faq) => ({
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
    <main className="min-h-screen bg-[#07090f] text-slate-100 pb-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Slim Arcade Header — Compact so games show immediately above the fold */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.12),transparent_60%),linear-gradient(to_bottom,rgba(15,23,42,0.9),#07090f)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 relative">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Link
                  href="/"
                  prefetch={false}
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 px-2.5 py-1 text-slate-300 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Home</span>
                </Link>
                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 px-2.5 py-1 font-bold text-cyan-300">
                  <Flame className="w-3 h-3 text-orange-400" />
                  3D Action &amp; Racing Hub
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                3D Browser Games Arcade
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
                {arcadeGames.length} curated 3D racing, open-world, drift &amp; street classics —
                instant WebGL play with zero installs.
              </p>
            </div>

            {/* Compact Arcade Stat Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 border border-white/10 px-3 py-1.5">
                <Gamepad2 className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-bold text-white">{arcadeGames.length}</span>
                <span className="text-slate-400">3D Games</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 border border-white/10 px-3 py-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-bold text-white">{totalInstant}</span>
                <span className="text-slate-400">Instant Embed</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/90 border border-white/10 px-3 py-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-slate-300 font-semibold">100% Free</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 space-y-6">
        {/* Top Adsterra Placement */}
        <AdsterraBanner className="mx-auto" />

        {/* Interactive Compact Arcade Grid */}
        <ThreeDActionArcade games={arcadeGames} />

        {/* Bottom Adsterra Placement */}
        <AdsterraBanner className="mx-auto pt-2" />

        {/* Compact Info Strip */}
        <div className="rounded-xl border border-white/10 bg-slate-900/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              <strong className="text-slate-200">Pro Tip:</strong> &ldquo;Instant&rdquo; games run
              directly inside AvatarPlay. &ldquo;Play Tab&rdquo; games open in full-screen browser
              mode for optimal WebGL &amp; WebAssembly speed.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/racing-games"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 text-white font-semibold transition-colors"
            >
              <span>Racing Hub</span>
            </Link>
            <Link
              href="/indian-games"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 text-white font-semibold transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Indian Viral Games</span>
            </Link>
            <Link
              href="/horror-games"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 text-white font-semibold transition-colors"
            >
              <span>Horror Games</span>
            </Link>
            <Link
              href="/mobile-games"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 text-white font-semibold transition-colors"
            >
              <span>Mobile Browser</span>
            </Link>
            <Link
              href="/submit-game"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 px-3 py-1.5 text-cyan-300 font-semibold transition-colors"
            >
              <span>Submit 3D Game</span>
            </Link>
          </div>
        </div>

        {/* SEO Content & FAQs Section (Below cards & ads — zero impact on above-the-fold layout) */}
        <section
          aria-labelledby="browser-games-seo-heading"
          className="rounded-2xl border border-white/10 bg-slate-900/40 p-5 sm:p-7 space-y-6"
        >
          <div className="space-y-2 max-w-4xl">
            <h2
              id="browser-games-seo-heading"
              className="text-lg sm:text-xl font-bold text-white"
            >
              Play Free Online Games &amp; 3D Browser Games — No Download Needed
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Welcome to the AvatarPlay 3D Arcade — a handpicked hub of{' '}
              <strong className="text-slate-200">free online games</strong> and{' '}
              <strong className="text-slate-200">free browser games</strong> built with modern WebGL
              and WebAssembly. Whether you want high-speed circuit racing, street drifting, multiplayer
              arena shooters, motocross stunts, or cozy open-world drives, every title launches
              instantly in your browser without heavy downloads or installs. Looking for trending Indian
              hits instead? Check out our{' '}
              <Link href="/indian-games" prefetch={false} className="text-cyan-400 hover:underline font-medium">
                Viral Indian Meme &amp; Indie Games
              </Link>{' '}
              or explore all{' '}
              <Link href="/racing-games" prefetch={false} className="text-cyan-400 hover:underline font-medium">
                Free 3D Racing Browser Games
              </Link>
              .
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            {ARCADE_FAQS.map((faq) => (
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
