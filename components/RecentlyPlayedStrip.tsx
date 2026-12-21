'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { History, Play, Trash2 } from 'lucide-react';
import {
  clearRecentGames,
  readRecentGames,
  RECENT_GAMES_EVENT,
  type RecentGameEntry,
} from '@/lib/recent-games';

/**
 * Compact browser-only "Recently Played" strip rendered above Featured Games
 * for returning visitors. Renders nothing for first-time visitors (0 plays).
 */
export default function RecentlyPlayedStrip() {
  const [recentGames, setRecentGames] = useState<RecentGameEntry[]>([]);

  useEffect(() => {
    const sync = () => setRecentGames(readRecentGames());
    sync();
    window.addEventListener(RECENT_GAMES_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(RECENT_GAMES_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  if (recentGames.length === 0) {
    return null;
  }

  return (
    <section aria-label="Recently Played Games" className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-cyan-400" />
          <h2 className="text-base sm:text-lg font-bold text-white">Recently Played</h2>
        </div>

        <button
          type="button"
          onClick={clearRecentGames}
          aria-label="Clear recently played games"
          className="inline-flex items-center gap-1 text-[11px] font-medium text-white/50 hover:text-white/90 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          <span>Clear</span>
        </button>
      </div>

      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide px-1">
        {recentGames.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            prefetch={false}
            className="group shrink-0 w-[210px] sm:w-[235px] rounded-xl border border-white/10 bg-[#0d0e14] hover:border-cyan-400/50 hover:bg-[#131620] p-2 flex items-center gap-2.5 transition-colors duration-200"
          >
            <div className="relative w-14 h-10 rounded-lg overflow-hidden bg-slate-950 shrink-0 border border-white/10">
              <img
                src={item.image || '/logo.png'}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate group-hover:text-cyan-300 transition-colors">
                {item.title}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                {item.is3D && (
                  <span className="rounded bg-cyan-500/20 text-cyan-300 px-1 py-0.2 text-[9px] font-bold">
                    3D
                  </span>
                )}
                <span className="text-[10px] text-slate-400 truncate">
                  {item.genre || 'Continue Playing'}
                </span>
              </div>
            </div>

            <span className="w-7 h-7 rounded-full bg-cyan-500/15 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-slate-950 flex items-center justify-center shrink-0 transition-colors">
              <Play className="w-3 h-3 fill-current" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
