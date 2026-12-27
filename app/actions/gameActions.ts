"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getGamesAdmin, getTopRatedGamesAdmin, getMostDownloadedGamesAdmin, getGameReviewsCached, getAllGamesCached, isPublicApprovedGame, updateCachedGameDownload, clearGamesCache } from "@/lib/firestore-admin";
import { syncGamesBackup } from "@/lib/games-backup-sync";
import { Game, Review } from "@/lib/firestore";

export async function afterGameCatalogChanged(gameId: string) {
    updateTag('games');
    revalidatePath('/');
    revalidatePath('/browse');
    revalidatePath('/top-rated');
    revalidatePath('/new-arrivals');
    revalidatePath('/3d-action');
    revalidatePath('/indian-games');
    revalidatePath('/racing-games');
    revalidatePath('/horror-games');
    revalidatePath('/mobile-games');
    revalidatePath(`/game/${gameId}`);
    revalidatePath(`/play/${gameId}`);
    try {
        const latestGames = await getAllGamesCached(true);
        await syncGamesBackup(latestGames.filter(isPublicApprovedGame));
    } catch (err) {
        console.warn("Non-fatal games backup sync error:", err);
    }
}

// In-memory reviews cache to avoid thousands of repetitive Firestore reads
interface CachedReviews {
    reviews: Review[];
    timestamp: number;
}
const reviewsCache = new Map<string, CachedReviews>();
const REVIEWS_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const PLAY_SAMPLE_RATE = 0.1; // Persist 1 in 10 plays to save ~90% of Firestore write quota
const PLAY_SAMPLE_WEIGHT = 10;

export async function incrementDownloadAction(gameId: string) {
    if (!gameId) return;
    try {
        updateCachedGameDownload(gameId);
        // Statistical sampling keeps aggregate play counts accurate while cutting Firestore writes by ~90%
        if (Math.random() >= PLAY_SAMPLE_RATE) return;

        const { adminDb } = await import('@/lib/firebase-admin');
        const { FieldValue } = await import('firebase-admin/firestore');
        await adminDb.collection('games').doc(gameId).update({
            downloadCount: FieldValue.increment(PLAY_SAMPLE_WEIGHT)
        });
    } catch (error) {
        console.error("Error incrementing download:", error);
    }
}

export async function getGameReviewsAction(gameId: string) {
    if (!gameId) return [];
    const now = Date.now();
    const cached = reviewsCache.get(gameId);
    if (cached && (now - cached.timestamp < REVIEWS_CACHE_TTL_MS)) {
        return cached.reviews;
    }

    try {
        const sorted = await getGameReviewsCached(gameId);
        reviewsCache.set(gameId, { reviews: sorted, timestamp: now });
        return sorted;
    } catch (error) {
        console.error("Error fetching reviews:", error);
        return cached ? cached.reviews : [];
    }
}

export async function addReviewAction(review: any) {
    try {
        if (review?.gameId) {
            reviewsCache.delete(review.gameId);
        }
        const { adminDb } = await import('@/lib/firebase-admin');
        const docRef = await adminDb.collection('reviews').add({
            ...review,
            createdAt: new Date() // Admin SDK uses native timestamp or Date
        });
        updateTag('reviews');
        if (review?.gameId) {
            updateTag(`game-reviews-${review.gameId}`);
            revalidatePath(`/game/${review.gameId}`);
        }
        return docRef.id;
    } catch (error) {
        console.error("Error adding review:", error);
        throw new Error("Failed to add review");
    }
}

export async function updateReviewAction(reviewId: string, content: string) {
    try {
        reviewsCache.clear();
        const { adminDb } = await import('@/lib/firebase-admin');
        await adminDb.collection('reviews').doc(reviewId).update({
            content,
            updatedAt: new Date()
        });
        updateTag('reviews');
    } catch (error) {
        console.error("Error updating review:", error);
        throw new Error("Failed to update review");
    }
}

export async function getUserRatingAction(gameId: string, userId: string) {
    try {
        const { adminDb } = await import('@/lib/firebase-admin');
        const docSnap = await adminDb.collection('ratings').doc(`${gameId}_${userId}`).get();
        if (docSnap.exists) {
            return docSnap.data()?.rating as number;
        }
        return null;
    } catch (error) {
        console.error("Error getting user rating:", error);
        return null;
    }
}

