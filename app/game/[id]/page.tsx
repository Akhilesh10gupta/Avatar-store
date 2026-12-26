import { getGameByIdAdmin, getGameReviewsCached } from "@/lib/firestore-admin";
import StarRating from "@/components/StarRating";
import ReviewSection from "@/components/ReviewSection";
import DownloadButton from "@/components/DownloadButton";
import PlayOnlineButton from "@/components/PlayOnlineButton";
import ShareGameButton from "@/components/ShareGameButton";
import AdsterraNative from "@/components/AdsterraNative";
import { Button } from "@/components/ui/Button";
import { Monitor, Cpu, HardDrive, MemoryStick, Image as ImageIcon, ArrowLeft, Smartphone, Download, Wrench, ShieldCheck, ShieldAlert, Globe, Play, Gamepad2, ExternalLink, Layers, FileText } from "lucide-react";
import WebGamePlayer from "@/components/WebGamePlayer";
import GameDescription, { getCleanGameSummary } from "@/components/GameDescription";
import MoreGamesStrip from "@/components/MoreGamesStrip";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";

import { getVideoEmbedUrl } from '@/lib/video';
import { getAICardImage } from "@/lib/cloudinary";

// ISR Cache: Cache game details for 24 hours (86400s) to keep Vercel within free limits
export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
    try {
        const { getGamesAdmin } = await import("@/lib/firestore-admin");
        const games = await getGamesAdmin();
        return games.map((game) => ({
            id: game.id,
        }));
    } catch {
        return [];
    }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const game = await getGameByIdAdmin(id);

    if (!game) {
        notFound();
    }

    const shortDesc = getCleanGameSummary(game.description, 155);

    // Smart High-CTR Platform-Specific SEO Titles & Descriptions
    let title: string;
    let description: string;
    let keywords: string[];

    if (game.platform === 'Web') {
        title = `Play ${game.title} Online Free in Browser | Avatar Play`;
        description = shortDesc
            ? `Play ${game.title} instantly in your web browser. ${shortDesc}`
            : `Play ${game.title} online for free in your browser on Avatar Play. No installation needed.`;
        keywords = [game.title, `play ${game.title} online`, `${game.title} browser game`, `${game.title} free`, `${game.genre} online`, 'Avatar Play', 'instant play'];
    } else if (game.platform === 'Android') {
        title = `${game.title} - Download Android APK Free | Avatar Play`;
        description = shortDesc
            ? `Download ${game.title} APK for Android. ${shortDesc}`
            : `Download ${game.title} Android APK on Avatar Play. Free & secure mobile gaming.`;
        keywords = [game.title, `${game.title} apk`, `${game.title} android download`, `${game.title} free apk`, `${game.genre} android`, 'Avatar Play'];
    } else if (game.platform === 'Both') {
        title = `${game.title} - Download for PC & Android APK | Avatar Play`;
        description = shortDesc
            ? `Download ${game.title} for PC & Android. ${shortDesc}`
            : `Download ${game.title} for PC (Windows) and Android APK on Avatar Play.`;
        keywords = [game.title, `${game.title} download`, `${game.title} pc`, `${game.title} apk`, `${game.genre} games`, 'Avatar Play'];
    } else {
        // PC / Windows
        title = `${game.title} - Download PC Game (Windows) | Avatar Play`;
        description = shortDesc
            ? `Download ${game.title} for PC. ${shortDesc}`
            : `Download ${game.title} PC game on Avatar Play. Verified Windows setup.`;
        keywords = [game.title, `${game.title} pc download`, `${game.title} windows`, `${game.title} setup`, `${game.genre} pc`, 'Avatar Play'];
    }

    // Social share previews (WhatsApp, Telegram, X, Discord) require landscape 1200x630 coverImage for full-width banner cards
    const hasWideCover = Boolean(game.coverImage);
    const ogImageUrl = game.coverImage
        ? getAICardImage(game.coverImage, 1200, 630)
        : game.cardImage
            ? getAICardImage(game.cardImage, 1200, 1600)
            : 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=2070&auto=format&fit=crop';
    const ogWidth = hasWideCover ? 1200 : 1200;
    const ogHeight = hasWideCover ? 630 : 1600;

    return {
        title,
        description,
        keywords,
        alternates: {
            canonical: `https://avatarplay.in/game/${id}`,
        },
        openGraph: {
            title,
            description,
            type: "video.other",
            url: `https://avatarplay.in/game/${id}`,
            images: [
                {
                    url: ogImageUrl,
                    width: ogWidth,
                    height: ogHeight,
                    alt: `${game.title} cover image`,
                }
            ],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [ogImageUrl],
        }
    };
}

