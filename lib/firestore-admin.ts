import { cache } from "react";
import { unstable_cache } from "next/cache";
import { adminDb } from "./firebase-admin";
import { Game, Review } from "./firestore";
import { readRuntimeBackupGames } from "./games-backup-sync";
import fallbackGamesRaw from "@/data/games-backup.json";

const GAMES_COLLECTION = "games";

// Fallback games loaded from offline JSON backup
const fallbackGames: Game[] = (fallbackGamesRaw as unknown as Game[]);

// Helper to convert all Firestore Timestamp fields to plain ISO strings for Server -> Client serialization
const convertTimestamps = (data: any) => {
    if (!data) return data;
    const result: Record<string, any> = { ...data };
    for (const [key, val] of Object.entries(result)) {
        if (val && typeof (val as any).toDate === "function") {
            result[key] = (val as any).toDate().toISOString();
        }
    }
    return result;
};

// Lambda-local In-Memory Cache store (60s) backed by cross-lambda Next.js Data Cache (2 hours)
let cachedGames: Game[] | null = null;
let lastCacheTime = 0;
const MEMORY_CACHE_TTL_MS = 60 * 1000;

const sortGamesNewestFirst = (games: Game[]): Game[] =>
    [...games].sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
    });

const fetchGamesFromFirestore = async (): Promise<Game[]> => {
    try {
        const snapshot = await adminDb.collection(GAMES_COLLECTION)
            .orderBy("createdAt", "desc")
            .get();

        if (snapshot && !snapshot.empty) {
            return sortGamesNewestFirst(snapshot.docs.map(doc => ({
                id: doc.id,
                ...convertTimestamps(doc.data())
            } as Game)));
        }
    } catch (error) {
        console.warn("Firestore fetch failed, activating fallback / existing cache:", error);
    }

    if (cachedGames && cachedGames.length > 0) {
        return sortGamesNewestFirst(cachedGames);
    }

    const runtimeBackup = readRuntimeBackupGames();
    if (runtimeBackup && runtimeBackup.length > 0) {
        return sortGamesNewestFirst(runtimeBackup);
    }

    return sortGamesNewestFirst(fallbackGames);
};

const fetchGamesSharedCache = unstable_cache(
    fetchGamesFromFirestore,
    ["firestore-games-all"],
    { revalidate: 7200, tags: ["games"] }
);

/**
 * Core smart-cached games fetcher with automatic offline fallback:
 * 1. Checks lambda in-memory cache (0ms, 0 Data Cache reads, 0 DB reads)
 * 2. Checks Next.js Data Cache shared across all Vercel lambdas (0 DB reads for 2 hours)
 * 3. Fetches from Firestore only when shared cache expires or is invalidated
 * 4. Automatically falls back to offline games-backup.json if quota is exhausted or DB is down
 */
export const getAllGamesCached = async (forceRefresh = false): Promise<Game[]> => {
    const now = Date.now();
    if (!forceRefresh && cachedGames && cachedGames.length > 0 && (now - lastCacheTime < MEMORY_CACHE_TTL_MS)) {
        return cachedGames;
    }

    let games: Game[];
    if (forceRefresh) {
        games = await fetchGamesFromFirestore();
    } else {
        try {
            games = await fetchGamesSharedCache();
        } catch {
            // Fallback for standalone scripts running outside Next.js incrementalCache
            games = await fetchGamesFromFirestore();
        }
    }

    cachedGames = games;
    lastCacheTime = now;
    return games;
};

// Shared cached reviews per game (reduces client-side server action calls on every /game/[id] visit)
const fetchGameReviewsFromFirestore = async (gameId: string): Promise<Review[]> => {
    if (!gameId) return [];
    try {
        const snapshot = await adminDb.collection("reviews")
            .where("gameId", "==", gameId)
            .get();

        const reviews = snapshot.docs.map(doc => ({
            id: doc.id,
            ...convertTimestamps(doc.data()),
            createdAt: (doc.data().createdAt?.toDate ? doc.data().createdAt.toDate().toISOString() : doc.data().createdAt) || new Date().toISOString(),
        } as Review));

        return reviews.sort((a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    } catch (error) {
        console.warn(`Firestore reviews fetch failed for ${gameId}:`, error);
        return [];
    }
};

export const getGameReviewsCached = async (gameId: string): Promise<Review[]> => {
    if (!gameId) return [];
    try {
        const cachedFn = unstable_cache(
            async () => fetchGameReviewsFromFirestore(gameId),
            ["firestore-game-reviews", gameId],
            { revalidate: 3600, tags: ["reviews", `game-reviews-${gameId}`] }
        );
        return await cachedFn();
    } catch {
        return await fetchGameReviewsFromFirestore(gameId);
    }
};

// Legacy games without moderationStatus stay public/approved with zero DB migration
export const isPublicApprovedGame = (game: Game | null | undefined): boolean =>
    Boolean(game) && game!.moderationStatus !== 'pending' && game!.moderationStatus !== 'rejected';

// Fetch all approved games (served from smart cache / fallback, always newest-first)
export const getGamesAdmin = async (): Promise<Game[]> => {
    const games = await getAllGamesCached();
    return sortGamesNewestFirst(games.filter(isPublicApprovedGame));
};

// Fetch top rated approved games (sorted in-memory, saves separate Firestore query)
export const getTopRatedGamesAdmin = async (): Promise<Game[]> => {
    const games = await getAllGamesCached();
    return games
        .filter(isPublicApprovedGame)
        .sort((a, b) => {
            const ratingA = a.rating || 0;
            const ratingB = b.rating || 0;
            if (ratingB !== ratingA) return ratingB - ratingA;
            return (b.ratingCount || 0) - (a.ratingCount || 0);
        });
};

// Fetch most downloaded catalog-visible approved games (filter BEFORE slicing top 10)
export const getMostDownloadedGamesAdmin = async (): Promise<Game[]> => {
    const games = await getAllGamesCached();
    return games
        .filter(isCatalogVisibleGame)
        .sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0))
        .slice(0, 10);
};

