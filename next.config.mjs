import withSerwistInit from "@serwist/next";

const withSerwist = withSerwistInit({
    swSrc: "app/sw.ts",
    swDest: "public/sw.js",
    disable: process.env.NODE_ENV === "development",
    // Only precache core PWA shell icons; avoid downloading 40MB+ of game media on first visit
    globPublicPatterns: ["icon-192x192.png", "icon-512x512.png", "favicon.ico", "logo.png"],
    // Skip precaching all route/admin JS bundles upfront (runtime-cached on demand by defaultCache)
    exclude: [/\.map$/, /^manifest.*\.js$/, /static\/chunks\/.*\.js$/],
});

/** @type {import('next').NextConfig} */
const nonRscMissing = [
    { type: 'header', key: 'rsc' },
    { type: 'header', key: 'next-router-state-tree' },
    { type: 'header', key: 'next-action' },
];

const buildCdnHeaders = (maxAge, swr) => [
    { key: 'CDN-Cache-Control', value: `public, max-age=${maxAge}, stale-while-revalidate=${swr}` },
    { key: 'Cloudflare-CDN-Cache-Control', value: `public, max-age=${maxAge}, stale-while-revalidate=${swr}` },
];

const nextConfig = {
    images: {
        unoptimized: true, // Serve pre-optimized static WebP/JPG assets directly via Cloudflare CDN
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '**',
            },
        ],
    },
    rewrites: async () => ({
        // Safety fallback so any cached HTML referencing legacy /media/*.png or .jpg resolves cleanly to .webp
        beforeFiles: [
            {
                source: '/media/:name.png',
                destination: '/media/:name.webp',
            },
            {
                source: '/media/:name.jpg',
                destination: '/media/:name.webp',
            },
        ],
    }),
    headers: async () => [
        {
            source: '/:all*(svg|jpg|jpeg|png|webp|ico|woff2)',
            headers: [
                {
                    key: 'Cache-Control',
                    value: 'public, max-age=31536000, immutable',
                },
                {
                    key: 'CDN-Cache-Control',
                    value: 'public, max-age=31536000, immutable',
                },
                {
                    key: 'Cloudflare-CDN-Cache-Control',
                    value: 'public, max-age=31536000, immutable',
                },
            ],
        },
        {
            source: '/sw.js',
            headers: [
                {
                    key: 'Cache-Control',
                    value: 'public, max-age=0, must-revalidate',
                },
                {
                    key: 'CDN-Cache-Control',
                    value: 'public, max-age=3600',
                },
                {
                    key: 'Cloudflare-CDN-Cache-Control',
                    value: 'public, max-age=3600',
                },
            ],
        },
        {
            source: '/sitemap.xml',
            headers: [
                {
                    key: 'Cache-Control',
                    value: 'public, max-age=14400, must-revalidate',
                },
                {
                    key: 'CDN-Cache-Control',
                    value: 'public, max-age=14400',
                },
                {
                    key: 'Cloudflare-CDN-Cache-Control',
                    value: 'public, max-age=14400',
                },
            ],
        },
        {
            source: '/robots.txt',
            headers: [
                {
                    key: 'Cache-Control',
                    value: 'public, max-age=86400',
                },
                {
                    key: 'CDN-Cache-Control',
                    value: 'public, max-age=86400',
                },
                {
                    key: 'Cloudflare-CDN-Cache-Control',
                    value: 'public, max-age=86400',
                },
            ],
        },
        // Offload public HTML catalog & blog listing pages to Cloudflare Edge (skip RSC / Server Action requests)
        {
            source: '/',
            missing: nonRscMissing,
            headers: buildCdnHeaders(3600, 14400),
        },
        {
            source: '/:page(browse|top-rated|new-arrivals|3d-action|indian-games|racing-games|horror-games|mobile-games|blog)',
            missing: nonRscMissing,
            headers: buildCdnHeaders(14400, 86400),
        },
        // Long-lived Cloudflare Edge caching for game detail, play, blog article, and legal pages
        {
            source: '/:section(game|play|blog|legal)/:slug*',
            missing: nonRscMissing,
            headers: buildCdnHeaders(14400, 86400),
        },
    ],
};

export default withSerwist(nextConfig);
