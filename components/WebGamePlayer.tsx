'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Game } from '@/lib/firestore';
import { Button } from '@/components/ui/Button';
import { 
    Play, 
    Maximize, 
    Minimize, 
    RotateCcw, 
    ExternalLink, 
    Globe, 
    Loader2, 
    Sparkles, 
    Gamepad2,
    ShieldAlert,
    ArrowLeftRight,
    Server,
    Dices
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { addUserXPAction, incrementUserDownloadAction } from '@/app/actions/userActions';
import { incrementDownloadAction } from '@/app/actions/gameActions';
import { claimActionCooldown, PLAY_COUNT_COOLDOWN_MS } from '@/lib/play-cooldown';
import { recordRecentGame } from '@/lib/recent-games';

interface WebGamePlayerProps {
    game: Game;
    autoPlay?: boolean;
    className?: string;
}

const INSTANT_PLAY_POOL = [
    'JwufsbLqsWoQkume00YE', // Awadh Undercity
    'E54qlj9nPpj0gQB5XSCQ', // Meter Down
    'hZYrC0hPPgQn37v8aFof', // Sunflower Drive
    'B5jVnWstVQzs6KiQJp11', // Gali Gali
    'UOMftvLObo1GuTDiMfHo', // Shuto Edenfall
    'EvHSENESyfYIWjlPY08v', // Strada: Passo Sera
    'ruin-circuit-3d',      // Ruin Circuit
    'kitewake-gp-3d',       // Kitewake GP: Iron Skies
    'browser-gp-3d',        // Browser GP
    'venge-io',             // Venge.io
    'aegis-3d',             // AEGIS
    'grandprem-io',         // GrandPrem.io
    'rallyrun-io',          // RallyRun.io
    'slow-roads-io',        // Slow Roads
];

export default function WebGamePlayer({ game, autoPlay = false, className = '' }: WebGamePlayerProps) {
    const router = useRouter();
    const { user } = useAuth();
    const [selectedSource, setSelectedSource] = useState<'primary' | 'alternate'>('primary');
    const [isPlaying, setIsPlaying] = useState(autoPlay);
    const [isLoading, setIsLoading] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [xpAwarded, setXpAwarded] = useState(false);
    const [countIncremented, setCountIncremented] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Normalize external play URLs so missing https:// never turns into a relative 404 path
    const normalizeExternalUrl = (url?: string) => {
        const trimmed = (url || '').trim();
        if (!trimmed) return '';
        if (/^https?:\/\//i.test(trimmed)) return trimmed;
        return `https://${trimmed.replace(/^\/+/, '')}`;
    };

    // Active URL based on selected source (Primary vs Alternate Link)
    const activeUrl = (selectedSource === 'alternate' && game.webPlayUrlAlternate)
        ? normalizeExternalUrl(game.webPlayUrlAlternate)
        : normalizeExternalUrl(game.webPlayUrl);

    // Extract domains for attribution
    const getDomain = (url?: string) => {
        if (!url) return 'External Site';
        try {
            return new URL(url).hostname.replace(/^www\./, '');
        } catch {
            return 'External Site';
        }
    };

    const activeDomain = getDomain(activeUrl);
    const primaryDomain = getDomain(game.webPlayUrl);
    const alternateDomain = getDomain(game.webPlayUrlAlternate);

    // Switch between Primary and Alternate server/link
    const handleSelectSource = (source: 'primary' | 'alternate') => {
        setSelectedSource(source);
        setIsLoading(true);
        setReloadKey(prev => prev + 1);
    };

    // Track game play in download/play count (max 1 Firestore write per game per hour per browser)
    const saveToRecent = () => {
        if (!game.id) return;
        recordRecentGame({
            id: game.id,
            title: game.title,
            image: game.cardImage || game.coverImage || '/logo.png',
            genre: game.genre,
            href: `/game/${game.id}`,
            is3D: /3d|webgl/i.test(`${game.genre || ''} ${game.title || ''}`),
        });
    };

    const trackPlay = () => {
        saveToRecent();
        if (game.id && !countIncremented) {
            setCountIncremented(true);
            if (claimActionCooldown(`play_${game.id}`, PLAY_COUNT_COOLDOWN_MS)) {
                incrementDownloadAction(game.id);
                if (user) {
                    incrementUserDownloadAction(user.uid);
                }
            }
        }
    };

    const awardPlayXP = () => {
        if (user && !xpAwarded && game.id) {
            setXpAwarded(true);
            if (!claimActionCooldown(`xp_play_${game.id}`, 60 * 60 * 1000)) {
                return;
            }
            addUserXPAction(user.uid, 50).then((result: any) => {
                if (result && typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('xp-gained', {
                        detail: {
                            amount: result.amount,
                            source: 'Played Web Game',
                            newLevel: result.newLevel,
                            newTitle: result.newTitle
                        }
                    }));
                }
            }).catch(() => {});
        }
    };

    // Award XP and increment play count when the player starts playing
    useEffect(() => {
        if (autoPlay && game.id) {
            saveToRecent();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [autoPlay, game.id]);

    const canNativeFullscreen = (el: HTMLDivElement | null) => {
        if (!el) return false;
        const fsEl = el as HTMLDivElement & { webkitRequestFullscreen?: unknown };
        return typeof el.requestFullscreen === 'function' || typeof fsEl.webkitRequestFullscreen === 'function';
    };

    const handleStartPlaying = () => {
        setIsPlaying(true);
        setIsLoading(true);
        trackPlay();
        awardPlayXP();
        if (isMobileDevice() && canNativeFullscreen(containerRef.current)) {
            void toggleFullscreen();
        }
    };

    const handleLaunchNewTab = () => {
        trackPlay();
        awardPlayXP();
    };

    // Mobile-only helpers: strictly no-op on desktop/laptop screens
    const isMobileDevice = () => {
        if (typeof window === 'undefined') return false;
        const coarse = window.matchMedia?.('(pointer: coarse)')?.matches;
        const uaMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
            navigator.userAgent
        );
        return Boolean(coarse || uaMobile);
    };

    const lockMobileOrientation = async (mode?: 'auto' | 'landscape' | 'portrait') => {
        if (!isMobileDevice() || !mode || mode === 'auto') return;
        try {
            const orient = screen.orientation as any;
            if (orient && typeof orient.lock === 'function') {
                await orient.lock(mode);
            }
        } catch {
            // Safe fallback on iOS Safari or browsers blocking orientation lock
        }
    };

    const unlockMobileOrientation = () => {
        if (!isMobileDevice()) return;
        try {
            const orient = screen.orientation as any;
            if (orient && typeof orient.unlock === 'function') {
                orient.unlock();
            }
        } catch {
            // Ignore unsupported browsers
        }
    };

    // Toggle Fullscreen using HTML5 Fullscreen API
    const toggleFullscreen = async () => {
        if (!containerRef.current) return;

        try {
            const doc = document as Document & {
                webkitFullscreenElement?: Element;
                webkitExitFullscreen?: () => Promise<void>;
            };
            const isCurrentlyFullscreen = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);

            if (!isCurrentlyFullscreen) {
                const el = containerRef.current as HTMLDivElement & {
                    webkitRequestFullscreen?: () => Promise<void>;
                };
                if (el.requestFullscreen) {
                    await el.requestFullscreen();
                } else if (el.webkitRequestFullscreen) {
                    await el.webkitRequestFullscreen();
                }
                setIsFullscreen(true);
                await lockMobileOrientation(game.mobileOrientation);
            } else {
                if (doc.exitFullscreen) {
                    await doc.exitFullscreen();
                } else if (doc.webkitExitFullscreen) {
                    await doc.webkitExitFullscreen();
                }
                setIsFullscreen(false);
                unlockMobileOrientation();
            }
        } catch (err) {
            console.error("Fullscreen error:", err);
        }
    };

    useEffect(() => {
        const handleFullscreenChange = () => {
            const doc = document as Document & { webkitFullscreenElement?: Element };
            const active = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
            setIsFullscreen(active);
            if (!active) {
                unlockMobileOrientation();
            }
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
            document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
            unlockMobileOrientation();
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleReload = () => {
        setIsLoading(true);
        setReloadKey(prev => prev + 1);
    };

    const handleNextRandomGame = () => {
        const candidates = INSTANT_PLAY_POOL.filter((id) => id !== game.id);
        if (candidates.length === 0) return;
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        router.push(autoPlay ? `/play/${pick}` : `/game/${pick}#online-player`);
    };

    if (!activeUrl) {
        return null;
    }

    return (
        <div className={`space-y-3 ${className}`}>
            {/* Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2 text-sm flex-wrap">
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-semibold text-xs">
                        <Globe className="w-3.5 h-3.5" />
                        Online Web Game
                    </span>

                    {/* Server 1 / Server 2 Switcher if Alternate Link is present */}
                    {game.webPlayUrlAlternate && (
                        <div className="flex items-center gap-1 bg-secondary/80 p-0.5 rounded-lg border border-border/50 text-xs">
                            <button
                                onClick={() => handleSelectSource('primary')}
                                className={`px-2.5 py-1 rounded-md font-medium transition-all flex items-center gap-1 ${
                                    selectedSource === 'primary' 
                                        ? 'bg-cyan-500 text-white shadow-sm font-bold' 
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                                title={`Play via Server 1 (${primaryDomain})`}
                            >
                                <Server className="w-3 h-3" />
                                <span>Server 1</span>
                            </button>
                            <button
                                onClick={() => handleSelectSource('alternate')}
                                className={`px-2.5 py-1 rounded-md font-medium transition-all flex items-center gap-1 ${
                                    selectedSource === 'alternate' 
                                        ? 'bg-emerald-600 text-white shadow-sm font-bold' 
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                                title={`Play via Alternate Link (${alternateDomain})`}
                            >
                                <ArrowLeftRight className="w-3 h-3" />
                                <span>Alternate Link</span>
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                    {/* Reload Button */}
                    {isPlaying && (
                        <button
                            onClick={handleReload}
                            title="Reload Game"
                            className="p-2 rounded-lg bg-secondary/80 hover:bg-secondary text-secondary-foreground text-xs transition-colors border border-border/50 flex items-center gap-1"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Restart</span>
                        </button>
                    )}

                    {/* Dedicated Theatre Mode Link */}
                    {!game.openInNewTab && game.id && (
                        <Link
                            href={`/play/${game.id}`}
                            prefetch={false}
                            className="p-2 px-2.5 sm:px-3 rounded-lg bg-secondary/80 hover:bg-secondary text-secondary-foreground text-xs transition-colors border border-border/50 flex items-center gap-1.5 font-medium"
                            title="Theatre Mode"
                        >
                            <Gamepad2 className="w-3.5 h-3.5 text-primary" />
                            <span>Theatre</span>
                        </Link>
                    )}

                    {/* Quick Next / Random Game Switcher */}
                    <button
                        type="button"
                        onClick={handleNextRandomGame}
                        title="Jump to another random instant browser game"
                        className="p-2 px-2.5 sm:px-3 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs transition-colors border border-amber-400/30 flex items-center gap-1.5 font-semibold cursor-pointer"
                    >
                        <Dices className="w-3.5 h-3.5" />
                        <span>Next<span className="hidden sm:inline"> Game</span></span>
                    </button>

                    {/* Fullscreen Toggle */}
                    {isPlaying && (
                        <button
                            onClick={toggleFullscreen}
                            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                            className="p-2 px-2.5 sm:px-3 rounded-lg bg-secondary/80 hover:bg-secondary text-secondary-foreground text-xs transition-colors border border-border/50 flex items-center gap-1.5 font-medium"
                        >
                            {isFullscreen ? (
                                <>
                                    <Minimize className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Exit</span>
                                </>
                            ) : (
                                <>
                                    <Maximize className="w-3.5 h-3.5 text-cyan-400" />
                                    <span className="hidden sm:inline">Fullscreen</span>
                                </>
                            )}
                        </button>
                    )}

                    {/* Open in New Tab Button (kept as requested!) */}
                    <a
                        href={activeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={trackPlay}
                        className="p-2 px-3 rounded-lg bg-primary/20 hover:bg-primary/30 text-primary hover:text-primary-foreground text-xs transition-all border border-primary/30 flex items-center gap-1.5 font-semibold"
                        title="Open current game link in a new tab"
                    >
                        <span>Open in New Tab</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                </div>
            </div>

            {/* Game Screen Container */}
            <div
                ref={containerRef}
                className={`relative w-full aspect-video min-h-[380px] sm:min-h-[480px] md:min-h-[580px] rounded-2xl overflow-hidden border border-border/60 bg-black shadow-2xl flex items-center justify-center ${
                    isFullscreen ? 'fixed inset-0 z-[9999] rounded-none border-0 min-h-screen' : ''
                }`}
            >
                {!isPlaying || game.openInNewTab ? (
                    /* Splash Screen before Play */
                    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden">
                        {(game.coverImage || game.cardImage) && (
                            <Image
                                src={game.coverImage || game.cardImage || ''}
                                alt={game.title}
                                fill
                                className="object-cover opacity-30 blur-sm scale-105"
                            />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />

                        <div className="relative z-10 flex flex-col items-center max-w-md space-y-4">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-cyan-500/20 border-2 border-cyan-400/50 flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.4)] animate-pulse">
                                <Gamepad2 className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-400" />
                            </div>

                            <div className="space-y-1">
                                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
                                    {game.title}
                                </h3>
                                <p className="text-xs sm:text-sm text-white/70">
                                    {game.openInNewTab
                                        ? `Launches directly on ${activeDomain} in a new browser tab for full performance & wheel support.`
                                        : 'Instant browser gameplay. No download required.'}
                                </p>
                            </div>

                            {game.openInNewTab ? (
                                <a
                                    href={activeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={handleLaunchNewTab}
                                    className="px-8 py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-xl shadow-cyan-500/30 flex items-center gap-2 group transition-all transform hover:scale-105"
                                >
                                    <ExternalLink className="w-5 h-5" />
                                    Launch in New Tab
                                </a>
                            ) : (
                                <Button
                                    size="lg"
                                    onClick={handleStartPlaying}
                                    className="px-8 py-6 rounded-xl font-bold text-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-xl shadow-cyan-500/30 border-none flex items-center gap-2 group transition-all transform hover:scale-105"
                                >
                                    <Play className="w-6 h-6 fill-current group-hover:scale-110 transition-transform" />
                                    Play Game Now
                                </Button>
                            )}

                            <p className="text-[11px] text-white/50 flex items-center gap-1.5 pt-2">
                                <Sparkles className="w-3 h-3 text-cyan-400" />
                                Earns +50 XP upon playing
                            </p>
                        </div>
                    </div>
                ) : (
                    /* Active Iframe Embed */
                    <>
                        {isLoading && (
                            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/90 text-white gap-3">
                                <Loader2 className="w-10 h-10 animate-spin text-cyan-400" />
                                <span className="text-sm font-medium text-white/80">Connecting to {activeDomain}...</span>
                                <span className="text-xs text-white/50">Loading game files into browser</span>
                            </div>
                        )}

                        <iframe
                            key={`${selectedSource}-${reloadKey}`}
                            src={activeUrl}
                            title={`${game.title} - Online Play`}
                            onLoad={() => setIsLoading(false)}
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen; gamepad; xr-spatial-tracking; screen-wake-lock"
                            allowFullScreen
                            loading="eager"
                        />
                    </>
                )}
            </div>

            {/* Smart Fallback & Alternate Options Box */}
            {!game.openInNewTab && (
            <div className="rounded-xl bg-card border border-border/70 p-4 space-y-3 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Game refused to connect or showing blank screen?</span>
                </div>
                
                <p className="text-xs text-muted-foreground leading-relaxed">
                    Some game websites (like <strong className="text-foreground">{primaryDomain}</strong>) block embedding inside other sites for security. You can continue playing instantly using these options:
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                    {/* Primary Option: Open in New Tab */}
                    <a
                        href={activeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={trackPlay}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs shadow-md transition-colors"
                    >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Open in New Tab ({activeDomain})
                    </a>

                    {/* Alternate Option: Switch to Server 2 / Alternate Link */}
                    {game.webPlayUrlAlternate && (
                        <button
                            onClick={() => {
                                trackPlay();
                                handleSelectSource(selectedSource === 'primary' ? 'alternate' : 'primary');
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-md transition-colors"
                        >
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                            {selectedSource === 'primary' 
                                ? `Switch to Alternate Link (${alternateDomain})` 
                                : `Switch back to Primary (${primaryDomain})`
                            }
                        </button>
                    )}

                    {/* Alternate Option: Open Alternate Link in New Tab */}
                    {game.webPlayUrlAlternate && (
                        <a
                            href={game.webPlayUrlAlternate}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={trackPlay}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-secondary hover:bg-secondary/80 text-foreground font-medium text-xs border border-border/60 transition-colors"
                        >
                            <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                            Open Alternate Link in New Tab
                        </a>
                    )}
                </div>
            </div>
            )}
        </div>
    );
}
