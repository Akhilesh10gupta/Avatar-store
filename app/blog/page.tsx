import { Suspense } from "react";
import { getBlogPostsAdmin, seedInitialBlogPosts } from "@/lib/firestore-blog";
import BlogListClient from "@/components/BlogListClient";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Gaming Blog & News | Avatar Play",
    description: "Deep dives, expert insights, and late-breaking news from the gaming frontier. Read articles about game tech, retro revivals, cyber avatars, and industry trends.",
};

// True Next.js ISR (no server-side searchParams opt-out): cached at Vercel & Cloudflare edge for 1 hour
export const revalidate = 3600;

export default async function BlogHome() {
    let posts = await getBlogPostsAdmin(false);

    // Self-Healing Seeder fallback only if database is completely empty
    if (posts.length === 0) {
        console.log("No blog posts found in Firestore. Seeding database...");
        await seedInitialBlogPosts();
        posts = await getBlogPostsAdmin(false);
    }

    return (
        <div className="space-y-12 pb-12">
            {/* Header Section */}
            <div className="text-center md:text-left space-y-4 max-w-3xl">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                    Gaming News &amp; <span className="text-violet-400">Insights</span>
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                    Explore high-fidelity analysis, gaming culture reviews, developer stories, and cybersecurity guidelines on our curated blog feed.
                </p>
            </div>

            <Suspense fallback={<div className="text-sm text-muted-foreground">Loading articles...</div>}>
                <BlogListClient posts={posts} />
            </Suspense>
        </div>
    );
}
