'use client';

import type { Game } from '@/lib/firestore';
import CatalogCollectionView from '@/components/CatalogCollectionView';

interface NewArrivalsClientProps {
    initialGames: Game[];
}

export default function NewArrivalsClient({ initialGames }: NewArrivalsClientProps) {
    return <CatalogCollectionView initialGames={initialGames} mode="new-arrivals" />;
}
