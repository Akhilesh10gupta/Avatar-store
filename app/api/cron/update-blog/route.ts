import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { createBlogPostAdmin, seedInitialBlogPosts, getBlogPostsAdmin } from "@/lib/firestore-blog";

// Enforce dynamic rendering and disable caching for this cron endpoint
export const dynamic = "force-dynamic";
export const maxDuration = 60; // Allow up to 60 seconds for Gemini generation on Vercel Hobby tier

export async function GET(request: NextRequest) {
    try {
        console.log("=== AI Blog Generator Cron Triggered ===");
        const authHeader = request.headers.get("authorization");
        const cronSecret = process.env.CRON_SECRET;
        const isDev = process.env.NODE_ENV === "development";
        const hasBypassParam = request.nextUrl.searchParams.get("bypass") === "true";

        console.log(`Environment: ${process.env.NODE_ENV}`);
        console.log(`Bypass parameter present: ${hasBypassParam}`);
        console.log(`Cron Secret configured in env: ${!!cronSecret}`);
        console.log(`Authorization Header present: ${!!authHeader}`);

        // Only enforce auth if not in development and no bypass parameter is present
        if (!isDev && !hasBypassParam) {
            if (!cronSecret) {
                console.error("Authentication Error: CRON_SECRET is not set in Vercel environment variables.");
                return new NextResponse("Unauthorized: Missing CRON_SECRET", { status: 401 });
            }
            if (authHeader !== `Bearer ${cronSecret}`) {
                console.error("Authentication Error: Authorization header does not match CRON_SECRET.");
                console.log(`Expected: Bearer ${cronSecret.substring(0, 5)}...`);
                console.log(`Received: ${authHeader ? authHeader.substring(0, 15) : 'null'}...`);
                return new NextResponse("Unauthorized: Token Mismatch", { status: 401 });
            }
            console.log("Authentication successful via Vercel Cron Secret.");
        } else {
            console.log("Bypassing authentication (Development mode or bypass parameter used).");
        }

        // 2. Ensure Database is Seeded First (Self-Healing)
        await seedInitialBlogPosts();

        // 3. Verify API Keys are Present
        const geminiApiKey = process.env.GEMINI_API_KEY;
        if (!geminiApiKey) {
            return NextResponse.json(
                { success: false, error: "GEMINI_API_KEY environment variable is not configured." },
                { status: 500 }
            );
        }

        // Get ALL existing posts (including redirected ones) to strictly prevent topic/slug repetition
        const allExistingPosts = await getBlogPostsAdmin(true);
        const customTopic = request.nextUrl.searchParams.get("topic");
        const forceRun = request.nextUrl.searchParams.get("force") === "true";

        // 3-day cooldown guard (70h) so month boundaries or accidental hits don't over-publish
        if (!customTopic && !forceRun && allExistingPosts.length > 0) {
            const newestCreatedAt = allExistingPosts[0]?.createdAt ? new Date(allExistingPosts[0].createdAt).getTime() : 0;
            const hoursSinceLast = (Date.now() - newestCreatedAt) / (1000 * 60 * 60);
            if (newestCreatedAt > 0 && hoursSinceLast < 70) {
                return NextResponse.json({
                    success: true,
                    skipped: true,
                    reason: `Cooldown active: last post was ${hoursSinceLast.toFixed(1)}h ago (minimum 70h between automated posts).`
                });
            }
        }

        const existingTitlesList = allExistingPosts
            .slice(0, 120)
            .map(p => `- ${p.title}`)
            .join("\n");

        const existingSlugs = new Set(allExistingPosts.map(p => p.slug));

        const trendingAngles = [
            "Indian esports boom (BGMI, Valorant Mobile, Free Fire Max tournaments, and Tier-2 city pro players)",
            "Zero-install WebGPU and WebAssembly 3D browser games running natively in Chrome and mobile",
            "Best budget gaming hardware, phones, and controllers in India under ₹15,000–₹30,000 in 2026",
            "How indie Indian game developers are blending desi memes, local culture, and arcade mechanics",
            "Cross-platform multiplayer & netcode: how low-latency browser and mobile lobbies work",
            "Safe Android APK & browser gaming security: avoiding malware, fake mods, and phishing",
            "Upcoming 2026–2027 AAA & AA releases NOT yet covered on this blog (e.g. Mafia: The Old Country, Death Stranding 2, Ghost of Yotei, Fable, Doom: The Dark Ages, Borderlands 4, Hollow Knight: Silksong)"
        ];
        const angleIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % trendingAngles.length;
        const suggestedFocus = trendingAngles[angleIndex];

        const topicInstruction = customTopic
            ? `1. You MUST write the article specifically about this topic: "${customTopic}". Focus all headings, paragraphs, and lists on this theme.`
            : `1. Pick ONE fresh, currently trending gaming topic aligned with this rotation theme: "${suggestedFocus}". Make sure it is genuinely interesting to Indian & global gamers today.
2. STRICTLY FORBIDDEN REPEATS: You MUST NOT write about Nintendo Switch 2, GTA 6 / Grand Theft Auto VI, PlayStation 5 Pro, Unreal Engine 5, Elden Ring Shadow of the Erdtree, Helldivers 2, or generic "Cloud Gaming / AI Revolution" overviews — we already covered those thoroughly.
3. The topic and angle MUST NOT duplicate or closely resemble ANY of our existing articles below:\n${existingTitlesList}`;

        // 4. Brainstorm and Generate Article via Google Gemini REST API
        console.log("Generating gaming article using Gemini...");
        const prompt = `You are a professional, senior gaming journalist and technology expert writing for a premium, modern game distribution platform named "Avatar Play".
Your task is to write a highly engaging, deeply researched, and SEO-optimized news article, game review, or technology insight.

Instructions:
${topicInstruction}
3. Write a comprehensive, high-value, and extremely detailed article containing around 800 to 1200 words of actual reading content. Avoid generic sentences, high-level summaries, or filler text. Dive deep into technical specifications, gameplay mechanics, release timelines, pros and cons, player feedback, and industry impact.
4. Structure the article in a logical flow with:
   - A detailed introduction.
   - At least 3 to 4 descriptive subheadings (heading).
   - 5 to 8 rich, long paragraphs (paragraph) containing deep analysis.
   - At least 2 detailed bulleted lists (list) with 3-5 items each, explaining key aspects (e.g. key features, hardware requirements, pros and cons).
   - At least 1 insightful quote (quote) from an industry expert or gaming developer.
5. AdSense Compliance: The article must be highly informative, objective, and authoritative. Write from an editorial, news, and review perspective. You MUST NEVER offer, mention, or suggest unauthorized or pirated download links of commercial/copyrighted games in the article.

You MUST respond with a single, valid JSON object in the following format. Do not wrap the JSON in markdown code ticks (like \`\`\`json). The output must be pure, parsable JSON matching this schema:
{
  "title": "A highly engaging, clickable, SEO-friendly title",
  "description": "A compelling 1-2 sentence summary of the article for SEO metadata.",
  "category": "Must be exactly one of: 'Technology', 'Culture', 'Design', 'Industry', 'Security'",
  "slug": "url-friendly-lowercase-slug-derived-from-title-using-hyphens",
  "readTime": "e.g., '7 min read'",
  "keywords": "3-4 comma-separated English keywords representing the visual theme of the article, used for image search",
  "content": [
    {
      "type": "heading",
      "text": "Subheading text"
    },
    {
      "type": "paragraph",
      "text": "Detailed paragraph text with high-quality analysis."
    },
    {
      "type": "quote",
      "text": "An insightful quote summarizing an industry viewpoint."
    },
    {
      "type": "list",
      "items": [
        "Item Title: Detailed description of the item.",
        "Another Item: Detailed description."
      ]
    }
  ]
}`;

        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`;
        const geminiResponse = await fetch(geminiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: "object",
                        properties: {
                            title: { type: "string" },
                            description: { type: "string" },
                            category: { type: "string", enum: ["Technology", "Culture", "Design", "Industry", "Security"] },
                            slug: { type: "string" },
                            readTime: { type: "string" },
                            keywords: { type: "string" },
                            content: {
                                type: "array",
                                items: {
                                    type: "object",
                                    properties: {
                                        type: { type: "string", enum: ["heading", "paragraph", "list", "quote"] },
                                        text: { type: "string" },
                                        items: {
                                            type: "array",
                                            items: { type: "string" }
                                        }
                                    },
                                    required: ["type"]
                                }
                            }
                        },
                        required: ["title", "description", "category", "slug", "readTime", "keywords", "content"]
                    },
                    temperature: 0.7
                }
            })
        });

        if (!geminiResponse.ok) {
            const errorText = await geminiResponse.text();
            throw new Error(`Gemini API error: ${geminiResponse.status} - ${errorText}`);
        }

        const geminiData = await geminiResponse.json();
        const responseText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!responseText) {
            throw new Error("Empty response from Gemini API.");
        }

        // Parse Gemini's JSON response
        const article = JSON.parse(responseText.trim());

        // Validate structure
        if (!article.title || !article.slug || !article.content || !Array.isArray(article.content)) {
            throw new Error("Invalid article structure returned by Gemini.");
        }

        // 5. Fetch Cover Image from Unsplash REST API (Fail-safe, multi-keyword backup)
        let coverImage = "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop"; // High-quality gaming fallback
        const unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY;
        
        // Parse keywords: split by comma, clean whitespace, remove empty entries
        const rawKeywords = article.keywords || "gaming";
        const keywordArray = rawKeywords
            .split(",")
            .map((k: string) => k.trim())
            .filter((k: string) => k.length > 0);

        // Fallbacks: first keyword -> second keyword -> general gaming terms -> static fallback
        const searchQueries = [...keywordArray, "gaming", "cyberpunk", "videogames"];

        if (unsplashAccessKey) {
            for (const query of searchQueries) {
                try {
                    console.log(`Searching Unsplash for query: "${query}"`);
                    const unsplashUrl = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=5&orientation=landscape`;
                    const unsplashResponse = await fetch(unsplashUrl, {
                        headers: {
                            Authorization: `Client-ID ${unsplashAccessKey}`
                        }
                    });

                    if (unsplashResponse.ok) {
                        const unsplashData = await unsplashResponse.json();
                        if (unsplashData.results && unsplashData.results.length > 0) {
                            // Pick a random image from the top 5 results to add even more variety!
                            const randomIndex = Math.floor(Math.random() * Math.min(unsplashData.results.length, 5));
                            coverImage = unsplashData.results[randomIndex].urls.regular;
                            console.log(`Found matching Unsplash image for "${query}":`, coverImage);
                            break; // Successfully found an image, break out of the fallback loop!
                        } else {
                            console.log(`No images found for "${query}" on Unsplash.`);
                        }
                    } else {
                        console.log(`Unsplash API error for "${query}": ${unsplashResponse.status}`);
                    }
                } catch (unsplashError) {
                    console.error(`Error querying Unsplash for "${query}":`, unsplashError);
                }
            }
        } else {
            console.log("UNSPLASH_ACCESS_KEY is not configured. Using default fallback gaming image.");
        }

        // 6. Save the Generated Article to Firestore
        const postDate = new Date();
        const formattedDate = postDate.toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric"
        });

        // Ensure slug uniqueness so it never collides with an existing or redirected post
        let uniqueSlug = String(article.slug)
            .toLowerCase()
            .replace(/[^a-z0-9-]+/g, "-")
            .replace(/^-+|-+$/g, "");
        if (existingSlugs.has(uniqueSlug)) {
            uniqueSlug = `${uniqueSlug}-${Date.now().toString(36).slice(-4)}`;
        }

        const newBlogPost = {
            title: article.title,
            slug: uniqueSlug,
            description: article.description,
            category: article.category || "Technology",
            date: formattedDate,
            author: "Avatar Play Editorial Team",
            readTime: article.readTime || "5 min read",
            coverImage: coverImage,
            content: article.content
        };

        const saveResult = await createBlogPostAdmin(newBlogPost);

        if (!saveResult.success) {
            throw new Error("Failed to save blog post to Firestore.");
        }

        revalidateTag("blogs", "max");
        revalidateTag("blog-index", "max");
        revalidatePath("/blog");
        revalidatePath(`/blog/${uniqueSlug}`);
        revalidatePath("/sitemap.xml");

        console.log(`Successfully generated and saved automated blog post: "${article.title}"`);

        return NextResponse.json({
            success: true,
            message: "Successfully generated new automated blog post.",
            post: {
                id: saveResult.id,
                title: newBlogPost.title,
                slug: newBlogPost.slug,
                category: newBlogPost.category,
                date: newBlogPost.date
            }
        });

    } catch (error: any) {
        console.error("Error in automated blog updater:", error);
        return NextResponse.json(
            { success: false, error: error.message || "An unexpected error occurred." },
            { status: 500 }
        );
    }
}
