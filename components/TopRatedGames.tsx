'use client';

import { useRef, useState, useEffect } from 'react';
import Link from "next/link";
import { ChevronLeft, ChevronRight, Trophy } from "lucide-react";
import GameCard from "@/components/GameCard";
import { Game } from "@/lib/firestore";
import { cn } from "@/lib/utils";

interface TopRatedGamesProps {
    games: Game[];
}

const INITIAL_SLIDER_CARDS = 8;

export default function TopRatedGames({ games }: TopRatedGamesProps) {
    const sortedGames = [...games].sort((a, b) => {
        const downloadsA = a.downloadCount || 0;
        const downloadsB = b.downloadCount || 0;
        if (downloadsA !== downloadsB) {
            return downloadsB - downloadsA;
        }
        return (b.rating || 0) - (a.rating || 0);
    });

    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(sortedGames.length > 2);
    const [showAll, setShowAll] = useState(false);

    const visibleGames = showAll ? sortedGames : sortedGames.slice(0, INITIAL_SLIDER_CARDS);

    const checkScroll = () => {
        if (scrollContainerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10 || (!showAll && sortedGames.length > INITIAL_SLIDER_CARDS));
        }
    };

    useEffect(() => {
        checkScroll();
        window.addEventListener('resize', checkScroll);
        return () => window.removeEventListener('resize', checkScroll);
    }, [games, showAll]);

    const expandAll = () => {
        if (!showAll && sortedGames.length > INITIAL_SLIDER_CARDS) {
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
                <Link href="/top-rated" prefetch={false} className="group flex items-center gap-1 cursor-pointer">
                    <h2 className="text-xl font-bold text-white group-hover:text-white/90 transition-colors flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-yellow-500" />
                        Top Rated Games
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

            {/* Slider */}
            <div className="relative" onMouseEnter={expandAll} onTouchStart={expandAll}>
                <div
                    ref={scrollContainerRef}
                    onScroll={() => {
                        expandAll();
                        checkScroll();
                    }}
                    className="flex gap-4 overflow-x-auto pb-4 pt-6 md:mx-0 md:px-0 scrollbar-hide snap-x snap-mandatory scroll-smooth"
                >
                    {visibleGames.map((game, index) => (
                        <div key={game.id} className="min-w-[calc(50%-8px)] md:min-w-[calc(25%-12px)] snap-start relative">
                            <GameCard game={game} variant="clean" rank={index + 1} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
