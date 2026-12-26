"use server";

import { revalidatePath, unstable_cache, updateTag } from "next/cache";
import { adminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import { Post, Comment } from "@/lib/firestore"; // Import types

// Helper to sanitize data for client (convert timestamps)
const sanitizeDoc = (doc: any) => {
    const data = doc.data();
    return {
        id: doc.id,
        ...data,
        createdAt: (data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt) || new Date().toISOString(),
        updatedAt: (data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt)
    };
};

// --- Posts ---

const fetchAllPostsCached = unstable_cache(
    async (): Promise<Post[]> => {
        const snapshot = await adminDb.collection("posts").get();
        const posts = snapshot.docs.map(doc => sanitizeDoc(doc) as Post);
        posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        return posts;
    },
    ["community-posts-all"],
    { revalidate: 1800, tags: ["community-posts"] }
);

export async function getPostsAction(page: number = 1, limit: number = 10) {
    try {
        const posts = await fetchAllPostsCached();

        // Pagination (slice in memory)
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        return posts.slice(startIndex, endIndex);
    } catch (error) {
        console.error("Error fetching posts:", error);
        return [];
    }
}

export async function addPostAction(post: any, idToken?: string) {
    try {
        const { verifySuperAdminToken } = await import("@/lib/firebase-admin");
        await verifySuperAdminToken(idToken);
        const docRef = await adminDb.collection("posts").add({
            ...post,
            likes: [],
            commentCount: 0,
            createdAt: new Date()
        });
        updateTag("community-posts");
        revalidatePath("/community");
        return docRef.id;
    } catch (error) {
        console.error("Error adding post:", error);
        throw new Error("Unauthorized or failed to add post");
    }
}

export async function deletePostAction(postId: string) {
    try {
        await adminDb.collection("posts").doc(postId).delete();
        updateTag("community-posts");
        revalidatePath("/community");
    } catch (error) {
        console.error("Error deleting post:", error);
        throw new Error("Failed to delete post");
    }
}

export async function updatePostAction(postId: string, content: string) {
    try {
        await adminDb.collection("posts").doc(postId).update({
            content,
            updatedAt: new Date()
        });
        updateTag("community-posts");
        revalidatePath("/community");
    } catch (error) {
        console.error("Error updating post:", error);
        throw new Error("Failed to update post");
    }
}

export async function toggleLikePostAction(postId: string, userId: string) {
    const postRef = adminDb.collection("posts").doc(postId);
    await adminDb.runTransaction(async (t) => {
        const doc = await t.get(postRef);
        if (!doc.exists) throw new Error("Post does not exist");

        const likes = doc.data()?.likes || [];
        const newLikes = likes.includes(userId)
            ? likes.filter((id: string) => id !== userId)
            : [...likes, userId];

        t.update(postRef, { likes: newLikes });
    });
    updateTag("community-posts");
}

// --- Comments ---

export async function getPostCommentsAction(postId: string, lastDocId?: string) {
    try {
        const fetchCommentsCached = unstable_cache(
            async () => {
                const snapshot = await adminDb.collection("comments")
                    .where("postId", "==", postId)
                    .get();

                const allComments = snapshot.docs.map(doc => sanitizeDoc(doc) as Comment);
                allComments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
                return allComments.slice(0, 50);
            },
            ["community-post-comments", postId],
            { revalidate: 600, tags: ["community-comments", `post-comments-${postId}`] }
        );

        const comments = await fetchCommentsCached();

        return {
            comments,
            lastDocId: comments.length > 0 ? comments[comments.length - 1].id : null
        };
    } catch (error) {
        console.error("Error fetching comments:", error);
        return { comments: [], lastDocId: null };
    }
}

export async function addCommentAction(comment: any) {
    try {
        const newCommentId = await adminDb.runTransaction(async (t) => {
            const commentRef = adminDb.collection("comments").doc();
            const postRef = adminDb.collection("posts").doc(comment.postId);

            const postDoc = await t.get(postRef);
            if (!postDoc.exists) throw new Error("Post not found");

            t.set(commentRef, {
                ...comment,
                likes: [],
                createdAt: new Date()
            });

            t.update(postRef, {
                commentCount: FieldValue.increment(1)
            });

            return commentRef.id;
        });

        updateTag("community-posts");
        updateTag("community-comments");
        if (comment?.postId) {
            updateTag(`post-comments-${comment.postId}`);
        }
        return newCommentId;
    } catch (error) {
        console.error("Error adding comment:", error);
        throw new Error("Failed to add comment");
    }
}

export async function deleteCommentAction(commentId: string, postId: string) {
    try {
        await adminDb.runTransaction(async (t) => {
            const commentRef = adminDb.collection("comments").doc(commentId);
            const postRef = adminDb.collection("posts").doc(postId);

            t.delete(commentRef);
            t.update(postRef, {
                commentCount: FieldValue.increment(-1)
            });
        });
        updateTag("community-posts");
        updateTag("community-comments");
        if (postId) {
            updateTag(`post-comments-${postId}`);
        }
    } catch (error) {
        console.error("Error deleting comment:", error);
        throw new Error("Failed to delete comment");
    }
}

export async function updateCommentAction(commentId: string, content: string) {
    try {
        await adminDb.collection("comments").doc(commentId).update({
            content,
            updatedAt: new Date()
        });
        updateTag("community-comments");
    } catch (error) {
        console.error("Error updating comment:", error);
        throw new Error("Failed to update comment");
    }
}

export async function toggleLikeCommentAction(commentId: string, userId: string) {
    const commentRef = adminDb.collection("comments").doc(commentId);
    await adminDb.runTransaction(async (t) => {
        const doc = await t.get(commentRef);
        if (!doc.exists) throw new Error("Comment does not exist");

        const likes = doc.data()?.likes || [];
        const newLikes = likes.includes(userId)
            ? likes.filter((id: string) => id !== userId)
            : [...likes, userId];

        t.update(commentRef, { likes: newLikes });
    });
    updateTag("community-comments");
}

export async function getUserPostsAction(userId: string) {
    try {
        const snapshot = await adminDb.collection("posts")
            .where("userId", "==", userId)
            .get();

        const posts = snapshot.docs.map(doc => sanitizeDoc(doc) as Post);
        return posts.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
        console.error("Error fetching user posts:", error);
        return [];
    }
}


