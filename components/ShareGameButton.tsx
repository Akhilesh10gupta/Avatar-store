'use client';

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Share2, Check } from "lucide-react";

interface ShareGameButtonProps {
    gameId: string;
    title: string;
    platform?: string;
}

/**
 * Lightweight native Web Share + clipboard fallback CTA for game details pages.
 * Runs 100% client-side with zero backend or Firestore calls.
 */
export default function ShareGameButton({ gameId, title, platform }: ShareGameButtonProps) {
    const [copied, setCopied] = useState(false);

    const handleShare = async () => {
        const origin = typeof window !== "undefined" ? window.location.origin : "https://avatarplay.in";
        const url = `${origin}/game/${gameId}`;
        const shareText = platform === "Web"
            ? `Play ${title} free online on AvatarPlay!`
            : `Check out ${title} on AvatarPlay!`;

        if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
            try {
                await navigator.share({
                    title,
                    text: shareText,
                    url,
                });
                return;
            } catch (err: any) {
                if (err?.name === "AbortError") return;
            }
        }

        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2200);
        } catch {
            // Fallback for older browsers without async clipboard permissions
            if (typeof window !== "undefined") {
                window.prompt("Copy game link to share:", url);
            }
        }
    };

    return (
        <Button
            type="button"
            size="lg"
            variant="outline"
            onClick={handleShare}
            aria-label={`Share ${title}`}
            className="px-4 sm:px-6 shrink-0 border-white/15 bg-white/5 hover:bg-white/10 text-white font-semibold flex items-center gap-2 cursor-pointer transition-colors"
        >
            {copied ? (
                <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Link Copied!</span>
                </>
            ) : (
                <>
                    <Share2 className="w-4 h-4 text-cyan-400" />
                    <span>Share</span>
                </>
            )}
        </Button>
    );
}