// Fetch single approved game by ID (finds in memory first; falls back to single doc or JSON backup)
export const getGameByIdAdmin = cache(async (id: string): Promise<Game | null> => {
    if (!id) return null;

    // 1. Check in-memory cached list (Instant, 0 Firestore reads)
    const games = await getAllGamesCached();
    const found = games.find(g => g.id === id);
    if (found) return isPublicApprovedGame(found) ? found : null;

    // 2. If not in cache (e.g. brand new game), query single doc
    try {
        const doc = await adminDb.collection(GAMES_COLLECTION).doc(id).get();
        if (doc.exists) {
            const game = {
                id: doc.id,
                ...convertTimestamps(doc.data())
            } as Game;
            if (!isPublicApprovedGame(game)) {
                return null;
            }
            if (cachedGames && !cachedGames.some(g => g.id === game.id)) {
                // Prepend newly discovered game & expire lambda RAM cache so next listing uses shared cache
                cachedGames = [game, ...cachedGames];
                lastCacheTime = 0;
            }
            return game;
        }
    } catch (error) {
        console.warn(`Firestore getGameByIdAdmin(${id}) failed, checking fallback:`, error);
    }

    // 3. Fallback: Search in /tmp runtime backup or bundled JSON backup
    const runtimeBackup = readRuntimeBackupGames();
    const runtimeMatch = runtimeBackup?.find(g => g.id === id);
    if (runtimeMatch) return runtimeMatch;

    const backupGame = fallbackGames.find(g => g.id === id);
    return backupGame || null;
});

// Cache management helpers
export const clearGamesCache = () => {
    cachedGames = null;
    lastCacheTime = 0;
};

export const updateCachedGameDownload = (gameId: string) => {
    if (cachedGames) {
        const game = cachedGames.find(g => g.id === gameId);
        if (game) {
            game.downloadCount = (game.downloadCount || 0) + 1;
        }
    }
};

const STANDALONE_3D_ACTION_IDS = new Set([
    "crt-city-80s-open-world",
    "midnight-neon-underground-3d",
    "tactical-infiltrator-3d",
    "apex-outlaw-3d",
    "urban-syndicate-3d",
    "librecorsa-3d-sim",
    "grandprem-io",
    "rallyrun-io",
    "turbo-rc-racer-3d",
    "shopify-skate-3d",
    "outpost-horizon-3d",
    "dirtbound-3d",
    "street-cage-soccer-3d",
    "manhattan-web-swing-3d",
    "storm-race-3d",
    "dailylap-io",
    "slow-roads-io",
    "teleoperator-nyc-3d",
    "venge-io",
    "kick-mx-3d",
    "metro-city-crime-3d",
    "browser-gp-3d",
    "shadow-tide-3d",
    "summit-rumble-3d",
    "bicycle-kicks-3d",
    "aegis-3d",
    "ruin-circuit-3d",
    "formula-racer-3d",
    "kitewake-gp-3d",
    "game-gacha-3d-claw-machine",
    "mudvolt-3d",
    "low-sun-3d",
    "phaseblade-3d",
    "hanakakusen-3d",
    "fall-line-3d",
    "fuji-drift-3d",
    "karachi-rush-3d",
    "stick-skate-riot-3d",
]);

const EMPTY_SYS_REQ = {
    os: "",
    processor: "",
    memory: "",
    graphics: "",
    storage: "",
};

export const isCatalogVisibleGame = (game: Game): boolean =>
    isPublicApprovedGame(game) &&
    !game.hiddenFromHome &&
    (!game.id || !STANDALONE_3D_ACTION_IDS.has(game.id));

/**
 * Strips heavy detail-only fields (screenshots, long descriptions, system specs, download links)
 * from a single game so catalog/listing pages stay small for mobile & Vercel quota.
 */
export const stripCatalogCardGame = (g: Game): Game => ({
    id: g.id,
    title: g.title,
    description: g.description ? g.description.slice(0, 180) : "",
    coverImage: g.coverImage,
    ...(g.cardImage ? { cardImage: g.cardImage } : {}),
    screenshots: [],
    genre: g.genre,
    releaseDate: g.releaseDate || "",
    developer: "",
    ...(g.price !== undefined ? { price: g.price } : {}),
    platform: g.platform,
    ...(g.webPlayUrl ? { webPlayUrl: g.webPlayUrl } : {}),
    ...(g.openInNewTab !== undefined ? { openInNewTab: g.openInNewTab } : {}),
    ...(g.showInIndianGames ? { showInIndianGames: true } : {}),
    icon: "",
    systemRequirements: EMPTY_SYS_REQ,
    ...(g.updatedAt ? { updatedAt: g.updatedAt } : {}),
    ...(g.downloadCount !== undefined ? { downloadCount: g.downloadCount } : {}),
    ...(g.rating !== undefined ? { rating: g.rating } : {}),
    ...(g.ratingCount !== undefined ? { ratingCount: g.ratingCount } : {}),
});

/**
 * Strips heavy detail-only fields from catalog/listing pages after filtering out standalone 3D games.
 */
export const toCatalogCardGames = (games: Game[]): Game[] =>
    games.filter(isCatalogVisibleGame).map(stripCatalogCardGame);
