import { getGamesAdmin, toCatalogCardGames } from "@/lib/firestore-admin";
import NewArrivalsClient from "@/components/NewArrivalsClient";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: 'New Arrivals',
    description: 'Discover the newest games recently published on Avatar Play.',
};

// ISR Cache: Cache new arrivals page for 1 hour (3600s) to keep Vercel within free limits
export const revalidate = 28800;

export default async function NewArrivalsPage() {
    const games = await getGamesAdmin();
    // Exclude standalone 3D action games (accessible via /3d-action) and strip heavy detail fields
    const catalogGames = toCatalogCardGames(games);
    return <NewArrivalsClient initialGames={catalogGames} />;
}