export async function submitRatingAction(gameId: string, userId: string, rating: number) {
    try {
        const { adminDb } = await import('@/lib/firebase-admin');
        const { FieldValue } = await import('firebase-admin/firestore');

        const ratingDocRef = adminDb.collection('ratings').doc(`${gameId}_${userId}`);
        const gameRef = adminDb.collection('games').doc(gameId);

        await adminDb.runTransaction(async (t) => {
            const ratingDoc = await t.get(ratingDocRef);
            if (ratingDoc.exists) {
                throw new Error("User has already rated this game.");
            }

            const gameDoc = await t.get(gameRef);
            if (!gameDoc.exists) {
                throw new Error("Game does not exist!");
            }

            const data = gameDoc.data();
            const currentRating = data?.rating || 0;
            const currentCount = data?.ratingCount || 0;

            const newCount = currentCount + 1;
            const newAverage = ((currentRating * currentCount) + rating) / newCount;

            t.set(ratingDocRef, {
                gameId,
                userId,
                rating,
                createdAt: new Date()
            });

            t.update(gameRef, {
                rating: newAverage,
                ratingCount: newCount
            });
        });
    } catch (error) {
        console.error("Error submitting rating:", error);
        throw new Error("Failed to submit rating");
    }
}

const MAX_PENDING_GAMES_PER_CREATOR = 3;

function stripProtectedGameFields(gameData: any, isAdmin: boolean) {
    const {
        userId: _userId,
        moderationStatus: _moderationStatus,
        moderationReason: _moderationReason,
        moderatedAt: _moderatedAt,
        submittedByEmail: _submittedByEmail,
        createdAt: _createdAt,
        updatedAt: _updatedAt,
        rating: _rating,
        ratingCount: _ratingCount,
        downloadCount: _downloadCount,
        hiddenFromHome: rawHiddenFromHome,
        showIn3dAction: rawShowIn3dAction,
        showInIndianGames: rawShowInIndianGames,
        markAsNew3d: rawMarkAsNew3d,
        actionCategory: rawActionCategory,
        ...safeData
    } = gameData || {};

    // Placement toggles (Home vs /3d-action vs /indian-games) are strictly restricted to Super Admin
    if (isAdmin) {
        return {
            ...safeData,
            ...(rawHiddenFromHome !== undefined ? { hiddenFromHome: Boolean(rawHiddenFromHome) } : {}),
            ...(rawShowIn3dAction !== undefined ? { showIn3dAction: Boolean(rawShowIn3dAction) } : {}),
            ...(rawShowInIndianGames !== undefined ? { showInIndianGames: Boolean(rawShowInIndianGames) } : {}),
            ...(rawMarkAsNew3d !== undefined ? { markAsNew3d: Boolean(rawMarkAsNew3d) } : {}),
            ...(rawActionCategory !== undefined ? { actionCategory: rawActionCategory } : {}),
        };
    }

    return safeData;
}

function buildGameSlug(rawTitle: unknown): string {
    const normalized = String(rawTitle || '')
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

    if (!normalized) {
        return `game-${Date.now().toString(36)}`;
    }

    const words = normalized.split(/\s+/);
    let slug = '';
    for (const word of words) {
        const next = slug ? `${slug}-${word}` : word;
        if (next.length > 50) break;
        slug = next;
    }

    return slug || words[0].slice(0, 50) || `game-${Date.now().toString(36)}`;
}

async function createGameWithUniqueSlug(adminDb: any, title: unknown, payload: Record<string, any>): Promise<string> {
    const baseSlug = buildGameSlug(title);
    const candidates = [
        baseSlug,
        `${baseSlug}-2`,
        `${baseSlug}-3`,
        `${baseSlug}-4`,
        `${baseSlug}-${Date.now().toString(36)}`,
    ];

    for (const candidateId of candidates) {
        try {
            // .create() atomically fails with ALREADY_EXISTS (6), guaranteeing zero accidental overwrites
            await adminDb.collection('games').doc(candidateId).create(payload);
            return candidateId;
        } catch (err: any) {
            const isAlreadyExists =
                err?.code === 6 ||
                err?.code === 'already-exists' ||
                /already exists/i.test(String(err?.message || ''));
            if (!isAlreadyExists) {
                throw err;
            }
        }
    }

    const docRef = await adminDb.collection('games').add(payload);
    return docRef.id;
}

export async function addGameAction(gameData: any, idToken: string) {
    try {
        const { verifyFirebaseIdToken, isSuperAdminEmail, adminDb } = await import('@/lib/firebase-admin');
        const decoded = await verifyFirebaseIdToken(idToken);
        const isAdmin = isSuperAdminEmail(decoded.email);

        if (!isAdmin) {
            // Single-field query avoids composite index errors while capping pending spam per creator
            const existingSnap = await adminDb
                .collection('games')
                .where('userId', '==', decoded.uid)
                .get();
            const pendingCount = existingSnap.docs.filter(
                (d) => d.data().moderationStatus === 'pending'
            ).length;
            if (pendingCount >= MAX_PENDING_GAMES_PER_CREATOR) {
                throw new Error(
                    `You already have ${MAX_PENDING_GAMES_PER_CREATOR} games pending approval. Please wait for Super Admin review.`
                );
            }
        }

        const safeGameData = stripProtectedGameFields(gameData, isAdmin);
        const moderationStatus: 'approved' | 'pending' = isAdmin ? 'approved' : 'pending';
        const now = new Date();

        const createdId = await createGameWithUniqueSlug(adminDb, safeGameData?.title, {
            ...safeGameData,
            userId: decoded.uid,
            submittedByEmail: decoded.email || '',
            moderationStatus,
            moderationReason: '',
            ...(isAdmin ? { moderatedAt: now } : {}),
            createdAt: now,
            rating: 0,
            ratingCount: 0,
            downloadCount: 0
        });

        // Only refresh public catalog/ISR/backup when Super Admin publishes directly (zero load on pending uploads)
        if (isAdmin) {
            clearGamesCache();
            await afterGameCatalogChanged(createdId);
        }

        return { id: createdId, moderationStatus };
    } catch (error: any) {
        console.error("Error adding game:", error);
        throw new Error(error?.message || "Failed to add game");
    }
}

