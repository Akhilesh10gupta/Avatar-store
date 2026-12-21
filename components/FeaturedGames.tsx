'use client';

import { useRef, useState, useEffect } from 'react';
import Link from "next/link";
import { ChevronLeft, ChevronRight, Flame } from "lucide-react";
import GameCard from "@/components/GameCard";
import { Game } from "@/lib/firestore";
import { cn } from "@/lib/utils";
import { matchesHomepageFilter, type HomepageFilterTab } from "@/lib/game-filters";

interface FeaturedGamesProps {
    games: Game[];
}

const INITIAL_SLIDER_CARDS = 8;
const FILTER_TABS: HomepageFilterTab[] = [
    'All',
    'Racing & Bikes',
    'Indian Viral',
    'Action & Horror',
    'Arcade & Fun',
];

export default function FeaturedGames({ games }: FeaturedGamesProps) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [activeFilter, setActiveFilter] = useState<HomepageFilterTab>('All');
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(games.length > 2);
    const [showAll, setShowAll] = useState(false);

    const filteredGames = activeFilter === 'All'
        ? games
        : games.filter((game) => matchesHomepageFilter(game, activeFilter));

    const visibleGames = showAll ? filteredGames : filteredGames.slice(0, INITIAL_SLIDER_CARDS);

    const checkScroll = () => {
        if (scrollContainerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(
                scrollLeft < scrollWidth - clientWidth - 10 ||
                (!showAll && filteredGames.length > INITIAL_SLIDER_CARDS)
            );
        }
    };

    useEffect(() => {
        checkScroll();
        window.addEventListener('resize', checkScroll);
        return () => window.removeEventListener('resize', checkScroll);
    }, [filteredGames.length, showAll, activeFilter]);

    const handleSelectFilter = (tab: HomepageFilterTab) => {
        setActiveFilter(tab);
        setShowAll(false);
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        }
    };

    const expandAll = () => {
        if (!showAll && filteredGames.length > INITIAL_SLIDER_CARDS) {
            setShowAll(true);
        }
    };

    const scroll = (direction: 'left' | 'right') => {
        if (direction === 'right') expandAll();
        if (scrollContainerRef.current) {
            const { clientWidth } = scrollContainerRef.current;
            const scrollAmount = clientWidth * 0.8;
            scrollContainerRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    return (
        <section className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between px-1">
                <Link href="/browse" prefetch={false} className="group flex items-center gap-1 cursor-pointer">
                    <h2 className="text-xl font-bold text-white group-hover:text-white/90 transition-colors">
                        Featured Games
                    </h2>
                    <ChevronRight className="w-5 h-5 text-white transform group-hover:translate-x-1 transition-transform" />
                </Link>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => scroll('left')}
                        disabled={!canScrollLeft}
                        className={cn(
                            "w-8 h-8 flex items-center justify-center rounded-full border border-white/20 bg-card/40 transition-colors text-white",
                            !canScrollLeft ? "opacity-30 cursor-not-allowed" : "hover:bg-white hover:text-black hover:border-transparent cursor-pointer"
                        )}
                        aria-label="Scroll left"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => scroll('right')}
                        disabled={!canScrollRight}
                        className={cn(
                            "w-8 h-8 flex items-center justify-center rounded-full border border-white/20 bg-card/40 transition-colors text-white",
                            !canScrollRight ? "opacity-30 cursor-not-allowed" : "hover:bg-white hover:text-black hover:border-transparent cursor-pointer"
                        )}
                        aria-label="Scroll right"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Quick Category Filter Pills + Direct 3D Action Funnel */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide px-1">
                {FILTER_TABS.map((tab) => {
                    const active = activeFilter === tab;
                    return (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => handleSelectFilter(tab)}
                            className={cn(
                                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer border",
                                active
                                    ? "bg-white text-black border-white shadow-sm"
                                    : "bg-white/5 text-white/75 border-white/10 hover:bg-white/10 hover:text-white"
                            )}
                        >
                            {tab}
                        </button>
                    );
                })}
                <Link
                    href="/3d-action"
                    prefetch={false}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold bg-gradient-to-r from-cyan-500/20 to-blue-600/20 border border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/30 transition-all"
                >
                    <Flame className="w-3.5 h-3.5 text-orange-400" />
                    <span>3D Action</span>
                </Link>
            </div>

            {/* Slider */}
            <div className="relative" onMouseEnter={expandAll} onTouchStart={expandAll}>
                <div
                    ref={scrollContainerRef}
                    onScroll={() => {
                        expandAll();
                        checkScroll();
                    }}
                    className="flex gap-4 overflow-x-auto pb-6 md:mx-0 md:px-2 md:pb-6 scrollbar-hide snap-x snap-mandatory scroll-smooth"
                >
                    {visibleGames.map((game) => (
                        <div key={game.id} className="min-w-[calc(50%-8px)] md:min-w-[calc(25%-12px)] snap-start relative">
                            <GameCard game={game} variant="clean" />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
