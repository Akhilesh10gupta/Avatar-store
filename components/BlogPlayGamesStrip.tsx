import Link from 'next/link';
import { ArrowRight, Flame, Gamepad2, Zap } from 'lucide-react';
import { ACTION_GAMES } from '@/lib/action-games';

const HUB_CHIPS = [
  { label: '3D Action', href: '/3d-action' },
  { label: 'Racing', href: '/racing-games' },
  { label: 'Indian Viral', href: '/indian-games' },
  { label: 'Horror', href: '/horror-games' },
  { label: 'Mobile Web', href: '/mobile-games' },
];

/**
 * Lightweight zero-DB-read games discovery strip rendered at the end of blog articles
 * to convert Google Search blog readers into instant browser game players.
 */
export default function BlogPlayGamesStrip() {
  // Static instant-play picks (no Firestore queries, zero Vercel/Firebase overhead)
  const picks = ACTION_GAMES.filter((g) => !g.externalPlayUrl).slice(0, 4);

  return (
    <section
      aria-labelledby="blog-play-games-heading"
      className="mt-10 rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-slate-900/95 via-slate-900/85 to-cyan-950/35 p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-400">
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>Free Instant Play • Zero Download</span>
          </div>
          <h3 id="blog-play-games-heading" className="text-lg sm:text-xl font-bold text-white">
            Play Top Free 3D &amp; Mobile Browser Games
          </h3>
        </div>
        <Link
          href="/3d-action"
          prefetch={false}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 px-4 py-2 text-xs font-bold text-white shrink-0 shadow-lg shadow-cyan-500/20 transition-all"
        >
          <Flame className="w-3.5 h-3.5" />
          <span>Explore All {ACTION_GAMES.length} Games</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Category Hubs (Internal SEO Bridge — zero layout bloat) */}
      <div className="flex flex-wrap items-center gap-2">
        {HUB_CHIPS.map((chip) => (
          <Link
            key={chip.href}
            href={chip.href}
            prefetch={false}
            className="rounded-full border border-white/10 bg-white/5 hover:bg-cyan-500/15 hover:border-cyan-400/40 px-3 py-1 text-xs font-semibold text-slate-200 hover:text-cyan-300 transition-colors"
          >
            {chip.label}
          </Link>
        ))}
      </div>

      {/* 4 Instant-Play Game Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {picks.map((game) => (
          <Link
            key={game.id}
            href={`/game/${game.id}`}
            prefetch={false}
            className="group rounded-xl overflow-hidden border border-white/10 bg-slate-950/80 hover:border-cyan-400/50 transition-colors"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
              <img
                src={game.cardImage}
                alt={game.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 rounded bg-cyan-500 px-1.5 py-0.5 text-[9px] font-bold text-slate-950">
                <Zap className="w-2.5 h-2.5 fill-current" />
                Play
              </span>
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
  );
}
