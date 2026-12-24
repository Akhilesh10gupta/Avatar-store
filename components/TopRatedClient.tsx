'use client';

import type { Game } from '@/lib/firestore';
import CatalogCollectionView from '@/components/CatalogCollectionView';

interface TopRatedClientProps {
    initialGames: Game[];
}

export default function TopRatedClient({ initialGames }: TopRatedClientProps) {
    return <CatalogCollectionView initialGames={initialGames} mode="top-rated" />;
}
