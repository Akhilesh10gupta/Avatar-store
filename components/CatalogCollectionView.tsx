'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Flame, Search, SearchX, Sparkles, Trophy, X } from 'lucide-react';
import type { Game } from '@/lib/firestore';
import { matchesHomepageFilter, type HomepageFilterTab } from '@/lib/game-filters';
import GameCard from '@/components/GameCard';
import AdsterraBanner from '@/components/AdsterraBanner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const FILTER_TABS: HomepageFilterTab[] = [
    'All',
    'Racing & Bikes',
    'Indian Viral',
    'Action & Horror',
    'Arcade & Fun',
];

interface CatalogCollectionViewProps {
    initialGames: Game[];
    mode: 'top-rated' | 'new-arrivals';
}

/**
 * Shared responsive catalog listing view for /top-rated and /new-arrivals,
 * avoiding duplicate search/filter layouts while keeping header spacing compact.
 */
export default function CatalogCollectionView({ initialGames, mode }: CatalogCollectionViewProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFilter, setSelectedFilter] = useState<HomepageFilterTab>('All');

    const isTopRated = mode === 'top-rated';

    const filteredGames = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return initialGames.filter((game) => {
            const matchesSearch =
                !q ||
                game.title.toLowerCase().includes(q) ||
                (game.genre || '').toLowerCase().includes(q);
            const matchesTab = matchesHomepageFilter(game, selectedFilter);
            return matchesSearch && matchesTab;
        });
    }, [initialGames, searchQuery, selectedFilter]);

    return (
        <main className="min-h-screen bg-[#07090f] text-slate-100 pb-16">
            {/* Compact Header matching other SEO hubs (no dead top gap under sticky Navbar) */}
            <section
                className={`relative overflow-hidden border-b border-white/10 ${
                    isTopRated
                        ? 'bg-[radial-gradient(ellipse_at_top,rgba(234,179,8,0.16),transparent_60%),linear-gradient(to_bottom,rgba(15,23,42,0.9),#07090f)]'
                        : 'bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.16),transparent_60%),linear-gradient(to_bottom,rgba(15,23,42,0.9),#07090f)]'
                }`}
            >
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
                                <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold border ${
                                        isTopRated
                                            ? 'bg-yellow-500/15 border-yellow-400/30 text-yellow-300'
                                            : 'bg-cyan-500/15 border-cyan-400/30 text-cyan-300'
                                    }`}
                                >
                                    {isTopRated ? (
                                        <>
                                            <Trophy className="w-3 h-3" />
                                            <span>Community Favorites</span>
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-3 h-3" />
                                            <span>Latest 20 Fresh Drops</span>
                                        </>
                                    )}
                                </span>
                            </div>

                            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white flex items-center gap-2.5">
                                {isTopRated ? 'Top Rated Games' : 'New Free Browser & 3D Games'}
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
                                {isTopRated
                                    ? 'Most-played and highest-rated browser & mobile games ranked by the AvatarPlay community.'
                                    : 'Play the newest 20 releases added across AvatarPlay Homepage and 3D Action Arcade — zero installs required.'}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 text-xs shrink-0">
                            <Link
                                href="/3d-action"
                                prefetch={false}
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 px-4 py-2.5 font-bold text-white shadow-lg shadow-cyan-500/20 transition-all"
                            >
                                <Flame className="w-4 h-4" />
                                <span>3D Action Arcade</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                            <Link
                                href={isTopRated ? '/new-arrivals' : '/top-rated'}
                                prefetch={false}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 px-3.5 py-2.5 font-semibold text-white transition-colors"
                            >
                                <span>{isTopRated ? 'New Drops' : 'Top Rated'}</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 space-y-6">
                <AdsterraBanner className="mx-auto" />

                {/* Clean Wrapped Filter & Search Bar (no cut-off horizontal scroll pills) */}
                <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between rounded-xl bg-slate-900/90 border border-white/10 p-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                        {FILTER_TABS.map((tab) => {
                            const active = selectedFilter === tab;
                            return (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setSelectedFilter(tab)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border cursor-pointer ${
                                        active
                                            ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                                            : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    {tab}
                                </button>
                            );
                        })}
                    </div>

                    <div className="relative w-full md:w-64 shrink-0">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search titles, genres..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 pr-9 h-9 bg-slate-950/80 border-white/10 text-sm"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                aria-label="Clear search"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Games Grid */}
                {filteredGames.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 animate-in fade-in duration-300">
                        {filteredGames.map((game) => (
                            <GameCard
                                key={game.id}
                                game={game}
                                rank={isTopRated ? initialGames.findIndex((g) => g.id === game.id) + 1 : undefined}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-muted-foreground text-center rounded-2xl border border-white/10 bg-slate-900/40">
                        <div className="bg-secondary/50 p-4 rounded-full mb-4">
                            <SearchX className="w-8 h-8 opacity-50" />
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-1">No matching games found</h3>
                        <p className="text-sm max-w-xs">
                            Try another filter or clear your search query.
                        </p>
                        <Button
                            variant="ghost"
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedFilter('All');
                            }}
                            className="mt-4 text-primary"
                        >
                            Clear all filters
                        </Button>
                    </div>
                )}
            </div>
        </main>
    );
}
