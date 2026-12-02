import { defaultCache } from "@serwist/next/worker";
import { CacheFirst, ExpirationPlugin, type PrecacheEntry, type SerwistGlobalConfig } from "serwist";
import { Serwist } from "serwist";

declare global {
    interface WorkerGlobalScope extends SerwistGlobalConfig {
        __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
    }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
    precacheEntries: self.__SW_MANIFEST,
    skipWaiting: true,
    clientsClaim: true,
    navigationPreload: true,
    runtimeCaching: [
        {
            // Serve local game images from client cache first to minimize repeat CDN requests
            matcher: /\/(?:media|games|badges)\/.*\.(?:png|jpg|jpeg|webp|svg)$/i,
            handler: new CacheFirst({
                cacheName: "local-game-media",
                plugins: [
                    new ExpirationPlugin({
                        maxEntries: 150,
                        maxAgeSeconds: 30 * 24 * 60 * 60,
                        maxAgeFrom: "last-used",
                    }),
                ],
            }),
        },
        ...defaultCache,
    ],
});

serwist.addEventListeners();
