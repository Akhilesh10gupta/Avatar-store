import { getTopRatedGamesAdmin, toCatalogCardGames } from "@/lib/firestore-admin";
import TopRatedClient from "@/components/TopRatedClient";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: 'Top Rated Free Browser & Indian Meme Games | AvatarPlay',
    description:
        'Explore the most-played and highest-rated free online browser games, 3D racers, and viral Indian meme hits on AvatarPlay.',
    alternates: {
        canonical: 'https://avatarplay.in/top-rated',
    },
};

// ISR Cache: Cache top-rated page for 1 hour (3600s) to keep Vercel within free limits
export const revalidate = 28800;

export default async function TopRatedPage() {
    const ratedGames = await getTopRatedGamesAdmin();
    // Exclude standalone 3D action games (accessible via /3d-action) and strip heavy detail fields
    const filteredGames = toCatalogCardGames(ratedGames);
    // Sort logic from original: (Downloads -> Rating)
    const sortedGames = [...filteredGames].sort((a, b) => {
        const downloadsA = a.downloadCount || 0;
        const downloadsB = b.downloadCount || 0;
        if (downloadsA !== downloadsB) {
            return downloadsB - downloadsA;
        }
        return (b.rating || 0) - (a.rating || 0);
    });

    return <TopRatedClient initialGames={sortedGames} />;
}
