'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { syncUserAction } from '@/app/actions/userActions';
import { claimActionCooldown } from '@/lib/play-cooldown';

interface AuthContextType {
    user: User | null;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let unsubscribe: (() => void) | undefined;
        let cancelled = false;

        // Defer Firebase Auth SDK loading until after initial paint to keep FCP/TBT fast
        const initAuth = async () => {
            try {
                const [{ onAuthStateChanged }, { auth }] = await Promise.all([
                    import('firebase/auth'),
                    import('@/lib/firebase'),
                ]);
                if (cancelled) return;

                unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
                    setUser(currentUser);
                    if (currentUser) {
                        if (claimActionCooldown(`user_synced_${currentUser.uid}`, 24 * 60 * 60 * 1000)) {
                            await syncUserAction({
                                uid: currentUser.uid,
                                email: currentUser.email,
                                displayName: currentUser.displayName,
                                photoURL: currentUser.photoURL,
                            });
                        }
                    }
                    setLoading(false);
                });
            } catch {
                if (!cancelled) setLoading(false);
            }
        };

        const win = window as any;
        if (typeof win.requestIdleCallback === 'function') {
            const idleId = win.requestIdleCallback(() => initAuth(), { timeout: 1200 });
            return () => {
                cancelled = true;
                win.cancelIdleCallback?.(idleId);
                unsubscribe?.();
            };
        }

        const timer = setTimeout(initAuth, 150);
        return () => {
            cancelled = true;
            clearTimeout(timer);
            unsubscribe?.();
        };
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
