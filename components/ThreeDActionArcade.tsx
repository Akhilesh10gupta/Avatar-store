'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  Gamepad2,
  Info,
  Play,
  Search,
  Sparkles,
  Star,
  X,
  Zap,
} from 'lucide-react';

export type { ActionCategory, ActionGameCard } from '@/lib/action-games';
import type { ActionCategory, ActionGameCard } from '@/lib/action-games';
import { recordRecentGame } from '@/lib/recent-games';

const CATEGORIES: Array<'All' | ActionCategory> = [
  'All',
  'Racing & Drift',
  'Open World',
  'Action & Sports',
];

interface ThreeDActionArcadeProps {
  games: ActionGameCard[];
}

export default function ThreeDActionArcade({ games }: ThreeDActionArcadeProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ActionCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: games.length };
    for (const game of games) {
      counts[game.category] = (counts[game.category] || 0) + 1;
    }
    return counts;
  }, [games]);

  const newlyAddedGames = useMemo(() => {
    return games.filter((game) => game.isNew).reverse().slice(0, 4);
  }, [games]);

  const handleTrackPlay = (game: ActionGameCard) => {
    recordRecentGame({
      id: game.id,
      title: game.title,
      image: game.cardImage,
      genre: game.genre,
      href: `/game/${game.id}`,
      is3D: true,
    });
  };

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return games.filter((game) => {
      if (selectedCategory !== 'All' && game.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        game.title.toLowerCase().includes(q) ||
        game.tagline.toLowerCase().includes(q) ||
        game.genre.toLowerCase().includes(q)
      );
    });
  }, [games, selectedCategory, searchQuery]);

  return (
    <div className="space-y-4">
      {/* Newly Added Spotlight Strip (Zero DB calls — static client slice) */}
      {newlyAddedGames.length > 0 && (
        <section
          aria-label="Newly added 3D games"
          className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/[0.08] via-slate-900/95 to-emerald-500/[0.08] p-3 sm:p-4 shadow-lg shadow-cyan-950/20"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 shadow-sm">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-black tracking-tight text-white flex items-center gap-2">
                  <span>Newly Added</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Fresh Drops
                  </span>
                </h2>
                <p className="text-[11px] text-slate-400 hidden sm:block">
                  Latest 3D browser games added to the arcade — instant play with zero downloads
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-cyan-300/90 bg-cyan-500/10 border border-cyan-400/20 rounded-full px-2.5 py-0.5 shrink-0">
              {newlyAddedGames.length} New
            </span>
          </div>

          <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 snap-x snap-mandatory">
            {newlyAddedGames.map((game) => {
              const isExternal = Boolean(game.externalPlayUrl);
              return (
                <article
                  key={`new-${game.id}`}
                  className="group min-w-[235px] sm:min-w-0 snap-start rounded-xl overflow-hidden bg-slate-950/90 border border-white/10 hover:border-cyan-400/60 transition-all duration-200 flex flex-col shadow-md"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                    <img
                      src={game.cardImage}
                      alt={game.title}
                      loading="eager"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent" />

                    <div className="absolute top-2 left-2 flex items-center gap-1">
                      <span className="rounded-md bg-gradient-to-r from-emerald-400 to-cyan-400 px-1.5 py-0.5 text-[10px] font-black tracking-wide text-slate-950 shadow-sm">
                        NEW
                      </span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-sm ${game.badgeColor}`}
                      >
                        {game.badge}
                      </span>
                    </div>

                    <span
                      className={`absolute top-2 right-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold shadow-sm ${
                        isExternal ? 'bg-amber-500 text-slate-950' : 'bg-cyan-500 text-slate-950'
                      }`}
                    >
                      {isExternal ? (
                        <>
                          <ExternalLink className="w-2.5 h-2.5" />
                          <span>New Tab</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-2.5 h-2.5 fill-current" />
                          <span>Instant</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div className="p-2.5 flex flex-col flex-1 gap-1.5">
                    <h3 className="font-bold text-xs sm:text-sm text-white leading-snug line-clamp-1 group-hover:text-cyan-300 transition-colors">
                      {game.title}
                    </h3>
                    <p className="text-[11px] text-slate-400 line-clamp-1">
                      {game.tagline}
                    </p>
                    <div className="mt-auto pt-1 flex items-center gap-1.5">
                      {isExternal ? (
                        <a
                          href={game.externalPlayUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => handleTrackPlay(game)}
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs py-1.5 px-2 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Play Tab</span>
                        </a>
                      ) : (
                        <Link
                          href={`/play/${game.id}`}
                          prefetch={false}
                          onClick={() => handleTrackPlay(game)}
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs py-1.5 px-2 shadow-sm shadow-cyan-500/20 transition-all"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Play Now</span>
                        </Link>
                      )}
                      <Link
                        href={`/game/${game.id}`}
                        prefetch={false}
                        title={`${game.title} details`}
                        aria-label={`View details for ${game.title}`}
                        className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white p-1.5 transition-colors"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Compact Filter & Search Toolbar (100% Client-side — zero DB/origin calls) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl bg-slate-900/90 border border-white/10 p-2.5 sm:p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            const count = categoryCounts[category] || 0;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-cyan-500 text-slate-950 shadow-sm shadow-cyan-500/30'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span>{category}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    active ? 'bg-slate-950/20 text-slate-950' : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search 3D games..."
            aria-label="Search 3D games"
            className="w-full rounded-lg bg-slate-950/80 border border-white/10 pl-8 pr-8 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Compact Responsive 3D Arcade Grid (2 cols mobile, 3 tablet, 4 desktop) */}
      {filteredGames.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-slate-900/50 py-12 px-4 text-center">
          <Gamepad2 className="w-8 h-8 text-slate-500 mx-auto mb-2" />
          <p className="text-sm font-semibold text-white">No matching 3D games found</p>
          <p className="text-xs text-slate-400 mt-1 mb-3">
            Try switching category or clearing your search filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs px-3 py-1.5 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredGames.map((game) => {
            const isExternal = Boolean(game.externalPlayUrl);
            return (
              <article
                key={game.id}
                className="group rounded-xl overflow-hidden bg-slate-900/90 border border-white/10 hover:border-cyan-400/50 transition-colors duration-200 flex flex-col [content-visibility:auto] [contain-intrinsic-size:auto_280px]"
              >
                {/* Compact 16:10 Thumbnail */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
                  <img
                    src={game.cardImage}
                    alt={game.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

                  {/* Top Left Badge */}
                  <div className="absolute top-2 left-2 flex items-center gap-1">
                    {game.isNew && (
                      <span className="rounded-md bg-gradient-to-r from-emerald-400 to-cyan-400 px-1.5 py-0.5 text-[10px] font-black tracking-wide text-slate-950 shadow-sm">
                        NEW
                      </span>
                    )}
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-sm ${game.badgeColor}`}
                    >
                      {game.badge}
                    </span>
                  </div>

                  {/* Top Right Play Mode Pill */}
                  <span
                    className={`absolute top-2 right-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold shadow-sm ${
                      isExternal
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-cyan-500 text-slate-950'
                    }`}
                  >
                    {isExternal ? (
                      <>
                        <ExternalLink className="w-2.5 h-2.5" />
                        <span>New Tab</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-2.5 h-2.5 fill-current" />
                        <span>Instant</span>
                      </>
                    )}
                  </span>

                  {/* Bottom Meta Row inside Image */}
                  <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[11px] font-semibold text-slate-200">
                    <span className="inline-flex items-center gap-1 bg-black/75 rounded px-1.5 py-0.5">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      {game.rating.toFixed(1)}
                    </span>
                    <span className="bg-black/75 rounded px-1.5 py-0.5 text-[10px] text-slate-200">
                      {game.plays} plays
                    </span>
                  </div>
                </div>

                {/* Compact Card Body */}
                <div className="p-2.5 sm:p-3 flex flex-col flex-1 gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-bold text-xs sm:text-sm text-white leading-snug line-clamp-1 group-hover:text-cyan-300 transition-colors">
                      {game.title}
                    </h2>
                  </div>

                  <p className="text-[11px] sm:text-xs text-slate-400 line-clamp-1 sm:line-clamp-2 leading-relaxed">
                    {game.tagline}
                  </p>

                  {/* Compact Genre & Mode Note */}
                  <div className="text-[10px] font-medium text-slate-500 line-clamp-1">
                    {game.genre}
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-auto pt-1.5 flex items-center gap-1.5">
                    {isExternal ? (
                      <a
                        href={game.externalPlayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleTrackPlay(game)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs py-1.5 px-2.5 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Play Tab</span>
                      </a>
                    ) : (
                      <Link
                        href={`/play/${game.id}`}
                        prefetch={false}
                        onClick={() => handleTrackPlay(game)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs py-1.5 px-2.5 shadow-sm shadow-cyan-500/20 transition-all"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Play Now</span>
                      </Link>
                    )}

                    <Link
                      href={`/game/${game.id}`}
                      prefetch={false}
                      title={`${game.title} details`}
                      aria-label={`View details for ${game.title}`}
                      className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white p-1.5 transition-colors"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
