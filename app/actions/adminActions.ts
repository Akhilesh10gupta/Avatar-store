"use server";

import { adminDb } from "@/lib/firebase-admin";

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

export async function getAllGamesAdminAction(forceRefresh: boolean = false) {
    try {
        const { getAllGamesCached } = await import("@/lib/firestore-admin");
        return await getAllGamesCached(forceRefresh);
    } catch (error) {
        console.error("Error fetching all games:", error);
        return [];
    }
}

export async function getAdminOverviewStatsAction(forceRefresh: boolean = false) {
    try {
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

export async function getSubscribersAction(limitCount: number = 100) {
    try {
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

export async function getContactMessagesAction() {
    try {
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
    messageId: string,
    status: 'new' | 'pending' | 'approved' | 'rejected' | 'read' | 'replied',
    decisionReason: string
) {
    try {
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

export async function getAllUsersAction(limitCount: number = 100) {
    try {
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
export async function getAllBlogPostsAdminAction() {
    try {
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

export async function updateBlogPostAdminAction(id: string, postData: any) {
    try {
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

export async function deleteBlogPostAdminAction(id: string) {
    try {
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
