import { getGamesAdmin, stripCatalogCardGame } from "@/lib/firestore-admin";
import NewArrivalsClient from "@/components/NewArrivalsClient";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: 'New Free Online Browser & 3D Games (Latest Drops 2026) | AvatarPlay',
    description:
        'Play the newest 20 free browser games, 3D racing drops, and viral Indian indie hits added on AvatarPlay — instant WebGL play with zero downloads.',
    alternates: {
        canonical: 'https://avatarplay.in/new-arrivals',
    },
};

// ISR Cache: Cache new arrivals page for 8 hours (28800s; auto-revalidated on game edits)
export const revalidate = 28800;

export default async function NewArrivalsPage() {
    const games = await getGamesAdmin();
    // Show the 20 newest releases across ALL games (Homepage + 3D Action) so New Arrivals stays distinct from /browse
    const latestDrops = games.slice(0, 20).map(stripCatalogCardGame);
    return <NewArrivalsClient initialGames={latestDrops} />;
}
