'use client';

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Play, ExternalLink } from "lucide-react";
import { incrementDownloadAction } from "@/app/actions/gameActions";
import { useAuth } from "@/components/AuthProvider";
import { incrementUserDownloadAction, addUserXPAction } from "@/app/actions/userActions";
import { claimActionCooldown, PLAY_COUNT_COOLDOWN_MS } from "@/lib/play-cooldown";
import { recordRecentGame } from "@/lib/recent-games";

interface PlayOnlineButtonProps {
    gameId: string;
    webPlayUrl: string;
    webPlayUrlAlternate?: string;
    openInNewTab?: boolean;
    title?: string;
    image?: string;
    genre?: string;
}

export default function PlayOnlineButton({
    gameId,
    webPlayUrl,
    webPlayUrlAlternate,
    openInNewTab = false,
    title,
    image,
    genre,
}: PlayOnlineButtonProps) {
    const { user } = useAuth();
    const [counted, setCounted] = useState(false);

    const trackPlay = async () => {
        if (gameId && title) {
            recordRecentGame({
                id: gameId,
                title,
                image: image || '/logo.png',
                genre,
                href: `/game/${gameId}`,
                is3D: /3d|webgl/i.test(`${genre || ''} ${title}`),
            });
        }
        if (!gameId || counted) return;
        setCounted(true);
        if (!claimActionCooldown(`play_${gameId}`, PLAY_COUNT_COOLDOWN_MS)) return;
        await incrementDownloadAction(gameId);

        if (user && claimActionCooldown(`xp_play_${gameId}`, 60 * 60 * 1000)) {
            incrementUserDownloadAction(user.uid);
            addUserXPAction(user.uid, 50).then((result: any) => {
                if (result && typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('xp-gained', {
                        detail: {
                            amount: result.amount,
                            source: 'Played Online Game',
                            newLevel: result.newLevel,
                            newTitle: result.newTitle
                        }
                    }));
                }
            }).catch(() => {});
        }
    };

    const handleScrollToPlayer = () => {
        trackPlay();
        const el = document.getElementById('online-player');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        }
    };

    if (openInNewTab) {
        return (
            <div className="flex flex-wrap gap-4">
                <a
                    href={webPlayUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={trackPlay}
                >
                    <Button
                        size="lg"
                        className="px-8 shadow-lg shadow-cyan-500/25 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold border-none flex items-center gap-2 group cursor-pointer"
                    >
                        <ExternalLink className="w-5 h-5" />
                        Play in New Tab
                    </Button>
                </a>

                {webPlayUrlAlternate && webPlayUrlAlternate !== webPlayUrl && (
                    <a
                        href={webPlayUrlAlternate}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={trackPlay}
                    >
                        <Button
                            size="lg"
                            variant="outline"
                            className="px-6 border-cyan-500/40 hover:bg-cyan-500/10 text-cyan-400 font-semibold flex items-center gap-2 cursor-pointer"
                            title="Open alternate link in a new window"
                        >
                            <ExternalLink className="w-4 h-4" />
                            Alternate Play Link
                        </Button>
                    </a>
                )}
            </div>
        );
    }

    return (
        <div className="contents sm:flex sm:flex-wrap sm:gap-4">
            <Button
                size="lg"
                onClick={handleScrollToPlayer}
                className="flex-1 sm:flex-initial justify-center px-5 sm:px-8 shadow-lg shadow-cyan-500/25 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold border-none flex items-center gap-2 group animate-pulse hover:animate-none cursor-pointer"
            >
                <Play className="w-5 h-5 fill-current shrink-0" />
                Play Online (Instant)
            </Button>

            <a
                href={webPlayUrlAlternate || webPlayUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={trackPlay}
                className="hidden sm:inline-block"
            >
                <Button
                    size="lg"
                    variant="outline"
                    className="px-6 border-cyan-500/40 hover:bg-cyan-500/10 text-cyan-400 font-semibold flex items-center gap-2 cursor-pointer"
                    title="Open game directly in a new window"
                >
                    <ExternalLink className="w-4 h-4" />
                    {webPlayUrlAlternate ? 'Alternate Play Link' : 'Play in New Tab'}
                </Button>
            </a>
        </div>
    );
}

