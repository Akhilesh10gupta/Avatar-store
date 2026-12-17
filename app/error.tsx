'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw, Home, AlertTriangle } from 'lucide-react';

interface AppErrorProps {
    error: Error & { digest?: string };
    reset: () => void;
}

const CHUNK_ERROR_RE = /ChunkLoadError|Loading chunk|Loading CSS chunk|Failed to fetch dynamically imported module|Importing a module script failed/i;

export default function AppError({ error, reset }: AppErrorProps) {
    useEffect(() => {
        const msg = `${error?.name || ''} ${error?.message || ''}`;
        if (!CHUNK_ERROR_RE.test(msg) || typeof window === 'undefined') return;

        // Auto-recover once per route within 15s when a new deploy invalidates old cached JS/CSS chunks
        const key = `avp_chunk_reload_${window.location.pathname}`;
        try {
            const last = Number(sessionStorage.getItem(key) || '0');
            if (Date.now() - last > 15_000) {
                sessionStorage.setItem(key, String(Date.now()));
                window.location.reload();
            }
        } catch {
            // Ignore storage errors and show manual reload UI
        }
    }, [error]);

    return (
        <div className="min-h-[60vh] flex items-center justify-center px-4 py-12">
            <div className="max-w-md w-full rounded-2xl border border-white/10 bg-card/80 backdrop-blur-md p-6 sm:p-8 text-center space-y-5 shadow-2xl">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto">
                    <AlertTriangle className="w-6 h-6 text-amber-400" />
                </div>

                <div className="space-y-2">
                    <h2 className="text-xl font-bold text-foreground">Page Needs a Quick Refresh</h2>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                        A recent site update changed cached scripts. Reload once to load the latest version cleanly.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-semibold transition-colors cursor-pointer"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Reload Page
                    </button>
                    <button
                        type="button"
                        onClick={() => reset()}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 text-sm font-medium transition-colors cursor-pointer"
                    >
                        Try Again
                    </button>
                </div>

                <Link
                    href="/"
                    prefetch={false}
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                    <Home className="w-3.5 h-3.5" />
                    Back to Home
                </Link>
            </div>
        </div>
    );
}
