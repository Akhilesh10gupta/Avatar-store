import Link from 'next/link';
import { ChevronRight, Download, Gamepad2, Play } from 'lucide-react';
import { Game } from '@/lib/firestore';
import { getGamesAdmin, toCatalogCardGames } from '@/lib/firestore-admin';
import { getAICardImage, getOptimizedImage } from '@/lib/cloudinary';
import { getCleanGameTitle } from '@/lib/text-utils';

interface MoreGamesStripProps {
    currentGameId: string;
    currentGenre?: string;
    limit?: number;
}

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=600&auto=format&fit=crop';

function getGenreTokens(genre?: string): string[] {
    if (!genre) return [];
    return genre
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((token) => token.length >= 3);
}

function buildCompactCardUrl(game: Game): string {
    const sourceUrl = game.cardImage || game.coverImage || FALLBACK_IMAGE;
    const versionSuffix = game.updatedAt ? `?v=${new Date(game.updatedAt).getTime()}` : '';
    const raw = game.cardImage
        ? getOptimizedImage(sourceUrl, 280, 373, 'eco')
        : getAICardImage(sourceUrl, 280, 373, game.title, 'eco');
    return raw + versionSuffix;
}

/**
 * Deterministic, zero-client-JS horizontal game strip rendered right below the player
 * so mobile and desktop visitors can jump straight into related/other games.
 */
export default async function MoreGamesStrip({
    currentGameId,
    currentGenre,
    limit = 10,
}: MoreGamesStripProps) {
    let candidates: Game[] = [];

    try {
        const allGames = await getGamesAdmin();
        candidates = toCatalogCardGames(allGames).filter((g) => g.id && g.id !== currentGameId);
    } catch {
        return null;
    }

    if (candidates.length === 0) return null;

    const targetTokens = getGenreTokens(currentGenre);
    const ranked = [...candidates].sort((a, b) => {
        const aTokens = getGenreTokens(a.genre);
        const bTokens = getGenreTokens(b.genre);
        const aGenreHits = targetTokens.filter((t) => aTokens.includes(t)).length;
        const bGenreHits = targetTokens.filter((t) => bTokens.includes(t)).length;
        if (bGenreHits !== aGenreHits) return bGenreHits - aGenreHits;

        const aWeb = a.platform === 'Web' && a.webPlayUrl ? 1 : 0;
        const bWeb = b.platform === 'Web' && b.webPlayUrl ? 1 : 0;
        if (bWeb !== aWeb) return bWeb - aWeb;

        return (b.downloadCount || 0) - (a.downloadCount || 0);
    });

    const picks = ranked.slice(0, limit);

    return (
        <section aria-label="Play Next and More Games" className="space-y-3 pt-1">
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
                    <Gamepad2 className="w-5 h-5 text-cyan-400 shrink-0" />
                    <span>Play Next • More Games</span>
                </h2>
                <Link
                    href="/browse"
                    prefetch={false}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors shrink-0"
                >
                    <span>Browse All</span>
                    <ChevronRight className="w-4 h-4" />
                </Link>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide">
                {picks.map((game) => {
                    const isWeb = game.platform === 'Web' && Boolean(game.webPlayUrl);
                    const cleanTitle = getCleanGameTitle(game.title);
                    return (
                        <Link
                            key={game.id}
                            href={`/game/${game.id}`}
                            prefetch={false}
                            className="group w-[136px] sm:w-[160px] shrink-0 snap-start rounded-xl bg-card/70 border border-border/50 hover:border-cyan-400/50 overflow-hidden transition-all"
                        >
                            <div className="relative aspect-[3/4] overflow-hidden bg-neutral-900">
                                <img
                                    src={buildCompactCardUrl(game)}
                                    alt={cleanTitle}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                />
                                <span
                                    className={
                                        isWeb
                                            ? 'absolute top-2 right-2 px-2 py-0.5 rounded-full bg-cyan-500/90 text-white text-[10px] font-bold flex items-center gap-1 shadow-md'
                                            : 'absolute top-2 right-2 px-2 py-0.5 rounded-full bg-primary/90 text-white text-[10px] font-bold flex items-center gap-1 shadow-md'
                                    }
                                >
                                    {isWeb ? <Play className="w-2.5 h-2.5 fill-current" /> : <Download className="w-2.5 h-2.5" />}
                                    {isWeb ? 'Play' : 'Get'}
                                </span>
                            </div>

                            <div className="p-2.5 space-y-0.5">
                                <p className="text-xs sm:text-sm font-semibold text-foreground line-clamp-1 group-hover:text-cyan-400 transition-colors">
                                    {cleanTitle}
                                </p>
                                <p className="text-[11px] text-muted-foreground line-clamp-1">
                                    {game.genre || 'Game'}
                                </p>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}