export async function updateGameAction(gameId: string, gameData: any, idToken: string) {
    try {
        const { verifyFirebaseIdToken, isSuperAdminEmail, adminDb } = await import('@/lib/firebase-admin');
        const decoded = await verifyFirebaseIdToken(idToken);
        const isAdmin = isSuperAdminEmail(decoded.email);
        const gameRef = adminDb.collection('games').doc(gameId);
        const existingSnap = await gameRef.get();
        if (!existingSnap.exists) {
            throw new Error("Game not found");
        }
        const existingData = existingSnap.data();
        if (existingData?.userId !== decoded.uid && !isAdmin) {
            throw new Error("Forbidden: You do not own this game");
        }

        const wasPubliclyApproved =
            existingData?.moderationStatus !== 'pending' &&
            existingData?.moderationStatus !== 'rejected';

        // Non-admin edits revert the game to pending so approved listings cannot be swapped post-review
        const nextStatus: 'approved' | 'pending' = isAdmin ? 'approved' : 'pending';
        const safeGameData = stripProtectedGameFields(gameData, isAdmin);
        const now = new Date();

        await gameRef.update({
            ...safeGameData,
            userId: existingData?.userId || decoded.uid,
            moderationStatus: nextStatus,
            moderationReason: '',
            ...(isAdmin ? { moderatedAt: now } : {}),
            updatedAt: now
        });

        if (isAdmin || wasPubliclyApproved) {
            clearGamesCache();
            await afterGameCatalogChanged(gameId);
        }

        return { id: gameId, moderationStatus: nextStatus };
    } catch (error: any) {
        console.error("Error updating game:", error);
        throw new Error(error?.message || "Failed to update game");
    }
}

export async function deleteGameAction(gameId: string, idToken: string) {
    try {
        const { verifyFirebaseIdToken, isSuperAdminEmail, adminDb } = await import('@/lib/firebase-admin');
        const decoded = await verifyFirebaseIdToken(idToken);
        const gameRef = adminDb.collection('games').doc(gameId);
        const existingSnap = await gameRef.get();
        if (!existingSnap.exists) {
            throw new Error("Game not found");
        }
        const existingData = existingSnap.data();
        if (existingData?.userId !== decoded.uid && !isSuperAdminEmail(decoded.email)) {
            throw new Error("Forbidden: You do not own this game");
        }

        const wasPubliclyApproved =
            existingData?.moderationStatus !== 'pending' &&
            existingData?.moderationStatus !== 'rejected';

        await gameRef.delete();

        if (wasPubliclyApproved) {
            clearGamesCache();
            await afterGameCatalogChanged(gameId);
        }
    } catch (error) {
        console.error("Error deleting game:", error);
        throw new Error("Failed to delete game");
    }
}

function serializeGameDoc(id: string, data: Record<string, any> | undefined): Game {
    const result: Record<string, any> = { id, ...(data || {}) };
    for (const [key, val] of Object.entries(result)) {
        if (val && typeof val.toDate === "function") {
            result[key] = val.toDate().toISOString();
        }
    }
    if (!result.createdAt) {
        result.createdAt = new Date().toISOString();
    }
    return result as Game;
}

export async function getUserGamesAction(userId: string) {
    try {
        const { adminDb } = await import('@/lib/firebase-admin');
        const snapshot = await adminDb.collection('games')
            .where("userId", "==", userId)
            .get();

        const games = snapshot.docs.map(doc => serializeGameDoc(doc.id, doc.data()));

        return games.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    } catch (error) {
        console.error("Error fetching user games:", error);
        return [];
    }
}


export async function fetchGamesAction() {
    return await getGamesAdmin();
}

export async function fetchTopRatedGamesAction() {
    return await getTopRatedGamesAdmin();
}

export async function fetchMostDownloadedGamesAction() {
    return await getMostDownloadedGamesAdmin();
}

export async function getGameByIdAction(gameId: string) {
    try {
        const { adminDb } = await import('@/lib/firebase-admin');
        const doc = await adminDb.collection('games').doc(gameId).get();
        if (!doc.exists) return null;

        return serializeGameDoc(doc.id, doc.data());
    } catch (error) {
        console.error("Error fetching game by ID:", error);
        return null;
    }
}
