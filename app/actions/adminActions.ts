"use server";

import { adminDb, verifySuperAdminToken } from "@/lib/firebase-admin";

// Helper to sanitize data
const sanitize = (doc: any) => {
    const data = doc.data();
    return {
        id: doc.id,
        ...data,
        createdAt: (data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt) || new Date().toISOString(),
        updatedAt: (data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt),
        lastLogin: (data.lastLogin?.toDate ? data.lastLogin.toDate().toISOString() : data.lastLogin)
    };
};

export async function getAllGamesAdminAction(idToken: string, forceRefresh: boolean = false) {
    try {
        await verifySuperAdminToken(idToken);
        const { getAllGamesCached } = await import("@/lib/firestore-admin");
        return await getAllGamesCached(forceRefresh);
    } catch (error) {
        console.error("Error fetching all games:", error);
        return [];
    }
}

export async function getAdminOverviewStatsAction(idToken: string, forceRefresh: boolean = false) {
    try {
        await verifySuperAdminToken(idToken);
        const { getAllGamesCached } = await import("@/lib/firestore-admin");
        const { getBlogPostsAdmin } = await import("@/lib/firestore-blog");

        const [games, blogs, subscribersCountSnap, usersCountSnap, messagesCountSnap, postsCountSnap] = await Promise.all([
            getAllGamesCached(forceRefresh),
            getBlogPostsAdmin(false),
            adminDb.collection("subscribers").count().get(),
            adminDb.collection("users").count().get(),
            adminDb.collection("contact_messages").count().get(),
            adminDb.collection("posts").count().get(),
        ]);

        const totalDownloads = games.reduce((acc: number, g: any) => acc + (g.downloadCount || 0), 0);
        const avgRating = games.length > 0
            ? games.reduce((acc: number, g: any) => acc + (g.rating || 0), 0) / games.length
            : 0;

        return {
            games,
            counts: {
                games: games.length,
                downloads: totalDownloads,
                avgRating,
                subscribers: subscribersCountSnap.data().count,
                users: usersCountSnap.data().count,
                messages: messagesCountSnap.data().count,
                posts: postsCountSnap.data().count,
                blogs: blogs.length,
            }
        };
    } catch (error) {
        console.error("Error fetching admin overview stats:", error);
        return null;
    }
}

export async function getSubscribersAction(idToken: string, limitCount: number = 100) {
    try {
        await verifySuperAdminToken(idToken);
        const snapshot = await adminDb
            .collection("subscribers")
            .orderBy("createdAt", "desc")
            .limit(limitCount)
            .get();
        return snapshot.docs.map(doc => sanitize(doc));
    } catch (error) {
        console.error("Error fetching subscribers:", error);
        return [];
    }
}

export async function getContactMessagesAction(idToken: string) {
    try {
        await verifySuperAdminToken(idToken);
        const snapshot = await adminDb.collection("contact_messages").get(); // Remove orderBy to avoid index errors
        const messages = snapshot.docs.map(doc => sanitize(doc));

        // Sort in-memory: Newest first
        return messages.sort((a: any, b: any) => {
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();
            return dateB - dateA;
        });
    } catch (error) {
        console.error("Error fetching messages:", error);
        return [];
    }
}

export async function updateContactMessageStatusAction(
    idToken: string,
    messageId: string,
    status: 'new' | 'pending' | 'approved' | 'rejected' | 'read' | 'replied',
    decisionReason: string
) {
    try {
        await verifySuperAdminToken(idToken);
        await adminDb.collection("contact_messages").doc(messageId).update({
            status,
            decisionReason: decisionReason.trim(),
            read: status !== 'new',
            updatedAt: new Date(),
        });
        return { success: true };
    } catch (error) {
        console.error(`Error updating contact message ${messageId}:`, error);
        return { success: false, error: String(error) };
    }
}

export async function getAllUsersAction(idToken: string, limitCount: number = 100) {
    try {
        await verifySuperAdminToken(idToken);
        const snapshot = await adminDb
            .collection("users")
            .orderBy("createdAt", "desc")
            .limit(limitCount)
            .get();
        const users = snapshot.docs.map(doc => sanitize(doc));

        // Sort in-memory: Recent login first, fallback to createdAt
        return users.sort((a: any, b: any) => {
            const dateA = a.lastLogin ? new Date(a.lastLogin).getTime() : new Date(a.createdAt || 0).getTime();
            const dateB = b.lastLogin ? new Date(b.lastLogin).getTime() : new Date(b.createdAt || 0).getTime();
            return dateB - dateA;
        });
    } catch (error) {
        console.error("Error fetching users:", error);
        return [];
    }
}