export default async function GameDetails({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [game, initialReviews] = await Promise.all([
        getGameByIdAdmin(id),
        getGameReviewsCached(id),
    ]);

    if (!game) {
        return notFound();
    }

    // Match aspect-[3/4] container (e.g., 1200x1600) to avoid any CSS cropping
    const coverUrl = game.cardImage
        ? getAICardImage(game.cardImage, 1200, 1600) // Use card image if available (it's already 3:4 usually, but ensure size)
        : game.coverImage
            ? getAICardImage(game.coverImage, 1200, 1600)
            : 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=2070&auto=format&fit=crop';

    const schemaData = {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": game.title,
        "applicationCategory": "GameApplication",
        "operatingSystem": game.platform === 'Both' ? 'Windows, Android' : game.platform === 'Web' ? 'Web Browser' : game.platform,
        "genre": game.genre,
        "author": {
            "@type": "Organization",
            "name": game.developer || 'Indie Developer'
        },
        "description": game.description,
        "screenshot": game.screenshots || [],
        "image": coverUrl,
        ...(game.ratingCount && game.ratingCount > 0 ? {
            "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": game.rating || 5,
                "ratingCount": game.ratingCount
            }
        } : {}),
        "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
        }
    };

    const isLongDescription = Boolean(
        game.description &&
        (game.description.length > 340 || /(?:^|\n)#{1,3}\s/m.test(game.description) || game.description.includes('\n\n'))
    );

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Back Button */}
            <Link href="/" prefetch={false} className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Store
            </Link>

            {/* Header Section */}
            <div className="grid md:grid-cols-[300px_1fr] gap-8">
                {/* Cover Image */}
                <div className="relative aspect-[3/4] rounded-xl overflow-hidden shadow-2xl border border-border/50 bg-black/40">
                    <Image
                        src={coverUrl}
                        alt={game.title}
                        fill
                        className="object-cover object-top"
                        priority
                    />
                </div>

                {/* Info */}
                <div className="flex flex-col justify-between space-y-6">
                    <div>
                        <h1 className="text-4xl md:text-5xl font-bold mb-2">{game.title}</h1>
                        <div className="flex items-center gap-3 text-muted-foreground mb-6 flex-wrap">
                            {/* Clear Platform Badge */}
                            <span className="bg-secondary px-3 py-1 rounded-full text-sm font-medium text-secondary-foreground flex items-center gap-2 border border-border/40">
                                {game.platform === 'Android' ? (
                                    <>
                                        <Smartphone className="w-3.5 h-3.5 text-green-500" />
                                        <span className="text-green-500 font-semibold">Android</span>
                                    </>
                                ) : game.platform === 'Both' ? (
                                    <>
                                        <Layers className="w-3.5 h-3.5 text-amber-400" />
                                        <span className="text-amber-400 font-semibold">PC & Android</span>
                                    </>
                                ) : game.platform === 'Web' ? (
                                    <>
                                        <Globe className="w-3.5 h-3.5 text-cyan-400" />
                                        <span className="text-cyan-400 font-semibold">Online Web Game</span>
                                    </>
                                ) : (
                                    <>
                                        <Monitor className="w-3.5 h-3.5 text-primary" />
                                        <span className="text-primary font-semibold">Windows PC</span>
                                    </>
                                )}
                            </span>

                            {/* Genre Badge */}
                            <span className="bg-secondary/70 border border-border/40 px-3 py-1 rounded-full text-sm font-medium text-secondary-foreground">
                                {game.genre}
                            </span>

                            <span>{game.developer}</span>
                            <span>{game.releaseDate}</span>

                            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold bg-emerald-400/10 px-3 py-1 rounded-full border border-emerald-400/20">
                                {game.platform === 'Web' ? <Play className="w-3.5 h-3.5 fill-current" /> : <Download className="w-4 h-4" />}
                                {(game.downloadCount || 0).toLocaleString('en-US')} {game.platform === 'Web' ? 'Plays' : 'Downloads'}
                            </span>
                        </div>
                        {isLongDescription ? (
                            <div className="space-y-2 max-w-2xl">
                                <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
                                    {getCleanGameSummary(game.description, 260)}
                                </p>
                                <a
                                    href="#about-game"
                                    className="inline-flex items-center text-xs sm:text-sm font-medium text-cyan-400 hover:underline"
                                >
                                    Read full features &amp; how to play ↓
                                </a>
                            </div>
                        ) : (
                            <GameDescription text={game.description} className="max-w-2xl" />
                        )}

                        {/* Rating */}
                        <div className="pt-4">
                            <h3 className="text-sm font-medium text-muted-foreground mb-2">Rate this game</h3>
                            <div className="flex justify-start">
                                <StarRating
                                    gameId={game.id!}
                                    initialRating={game.rating}
                                    initialRatingCount={game.ratingCount}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
                        {/* Instant Online Play Button - ONLY for Web Games or if explicitly enabled */}
                        {(game.platform === 'Web' || (game.webPlayUrl && game.platform !== 'Android' && game.platform !== 'PC')) && game.webPlayUrl && (
                            <PlayOnlineButton
                                gameId={game.id!}
                                webPlayUrl={game.webPlayUrl}
                                webPlayUrlAlternate={game.webPlayUrlAlternate}
                                openInNewTab={game.openInNewTab}
                                title={game.title}
                                image={game.cardImage || game.coverImage}
                                genre={game.genre}
                            />
                        )}

                        {/* PC Download Button */}
                        {(game.platform === 'PC' || game.platform === 'Both') && (game.downloadLinkPC || game.downloadLink) && (
                            <DownloadButton
                                gameId={game.id!}
                                href={game.downloadLinkPC || game.downloadLink || '#'}
                                platform="PC"
                                title={game.title}
                                image={game.cardImage || game.coverImage}
                                genre={game.genre}
                            />
                        )}

                        {/* Android Download Button */}
                        {(game.platform === 'Android' || game.platform === 'Both') && (game.downloadLinkAndroid || game.downloadLink) && (
                            <DownloadButton
                                gameId={game.id!}
                                href={game.downloadLinkAndroid || game.downloadLink || '#'}
                                platform="Android"
                                title={game.title}
                                image={game.cardImage || game.coverImage}
                                genre={game.genre}
                            />
                        )}

                        <ShareGameButton
                            gameId={game.id!}
                            title={game.title}
                            platform={game.platform}
                        />
                    </div>
                </div>
            </div>

            {/* Embedded Web Game Player Section - ONLY for Online Web Games */}
            {(game.platform === 'Web' || (game.webPlayUrl && game.platform !== 'Android' && game.platform !== 'PC')) && game.webPlayUrl && (
                <section id="online-player" className="scroll-mt-8 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            <Gamepad2 className="text-cyan-400" />
                            Play {game.title} Online
                        </h2>
                    </div>
                    <WebGamePlayer game={game} />
                </section>
            )}

            {/* Quick Play Next / More Games Strip (immediately visible below player/header on mobile) */}
            <MoreGamesStrip currentGameId={game.id!} currentGenre={game.genre} />

            {/* Screenshots */}
            {game.screenshots && game.screenshots.length > 0 && (
                <section>
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                        <ImageIcon className="text-primary" />
                        Screenshots
                    </h2>
                    <div className={`flex md:grid items-center gap-4 md:gap-6 overflow-x-auto md:overflow-visible pb-4 md:pb-0 snap-x snap-mandatory md:snap-none -mx-4 px-4 md:mx-0 md:px-0 scrollbar-hide ${game.screenshots.length === 4
                        ? 'md:grid-cols-2 lg:grid-cols-2' // 4 images -> 2x2 grid
                        : game.screenshots.length === 1
                            ? 'md:grid-cols-1 md:max-w-4xl md:mx-auto' // 1 image -> Centered large
                            : 'md:grid-cols-2 lg:grid-cols-3' // Default -> 3 columns
                        }`}>
                        {game.screenshots.map((shot, idx) => (
                            <div key={idx} className="min-w-full md:min-w-0 px-2 md:px-0 flex-shrink-0 snap-center">
                                <div className="relative aspect-video md:aspect-auto rounded-xl overflow-hidden border border-border/50 shadow-2xl bg-black group">
                                    <img
                                        src={shot}
                                        alt={`${game.title} screenshot ${idx + 1}`}
                                        className="absolute md:static inset-0 w-full h-full md:h-auto md:max-h-[500px] object-contain md:object-contain transition-transform duration-500 group-hover:scale-105"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Sponsored Native Ad Unit (3-4 Cards Under Screenshots) */}
            <AdsterraNative />

            {/* Gameplay Video */}
            {
                game.gameplayVideo && (
                    <section>
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                            <Monitor className="text-primary" />
                            Gameplay Video
                        </h2>
                        {(() => {
                            const embed = game.gameplayVideo ? getVideoEmbedUrl(game.gameplayVideo) : null;
                            const isReel = embed?.type === 'instagram';

                            return (
                                <div className={`rounded-xl overflow-hidden border border-border/50 shadow-2xl bg-black relative mx-auto ${isReel ? 'aspect-[9/16] max-w-sm' : 'aspect-video'}`}>
                                    {(() => {
                                        if (embed?.type === 'youtube' && embed.url) {
                                            return (
                                                <iframe
                                                    src={embed.url}
                                                    title="Gameplay Video"
                                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                    allowFullScreen
                                                    className="absolute inset-0 w-full h-full"
                                                />
                                            );
                                        } else if (embed?.type === 'instagram' && embed.url) {
                                            return (
                                                <iframe
                                                    src={embed.url}
                                                    title="Gameplay Video"
                                                    allow="encrypted-media"
                                                    allowFullScreen
                                                    className="absolute inset-0 w-full h-full"
                                                />
                                            );
                                        } else {
                                            return (
                                                <video
                                                    src={game.gameplayVideo}
                                                    controls
                                                    className="w-full h-full"
                                                    poster={game.coverImage}
                                                >
                                                    Your browser does not support the video tag.
                                                </video>
                                            );
                                        }
                                    })()}
                                </div>
                            );
                        })()}
                    </section>
                )
            }

            {/* Full Formatted Game Description & Features (all existing & future Admin games) */}
            {isLongDescription && (
                <section id="about-game" className="bg-card rounded-2xl p-6 sm:p-8 border border-border/50 space-y-4">
                    <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2 text-foreground">
                        <FileText className="w-5 h-5 text-cyan-400" />
                        About {game.title} &amp; How to Play
                    </h2>
                    <GameDescription text={game.description} />
                </section>
            )}

            {/* System Requirements */}
            {/* Web System Requirements */}
            {
                (game.platform === 'Web' || (game.webPlayUrl && game.platform !== 'PC' && game.platform !== 'Android')) && (
                    <section className="bg-card rounded-2xl p-8 border border-border/50">
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                            <Globe className="text-cyan-400" />
                            Browser System Requirements
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="space-y-2">
                                <span className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                                    <Monitor className="w-4 h-4" /> Platform
                                </span>
                                <p className="font-semibold">Web Browser (PC & Mobile)</p>
                            </div>
                            <div className="space-y-2">
                                <span className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                                    <Cpu className="w-4 h-4" /> Supported Browsers
                                </span>
                                <p className="font-semibold">Chrome, Edge, Firefox, Safari</p>
                            </div>
                            <div className="space-y-2">
                                <span className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                                    <MemoryStick className="w-4 h-4" /> Memory (RAM)
                                </span>
                                <p className="font-semibold">4 GB RAM or higher</p>
                            </div>
                            <div className="space-y-2">
                                <span className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                                    <HardDrive className="w-4 h-4" /> Storage
                                </span>
                                <p className="font-semibold">Zero Disk Space (Instant)</p>
                            </div>
                        </div>
                    </section>
                )
            }

            {/* PC System Requirements */}
            {
                (game.platform === 'PC' || game.platform === 'Both') && (
                    <section className="bg-card rounded-2xl p-8 border border-border/50">
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                            <Monitor className="text-primary" />
                            PC System Requirements
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="space-y-2">
                                <span className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                                    <Monitor className="w-4 h-4" /> OS
                                </span>
                                <p className="font-semibold">{game.systemRequirements.os || 'Windows 10/11'}</p>
                            </div>
                            <div className="space-y-2">
                                <span className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                                    <Cpu className="w-4 h-4" /> Processor
                                </span>
                                <p className="font-semibold">{game.systemRequirements.processor || 'Intel Core i5 / AMD Ryzen 5'}</p>
                            </div>
                            <div className="space-y-2">
                                <span className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                                    <MemoryStick className="w-4 h-4" /> Memory
                                </span>
                                <p className="font-semibold">{game.systemRequirements.memory || '8 GB RAM'}</p>
                            </div>
                            <div className="space-y-2">
                                <span className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                                    <HardDrive className="w-4 h-4" /> Graphics
                                </span>
                                <p className="font-semibold">{game.systemRequirements.graphics || 'NVIDIA GTX 1060 / AMD RX 580'}</p>
                            </div>
                        </div>
                    </section>
                )
            }

            {/* Android System Requirements */}
            {
                (game.platform === 'Android' || game.platform === 'Both') && (
                    <section className="bg-card rounded-2xl p-8 border border-border/50">
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                            <Smartphone className="text-green-500" />
                            Android System Requirements
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="space-y-2">
                                <span className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                                    <Smartphone className="w-4 h-4" /> Android Version
                                </span>
                                <p className="font-semibold">{game.systemRequirementsAndroid?.os || 'Android 10+'}</p>
                            </div>
                            <div className="space-y-2">
                                <span className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                                    <Cpu className="w-4 h-4" /> Chipset
                                </span>
                                <p className="font-semibold">{game.systemRequirementsAndroid?.processor || 'Snapdragon 8 Gen 2'}</p>
                            </div>
                            <div className="space-y-2">
                                <span className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                                    <MemoryStick className="w-4 h-4" /> RAM
                                </span>
                                <p className="font-semibold">{game.systemRequirementsAndroid?.memory || '8 GB'}</p>
                            </div>
                            <div className="space-y-2">
                                <span className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                                    <HardDrive className="w-4 h-4" /> Storage
                                </span>
                                <p className="font-semibold">{game.systemRequirementsAndroid?.storage || '4 GB Available'}</p>
                            </div>
                        </div>
                    </section>
                )
            }

            {/* Guide & Safety Sections */}
            <div className="grid md:grid-cols-2 gap-8">
                {/* Installation Guide */}
                <section className="bg-card rounded-2xl p-8 border border-border/50 space-y-6">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Wrench className="text-primary" />
                        Installation Guidelines
                    </h2>
                    <div className="space-y-4 text-muted-foreground text-sm">
                        {game.platform === 'Web' || game.webPlayUrl ? (
                            <div className="space-y-3">
                                <h3 className="font-semibold text-foreground text-base">For Web / Browser:</h3>
                                <ol className="list-decimal pl-5 space-y-2">
                                    <li>No installation or disk download required!</li>
                                    <li>Click the <strong className="text-cyan-400">Play Online</strong> button above to load the game directly.</li>
                                    <li>Use Fullscreen mode or Theatre mode for the most immersive experience.</li>
                                    <li>If your browser blocks embeds, use the "Open in New Tab" link to launch directly.</li>
                                </ol>
                            </div>
                        ) : null}

                        {game.platform === 'PC' || game.platform === 'Both' ? (
                            <div className="space-y-3">
                                <h3 className="font-semibold text-foreground text-base">For PC / Windows:</h3>
                                <ol className="list-decimal pl-5 space-y-2">
                                    <li>Click the <strong className="text-primary">Download PC</strong> button above to download the installation package.</li>
                                    <li>Extract the downloaded archive file (ZIP/RAR) using an application like 7-Zip or WinRAR.</li>
                                    <li>Right-click the main setup application or game executable and choose <strong className="text-foreground">"Run as Administrator"</strong>.</li>
                                    <li>Follow the on-screen prompts of the game installer to select your destination folder and complete setup.</li>
                                </ol>
                            </div>
                        ) : null}

                        {game.platform === 'Android' || game.platform === 'Both' ? (
                            <div className="space-y-3 pt-2">
                                <h3 className="font-semibold text-foreground text-base">For Android:</h3>
                                <ol className="list-decimal pl-5 space-y-2">
                                    <li>Click the <strong className="text-primary">Download Android</strong> button to retrieve the package.</li>
                                    <li>On your Android device, go to <strong className="text-foreground">Settings &gt; Security &gt; Special App Access</strong>.</li>
                                    <li>Allow installation of applications from <strong className="text-foreground">"Unknown Sources"</strong> or your specific Web Browser.</li>
                                    <li>Open your file manager, tap the downloaded APK, and follow prompts to install and play.</li>
                                </ol>
                            </div>
                        ) : null}
                    </div>
                </section>

                {/* Safety & Advisory */}
                <section className="bg-card rounded-2xl p-8 border border-border/50 space-y-6">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <ShieldCheck className="text-emerald-400" />
                        Security & Integrity Vetted
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                        At Avatar Play, we maintain a secure publisher ecosystem. Each submission is thoroughly scanned using server-side security checks before being cataloged. We guarantee that all download targets link to official repositories or secure, verified builds free of unauthorized spyware, malware, or wrappers.
                    </p>
                    <div className="border-t border-border/50 pt-4 space-y-2">
                        <h3 className="font-semibold text-foreground flex items-center gap-2 text-sm">
                            <ShieldAlert className="w-4 h-4 text-amber-500" />
                            Content & Parental Advisory
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            This title represents interactive digital software. User discretion is advised for minor audiences. We encourage users and parents to consult our community-submitted reviews and ratings below for comprehensive gaming and age suitability feedback.
                        </p>
                    </div>
                </section>
            </div>

            {/* User Reviews */}
            <section id="reviews" className="bg-card rounded-2xl p-8 border border-border/50">
                <ReviewSection gameId={game.id!} initialReviews={initialReviews} />
            </section>

            {/* JSON-LD Schema Markup for Google AI Search */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
            />
        </div>
    );
}
