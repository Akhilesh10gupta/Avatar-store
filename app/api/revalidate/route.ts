import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { clearGamesCache } from "@/lib/firestore-admin";
import { clearBlogCache } from "@/lib/firestore-blog";

export async function GET(request: NextRequest) {
    try {
        clearGamesCache();
        clearBlogCache();
        revalidateTag("games", "max");
        revalidateTag("blogs", "max");
        revalidateTag("blog-index", "max");
        const searchParams = request.nextUrl.searchParams;
        const targetPath = searchParams.get("path");
        const gameId = searchParams.get("id");

        revalidatePath("/");
        revalidatePath("/browse");
        revalidatePath("/top-rated");
        revalidatePath("/new-arrivals");
        revalidatePath("/3d-action");

        if (targetPath) {
            revalidatePath(targetPath);
        }
        if (gameId) {
            revalidatePath(`/game/${gameId}`);
            revalidatePath(`/play/${gameId}`);
        }

        return NextResponse.json({ 
            revalidated: true, 
            now: Date.now(),
            targetPath: targetPath || null,
            gameId: gameId || null
        });
    } catch (err: any) {
        return NextResponse.json({ revalidated: false, error: err.message }, { status: 500 });
    }
}
