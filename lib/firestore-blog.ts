import { cache } from "react";
import { adminDb } from "./firebase-admin";
import { BlogPost, blogPosts } from "./blogData";

const BLOG_COLLECTION = "blog_posts";

// In-Memory Cache store (keeps Firestore reads minimal, just like firestore-admin.ts)
let cachedBlogPosts: BlogPost[] | null = null;
let lastBlogCacheTime = 0;
const BLOG_CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

export const clearBlogCache = () => {
    cachedBlogPosts = null;
    lastBlogCacheTime = 0;
};

// Helper to convert Firestore timestamp to ISO string
const convertTimestamps = (data: any) => {
    if (!data) return data;
    const result = { ...data };
    if (result.createdAt && result.createdAt.toDate) {
        result.createdAt = result.createdAt.toDate().toISOString();
    }
    if (result.updatedAt && result.updatedAt.toDate) {
        result.updatedAt = result.updatedAt.toDate().toISOString();
    }
    return result;
};

/**
 * Fetches all blog posts with a 2-hour server-side memory cache to save Firestore quota.
 */
const getAllBlogPostsCached = async (forceRefresh = false): Promise<BlogPost[]> => {
    const now = Date.now();
    if (!forceRefresh && cachedBlogPosts && cachedBlogPosts.length > 0 && (now - lastBlogCacheTime < BLOG_CACHE_TTL_MS)) {
        return cachedBlogPosts;
    }

    try {
        const snapshot = await adminDb.collection(BLOG_COLLECTION)
            .orderBy("createdAt", "desc")
            .get();

        if (snapshot && !snapshot.empty) {
            const posts = snapshot.docs.map(doc => ({
                id: doc.id,
                ...convertTimestamps(doc.data())
            } as unknown as BlogPost));

            cachedBlogPosts = posts;
            lastBlogCacheTime = now;
            return posts;
        }
    } catch (error) {
        console.error("Error fetching blog posts (admin):", error);
    }

    if (cachedBlogPosts && cachedBlogPosts.length > 0) {
        return cachedBlogPosts;
    }

    return [];
};

// Fetch only N active recent blog posts from memory cache (0 extra Firestore reads)
export const getRecentBlogPostsAdmin = async (limitCount: number = 4): Promise<BlogPost[]> => {
    const posts = await getAllBlogPostsCached();
    return posts.filter(p => !p.redirectTo).slice(0, limitCount);
};

// Fetch blog posts (active-only by default, or all including redirects when requested)
export const getBlogPostsAdmin = async (includeRedirected: boolean = false): Promise<BlogPost[]> => {
    const posts = await getAllBlogPostsCached();
    return includeRedirected ? posts : posts.filter(p => !p.redirectTo);
};

// Fetch paginated active blog posts from memory cache (0 extra Firestore offset reads)
export const getBlogPostsPaginatedAdmin = async (limit: number, offset: number): Promise<BlogPost[]> => {
    const active = await getBlogPostsAdmin(false);
    return active.slice(offset, offset + limit);
};

// Get total count of active blog posts from memory cache (0 extra Firestore count reads)
export const getBlogPostsCountAdmin = async (): Promise<number> => {
    const active = await getBlogPostsAdmin(false);
    return active.length;
};

// Fetch a single blog post by slug (checks memory cache first; includes redirected posts so 308 redirects work)
export const getBlogPostBySlugAdmin = cache(async (slug: string): Promise<BlogPost | null> => {
    const allPosts = await getAllBlogPostsCached();
    const cachedMatch = allPosts.find(p => p.slug === slug);
    if (cachedMatch) return cachedMatch;

    try {
        const snapshot = await adminDb.collection(BLOG_COLLECTION)
            .where("slug", "==", slug)
            .limit(1)
            .get();

        if (snapshot.empty) {
            return null;
        }

        const doc = snapshot.docs[0];
        return {
            id: doc.id,
            ...convertTimestamps(doc.data())
        } as unknown as BlogPost;
    } catch (error) {
        console.error(`Error fetching blog post by slug ${slug} (admin):`, error);
        return null;
    }
});

// Create a new blog post (server-side)
export const createBlogPostAdmin = async (postData: Omit<BlogPost, 'id'>) => {
    try {
        const createdAt = new Date();
        const docRef = await adminDb.collection(BLOG_COLLECTION).add({
            ...postData,
            createdAt: createdAt
        });
        clearBlogCache();
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error("Error creating blog post (admin):", error);
        return { success: false, error };
    }
};

// Seeder to populate initial blog posts if Firestore collection is empty
export const seedInitialBlogPosts = async () => {
    try {
        const snapshot = await adminDb.collection(BLOG_COLLECTION).limit(1).get();
        
        // If collection already has posts, do not seed
        if (!snapshot.empty) {
            return { success: true, seeded: false };
        }

        console.log("Blog collection is empty. Seeding initial posts...");
        
        // Seed in reverse chronological order to maintain sort order
        const reversedPosts = [...blogPosts].reverse();
        
        for (let i = 0; i < reversedPosts.length; i++) {
            const post = reversedPosts[i];
            
            // Generate distinct mock creation dates (e.g. 1 day apart)
            const mockDate = new Date();
            mockDate.setDate(mockDate.getDate() - (reversedPosts.length - 1 - i));
            
            await adminDb.collection(BLOG_COLLECTION).add({
                title: post.title,
                slug: post.slug,
                description: post.description,
                category: post.category,
                date: post.date,
                author: post.author,
                readTime: post.readTime,
                coverImage: post.coverImage,
                content: post.content,
                createdAt: mockDate
            });
        }

        console.log("Successfully seeded 5 initial blog posts.");
        return { success: true, seeded: true };
    } catch (error) {
        console.error("Error seeding initial blog posts:", error);
        return { success: false, error };
    }
};

// Update an existing blog post (server-side)
export const updateBlogPostAdmin = async (id: string, postData: Partial<BlogPost>) => {
    try {
        const updateData: any = { ...postData };
        if (updateData.id) delete updateData.id; // Prevent writing ID inside doc data
        
        await adminDb.collection(BLOG_COLLECTION).doc(id).update({
            ...updateData,
            updatedAt: new Date()
        });
        return { success: true };
    } catch (error) {
        console.error(`Error updating blog post ${id} (admin):`, error);
        return { success: false, error };
    }
};

// Delete a blog post (server-side)
export const deleteBlogPostAdmin = async (id: string) => {
    try {
        await adminDb.collection(BLOG_COLLECTION).doc(id).delete();
        return { success: true };
    } catch (error) {
        console.error(`Error deleting blog post ${id} (admin):`, error);
        return { success: false, error };
    }
};