// Blog Administration Server Actions
export async function getAllBlogPostsAdminAction(idToken: string) {
    try {
        await verifySuperAdminToken(idToken);
        const { getBlogPostsAdmin } = await import("@/lib/firestore-blog");
        const posts = await getBlogPostsAdmin();
        return posts.map(p => ({
            ...p,
            createdAt: p.createdAt || new Date().toISOString()
        }));
    } catch (error) {
        console.error("Error in getAllBlogPostsAdminAction:", error);
        return [];
    }
}

export async function updateBlogPostAdminAction(idToken: string, id: string, postData: any) {
    try {
        await verifySuperAdminToken(idToken);
        const { updateBlogPostAdmin } = await import("@/lib/firestore-blog");
        const { revalidatePath, updateTag } = await import("next/cache");
        const res = await updateBlogPostAdmin(id, postData);
        if (res.success) {
            updateTag("blogs");
            updateTag("blog-index");
            revalidatePath("/blog");
        }
        return res;
    } catch (error) {
        console.error(`Error in updateBlogPostAdminAction for ${id}:`, error);
        return { success: false, error: String(error) };
    }
}

export async function deleteBlogPostAdminAction(idToken: string, id: string) {
    try {
        await verifySuperAdminToken(idToken);
        const { deleteBlogPostAdmin } = await import("@/lib/firestore-blog");
        const { revalidatePath, updateTag } = await import("next/cache");
        const res = await deleteBlogPostAdmin(id);
        if (res.success) {
            updateTag("blogs");
            updateTag("blog-index");
            revalidatePath("/blog");
        }
        return res;
    } catch (error) {
        console.error(`Error in deleteBlogPostAdminAction for ${id}:`, error);
        return { success: false, error: String(error) };
    }
}

export async function moderateGameAction(
    idToken: string,
    gameId: string,
    status: 'approved' | 'rejected',
    reason: string = '',
    options?: {
        placement?: 'home' | '3d-action' | 'both';
        markAsNew3d?: boolean;
        actionCategory?: 'Racing & Drift' | 'Open World' | 'Action & Sports';
    }
) {
    try {
        await verifySuperAdminToken(idToken);
        const gameRef = adminDb.collection('games').doc(gameId);
        const snap = await gameRef.get();
        if (!snap.exists) {
            return { success: false as const, error: 'Game not found' };
        }

        const existingData = snap.data();
        const wasPubliclyApproved =
            existingData?.moderationStatus !== 'pending' &&
            existingData?.moderationStatus !== 'rejected';

        const placementUpdates: {
            hiddenFromHome?: boolean;
            showIn3dAction?: boolean;
            markAsNew3d?: boolean;
            actionCategory?: 'Racing & Drift' | 'Open World' | 'Action & Sports';
        } = {};
        if (status === 'approved' && options?.placement) {
            if (options.placement === 'home') {
                placementUpdates.hiddenFromHome = false;
                placementUpdates.showIn3dAction = false;
                placementUpdates.markAsNew3d = false;
            } else if (options.placement === '3d-action') {
                placementUpdates.hiddenFromHome = true;
                placementUpdates.showIn3dAction = true;
                placementUpdates.markAsNew3d = options.markAsNew3d ?? true;
            } else if (options.placement === 'both') {
                placementUpdates.hiddenFromHome = false;
                placementUpdates.showIn3dAction = true;
                placementUpdates.markAsNew3d = options.markAsNew3d ?? true;
            }
            if (options.actionCategory) {
                placementUpdates.actionCategory = options.actionCategory;
            }
        }

        await gameRef.update({
            moderationStatus: status,
            moderationReason: status === 'rejected' ? reason.trim() : '',
            moderatedAt: new Date(),
            ...placementUpdates,
        });

        // Refresh public catalog & backup when publishing an approved game or unpublishing a previously live one
        if (status === 'approved' || wasPubliclyApproved) {
            const { clearGamesCache } = await import('@/lib/firestore-admin');
            const { afterGameCatalogChanged } = await import('@/app/actions/gameActions');
            clearGamesCache();
            await afterGameCatalogChanged(gameId);
        }

        return { success: true as const, moderationStatus: status, ...placementUpdates };
    } catch (error) {
        console.error(`Error moderating game ${gameId}:`, error);
        return { success: false as const, error: String(error) };
    }
}
