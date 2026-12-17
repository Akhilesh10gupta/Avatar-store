'use client';

import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Game } from '@/lib/firestore';
import { getOptimizedImage, getAICardImage } from '@/lib/cloudinary';
import { cn } from '@/lib/utils';

interface HeroProps {
    latestGames: Game[];
    popularGames: Game[];
}

function getCleanHeroTitle(rawTitle: string): string {
    return rawTitle.replace(/\s*\|\s*Avatar\s*Play\s*$/i, '').trim();
}

const Hero = ({ latestGames = [], popularGames = [] }: HeroProps) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [activeMobileIndex, setActiveMobileIndex] = useState(0);
    const [isDesktop, setIsDesktop] = useState(false);

    // Only mount Desktop 1200x800 hero assets on >= 768px viewports so Mobile never preloads hidden desktop covers
    useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return;
        const mq = window.matchMedia('(min-width: 768px)');
        const update = () => setIsDesktop(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);

    const heroGames = (() => {
        if (!latestGames.length && !popularGames.length) return [];
        const latest = latestGames.slice(0, 3);
        const popular = popularGames
            .filter(g => !latest.some(l => l.id === g.id))
            .slice(0, 3);
        return [...latest, ...popular];
    })();

    const handleMobileScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const container = e.currentTarget;
        const containerCenter = container.scrollLeft + container.offsetWidth / 2;
        const children = Array.from(container.children) as HTMLElement[];

        let closestIndex = 0;
        let minDistance = Infinity;
        children.forEach((child, index) => {
            const childCenter = child.offsetLeft + child.offsetWidth / 2;
            const distance = Math.abs(containerCenter - childCenter);
            if (distance < minDistance) {
                minDistance = distance;
                closestIndex = index;
            }
        });
        setActiveMobileIndex(closestIndex);
    };

    useEffect(() => {
        if (!isDesktop || heroGames.length === 0) return;
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % heroGames.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [isDesktop, heroGames.length, currentIndex]);

    if (heroGames.length === 0) return null;

    const activeGame = heroGames[currentIndex];
    const activeTitle = getCleanHeroTitle(activeGame.title);
    const activeActionLabel = activeGame.platform === 'Web' || activeGame.webPlayUrl ? 'Play Now' : 'Download Now';

    return (
        <div className="w-full my-6 md:my-8 relative">
            {/* Mobile Hero (Carousel) */}
            <div className="md:hidden w-full relative">
                <div
                    className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-4 px-4 pb-8"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    onScroll={handleMobileScroll}
                >
                    {heroGames.map((game, index) => {
                        const heroWidth = index === 0 ? 540 : 420;
                        const heroHeight = index === 0 ? 720 : 560;
                        const cleanTitle = getCleanHeroTitle(game.title);
                        const actionLabel = game.platform === 'Web' || game.webPlayUrl ? 'Play Now' : 'Download';
                        return (
                            <div
                                key={game.id}
                                className="relative min-w-[75vw] h-[55vh] snap-center rounded-[32px] overflow-hidden shrink-0 shadow-xl border border-white/5 bg-neutral-900"
                            >
                                <Link href={`/game/${game.id}`} prefetch={false} aria-label={cleanTitle} className="block relative w-full h-full">
                                    <Image
                                        src={
                                            game.cardImage
                                                ? getOptimizedImage(game.cardImage, heroWidth, heroHeight, 'good') + (game.updatedAt ? `?v=${new Date(game.updatedAt).getTime()}` : '')
                                                : getAICardImage(game.coverImage, heroWidth, heroHeight, game.title, 'good')
                                        }
                                        alt={cleanTitle}
                                        fill
                                        className="object-cover object-top"
                                        priority={index === 0}
                                        loading={index === 0 ? 'eager' : 'lazy'}
                                        fetchPriority={index === 0 ? 'high' : 'low'}
                                    />
                                    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />

                                    <div className="absolute inset-x-0 bottom-0 p-4 w-full flex items-center justify-between gap-2 z-10">
                                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                            <span className="px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-white/25 shadow-md text-white text-xs font-medium">
                                                {game.price !== '0' && game.price ? `₹${game.price}` : 'Free'}
                                            </span>
                                            <span className="px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-white/25 shadow-md text-white text-xs font-medium truncate max-w-[125px]">
                                                {game.genre}
                                            </span>
                                        </div>

                                        <span className="px-4 py-2 rounded-xl bg-primary text-primary-foreground border border-white/85 ring-2 ring-black/75 shadow-[0_6px_20px_rgba(0,0,0,0.85)] text-xs font-bold whitespace-nowrap flex items-center gap-1.5 shrink-0">
                                            {actionLabel} <ArrowRight className="w-3.5 h-3.5" />
                                        </span>
                                    </div>
                                </Link>
                            </div>
                        );
                    })}
                </div>

                {/* Pagination Dots */}
                <div className="flex justify-center gap-1.5 absolute bottom-0 left-0 right-0">
                    {heroGames.map((_, idx) => (
                        <div
                            key={idx}
                            className={cn(
                                'w-1.5 h-1.5 rounded-full transition-all duration-300',
                                idx === activeMobileIndex ? 'bg-white w-4' : 'bg-white/20'
                            )}
                        />
                    ))}
                </div>
            </div>

            {/* Desktop Hero (Grid) */}
            <section className="hidden md:grid grid-cols-1 lg:grid-cols-4 gap-6 h-[440px] lg:h-[500px] xl:h-[520px] w-full">
                {/* Main Stage (3 cols) - Artwork-First 16:9 */}
                <Link
                    href={`/game/${activeGame.id}`}
                    prefetch={false}
                    aria-label={activeTitle}
                    className="lg:col-span-3 relative rounded-3xl overflow-hidden group bg-neutral-900 block"
                >
                    {isDesktop && (
                        <div key={activeGame.id} className="absolute inset-0 animate-in fade-in duration-500">
                            <img
                                src={getAICardImage(activeGame.coverImage, 1280, 720)}
                                alt={activeTitle}
                                className="w-full h-full object-cover object-center"
                                decoding="async"
                            />
                            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />
                        </div>
                    )}

                    {/* Minimal Corner Overlay (zero big text over artwork) */}
                    <div className="absolute inset-x-0 bottom-0 p-5 md:p-7 flex items-end justify-between gap-4 z-10">
                        <div key={`tags-${activeGame.id}`} className="flex flex-wrap items-center gap-2.5 animate-in fade-in duration-300">
                            <span className="px-3 py-1.5 rounded-lg bg-black/75 backdrop-blur-md border border-white/25 shadow-md text-white text-xs md:text-sm font-medium">
                                {activeGame.genre}
                            </span>
                            <span className="px-3 py-1.5 rounded-lg bg-black/75 backdrop-blur-md border border-white/25 shadow-md text-white text-xs md:text-sm font-medium">
                                {activeGame.platform === 'Both' ? 'PC & Android' : activeGame.platform === 'Web' ? 'Web Game' : activeGame.platform}
                            </span>
                        </div>

                        <span className="px-6 py-3.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 border-2 border-white/85 ring-2 ring-black/75 shadow-[0_10px_28px_rgba(0,0,0,0.85)] text-base font-bold whitespace-nowrap flex items-center gap-2 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]">
                            {activeActionLabel} <ArrowRight className="w-5 h-5" />
                        </span>
                    </div>
                </Link>

                {/* Right List (1 col) */}
                <div className="hidden lg:flex flex-col justify-between gap-1.5 h-full overflow-hidden py-0.5">
                    {heroGames.map((game, index) => (
                        <button
                            key={game.id}
                            onClick={() => setCurrentIndex(index)}
                            className={cn(
                                'relative flex items-center gap-3.5 px-3 py-2 rounded-xl transition-all duration-300 text-left group w-full overflow-hidden flex-1 min-h-0',
                                currentIndex === index
                                    ? 'bg-secondary/35 ring-1 ring-white/10 shadow-lg'
                                    : 'hover:bg-secondary/50 hover:pl-4 opacity-70 hover:opacity-100'
                            )}
                        >
                            {currentIndex === index && (
                                <div key={`bar-${currentIndex}`} className="absolute inset-0 bg-secondary/80 z-0 animate-hero-progress" />
                            )}

                            <div className="relative w-11 h-14 rounded-lg overflow-hidden shrink-0 shadow-sm border border-white/5 z-10 bg-neutral-900">
                                {isDesktop && (
                                    <Image
                                        src={
                                            game.cardImage
                                                ? getOptimizedImage(game.cardImage, 120, 160, 'eco')
                                                : getAICardImage(game.coverImage, 120, 160, undefined, 'eco')
                                        }
                                        alt={getCleanHeroTitle(game.title)}
                                        fill
                                        loading="lazy"
                                        className="object-cover"
                                    />
                                )}
                            </div>

                            <span className={cn(
                                'font-medium text-sm line-clamp-2 z-10 relative transition-colors',
                                currentIndex === index ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'
                            )}>
                                {getCleanHeroTitle(game.title)}
                            </span>
                        </button>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Hero;
