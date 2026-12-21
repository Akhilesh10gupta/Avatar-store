'use client';

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Calendar, Clock, ChevronRight, ArrowLeft, ArrowRight } from "lucide-react";
import type { BlogPost } from "@/lib/blogData";

type BlogCardItem = Omit<BlogPost, 'content'>;

interface BlogListClientProps {
    posts: BlogCardItem[];
}

const POSTS_PER_PAGE = 7; // 1 featured post + 6 grid posts on page 1

function getCategoryStyles(category: string) {
    switch (category.toLowerCase()) {
        case "technology":
            return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
        case "culture":
            return "bg-pink-500/10 text-pink-400 border-pink-500/20";
        case "design":
            return "bg-violet-500/10 text-violet-400 border-violet-500/20";
        case "industry":
            return "bg-orange-500/10 text-orange-400 border-orange-500/20";
        case "security":
            return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
        default:
            return "bg-primary/10 text-primary border-primary/20";
    }
}

export default function BlogListClient({ posts: allPosts }: BlogListClientProps) {
    const searchParams = useSearchParams();
    const rawPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const currentPage = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;

    const totalPages = Math.max(1, Math.ceil(allPosts.length / POSTS_PER_PAGE));
    const offset = (currentPage - 1) * POSTS_PER_PAGE;
    const posts = allPosts.slice(offset, offset + POSTS_PER_PAGE);

    const featuredPost = currentPage === 1 ? posts[0] : null;
    const gridPosts = currentPage === 1 ? posts.slice(1) : posts;

    return (
        <>
            {/* Featured Post (Only rendered on Page 1) */}
            {featuredPost && (
                <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d0e14] p-1 transition-colors duration-200 hover:border-violet-500/35">
                    <Link href={`/blog/${featuredPost.slug}`} prefetch={false} className="grid md:grid-cols-[1.2fr_1fr] gap-6 md:gap-8 p-5 md:p-8 relative">
                        {/* Image */}
                        <div className="relative aspect-[16/10] md:aspect-auto md:h-[350px] overflow-hidden rounded-xl border border-white/10 bg-slate-950">
                            <Image
                                src={featuredPost.coverImage}
                                alt={featuredPost.title}
                                fill
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                                priority
                                decoding="async"
                            />
                        </div>
                        {/* Meta & Info */}
                        <div className="flex flex-col justify-between py-2 space-y-4">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryStyles(featuredPost.category)}`}>
                                        {featuredPost.category}
                                    </span>
                                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {featuredPost.readTime}
                                    </span>
                                </div>
                                <h2 className="text-2xl md:text-3xl font-bold text-white group-hover:text-violet-400 transition-colors duration-300">
                                    {featuredPost.title}
                                </h2>
                                <p className="text-muted-foreground text-base leading-relaxed">
                                    {featuredPost.description}
                                </p>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-xs font-bold text-violet-400">
                                        {featuredPost.author.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="text-sm font-semibold text-white">{featuredPost.author}</div>
                                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {featuredPost.date}
                                        </div>
                                    </div>
                                </div>
                                <span className="inline-flex items-center text-sm font-bold text-violet-400 group-hover:translate-x-1 transition-transform duration-300">
                                    Read Article <ChevronRight className="w-4 h-4 ml-1" />
                                </span>
                            </div>
                        </div>
                    </Link>
                </div>
            )}

            {/* Grid of Other Posts */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {gridPosts.map((post) => (
                    <div
                        key={post.slug}
                        className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0d0e14] transition-colors duration-200 hover:border-violet-500/30 hover:bg-[#12141c] [content-visibility:auto] [contain-intrinsic-size:auto_420px]"
                    >
                        <Link href={`/blog/${post.slug}`} prefetch={false} className="flex flex-col h-full">
                            {/* Image */}
                            <div className="relative aspect-[16/10] overflow-hidden rounded-t-2xl border-b border-white/10 bg-slate-950">
                                <Image
                                    src={post.coverImage}
                                    alt={post.title}
                                    fill
                                    loading="lazy"
                                    decoding="async"
                                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                                <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold border bg-slate-950/90 ${getCategoryStyles(post.category)}`}>
                                    {post.category}
                                </span>
                            </div>

                            {/* Info Content */}
                            <div className="flex flex-col justify-between flex-grow p-6 space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {post.date}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3.5 h-3.5" />
                                            {post.readTime}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-bold text-white group-hover:text-violet-400 transition-colors duration-300 line-clamp-2">
                                        {post.title}
                                    </h3>
                                    <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3">
                                        {post.description}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-auto">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white/70">
                                            {post.author.charAt(0)}
                                        </div>
                                        <span className="text-xs font-medium text-white/80">{post.author}</span>
                                    </div>
                                    <span className="inline-flex items-center text-xs font-bold text-violet-400 group-hover:translate-x-1 transition-transform duration-300">
                                        Read <ChevronRight className="w-3 h-3 ml-1" />
                                    </span>
                                </div>
                            </div>
                        </Link>
                    </div>
                ))}
            </div>

            {/* Empty State Fallback */}
            {posts.length === 0 && (
                <div className="text-center py-12 border border-white/5 bg-[#0a0a0a]/30 rounded-2xl">
                    <p className="text-muted-foreground">No more articles found on this page.</p>
                    {currentPage > 1 && (
                        <Link href="/blog" prefetch={false} className="mt-4 inline-flex text-sm text-primary hover:underline">
                            Back to Page 1
                        </Link>
                    )}
                </div>
            )}

            {/* Cyber-Themed Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-6 pt-8 mt-12 border-t border-white/5">
                    {currentPage > 1 ? (
                        <Link
                            href={currentPage - 1 === 1 ? "/blog" : `/blog?page=${currentPage - 1}`}
                            prefetch={false}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 bg-white/5 text-sm font-semibold text-white hover:border-violet-500/50 hover:bg-violet-500/10 hover:shadow-[0_0_15px_rgba(139,92,246,0.2)] transition-all duration-300 group"
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            Previous
                        </Link>
                    ) : (
                        <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/5 bg-white/1 text-sm font-semibold text-white/20 cursor-not-allowed">
                            <ArrowLeft className="w-4 h-4" />
                            Previous
                        </span>
                    )}

                    <span className="text-sm font-semibold text-white/60 bg-[#0d0e14] border border-white/10 px-4 py-2.5 rounded-xl">
                        Page <span className="text-violet-400">{currentPage}</span> of <span className="text-white">{totalPages}</span>
                    </span>

                    {currentPage < totalPages ? (
                        <Link
                            href={`/blog?page=${currentPage + 1}`}
                            prefetch={false}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 bg-white/5 text-sm font-semibold text-white hover:border-violet-500/50 hover:bg-violet-500/10 hover:shadow-[0_0_15px_rgba(139,92,246,0.2)] transition-all duration-300 group"
                        >
                            Next
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    ) : (
                        <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/5 bg-white/1 text-sm font-semibold text-white/20 cursor-not-allowed">
                            Next
                            <ArrowRight className="w-4 h-4" />
                        </span>
                    )}
                </div>
            )}
        </>
    );
}
