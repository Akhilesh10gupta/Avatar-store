import { cache } from "react";
import { unstable_cache } from "next/cache";
import { adminDb } from "./firebase-admin";
import { BlogPost, blogPosts } from "./blogData";

const BLOG_COLLECTION = "blog_posts";

// Lambda-local in-memory caches (5 min TTL) backed by cross-lambda Next.js Data Cache (4h index / 24h post)
let cachedBlogIndex: BlogPost[] | null = null;
let lastBlogCacheTime = 0;
const MEMORY_CACHE_TTL_MS = 5 * 60 * 1000;

const blogPostMemoryCache = new Map<string, { post: BlogPost | null; ts: number }>();

export const clearBlogCache = () => {
    cachedBlogIndex = null;
    lastBlogCacheTime = 0;
    blogPostMemoryCache.clear();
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
 * Fetches lightweight blog index metadata (omitting heavy HTML `content`) so it fits well under
 * Vercel's 2MB Data Cache limit and avoids transferring megabytes when listing or generating sitemaps.
 */
const fetchBlogIndexFromFirestore = async (): Promise<BlogPost[]> => {
    try {
        const snapshot = await adminDb.collection(BLOG_COLLECTION)
            .select(
                "slug",
                "title",
                "description",
                "author",
                "date",
                "readTime",
                "category",
                "coverImage",
                "keywords",
                "createdAt",
                "updatedAt",
                "redirectTo"
            )
            .orderBy("createdAt", "desc")
            .get();

        if (snapshot && !snapshot.empty) {
            return snapshot.docs.map(doc => ({
                id: doc.id,
                content: "",
                ...convertTimestamps(doc.data())
            } as unknown as BlogPost));
        }
    } catch (error) {
        console.error("Error fetching blog index (admin):", error);
    }

    if (cachedBlogIndex && cachedBlogIndex.length > 0) {
        return cachedBlogIndex;
    }

    return [];
};

const fetchBlogIndexSharedCache = unstable_cache(
    fetchBlogIndexFromFirestore,
    ["firestore-blog-index"],
    { revalidate: 14400, tags: ["blogs", "blog-index"] }
);

const getAllBlogPostsCached = async (forceRefresh = false): Promise<BlogPost[]> => {
    const now = Date.now();
    if (!forceRefresh && cachedBlogIndex && cachedBlogIndex.length > 0 && (now - lastBlogCacheTime < MEMORY_CACHE_TTL_MS)) {
        return cachedBlogIndex;
    }

    let posts: BlogPost[];
    if (forceRefresh) {
        posts = await fetchBlogIndexFromFirestore();
    } else {
        try {
            posts = await fetchBlogIndexSharedCache();
        } catch {
            posts = await fetchBlogIndexFromFirestore();
        }
    }

    cachedBlogIndex = posts;
    lastBlogCacheTime = now;
    return posts;
};

// Fetch only N active recent blog posts from memory/Data cache (0 extra Firestore reads)
export const getRecentBlogPostsAdmin = async (limitCount: number = 4): Promise<BlogPost[]> => {
    const posts = await getAllBlogPostsCached();
    return posts.filter(p => !p.redirectTo).slice(0, limitCount);
};

// Fetch blog posts index (active-only by default, or all including redirects when requested)
export const getBlogPostsAdmin = async (includeRedirected: boolean = false): Promise<BlogPost[]> => {
    const posts = await getAllBlogPostsCached();
    return includeRedirected ? posts : posts.filter(p => !p.redirectTo);
};

// Fetch paginated active blog posts from cache (0 extra Firestore offset reads)
export const getBlogPostsPaginatedAdmin = async (limit: number, offset: number): Promise<BlogPost[]> => {
    const active = await getBlogPostsAdmin(false);
    return active.slice(offset, offset + limit);
};

// Get total count of active blog posts from cache (0 extra Firestore count reads)
export const getBlogPostsCountAdmin = async (): Promise<number> => {
    const active = await getBlogPostsAdmin(false);
    return active.length;
};

const fetchSingleBlogBySlugFromFirestore = async (slug: string): Promise<BlogPost | null> => {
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
};

// Fetch a single blog post by slug (1 read max on cache miss; shared across all lambdas via unstable_cache)
export const getBlogPostBySlugAdmin = cache(async (slug: string): Promise<BlogPost | null> => {
    if (!slug) return null;
    const now = Date.now();
    const mem = blogPostMemoryCache.get(slug);
    if (mem && (now - mem.ts < MEMORY_CACHE_TTL_MS)) {
        return mem.post;
    }

    let post: BlogPost | null;
    try {
        const cachedFn = unstable_cache(
            async () => fetchSingleBlogBySlugFromFirestore(slug),
            ["firestore-blog-post", slug],
            { revalidate: 86400, tags: ["blogs", `blog-${slug}`] }
        );
        post = await cachedFn();
    } catch {
        post = await fetchSingleBlogBySlugFromFirestore(slug);
    }

    blogPostMemoryCache.set(slug, { post, ts: now });
    return post;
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
        const cached = await getAllBlogPostsCached();
        if (cached.length > 0) {
            return { success: true, seeded: false };
        }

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

        clearBlogCache();
        console.log("Successfully seeded initial blog posts.");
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
        clearBlogCache();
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
        clearBlogCache();
        return { success: true };
    } catch (error) {
        console.error(`Error deleting blog post ${id} (admin):`, error);
        return { success: false, error };
    }
};
