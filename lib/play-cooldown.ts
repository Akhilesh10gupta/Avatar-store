export const PLAY_COUNT_COOLDOWN_MS = 24 * 60 * 60 * 1000;

/**
 * Client-side per-browser cooldown helper to prevent duplicate Firestore writes
 * (e.g. repeated Play/Download clicks, tab reloads, or redundant auth sync reads).
 */
export function claimActionCooldown(key: string, cooldownMs: number = 60 * 60 * 1000): boolean {
    if (typeof window === 'undefined') return true;
    const storageKey = `avp_cd_${key}`;
    const now = Date.now();

    try {
        const raw = window.localStorage.getItem(storageKey);
        if (raw) {
            const last = Number(raw);
            if (Number.isFinite(last) && now - last < cooldownMs) {
                return false;
            }
        }
        window.localStorage.setItem(storageKey, String(now));
        return true;
    } catch {
        // Fallback to sessionStorage if localStorage is restricted
        try {
            if (window.sessionStorage.getItem(storageKey)) {
                return false;
            }
            window.sessionStorage.setItem(storageKey, String(now));
        } catch {
            // Ignore storage errors in private/restricted contexts
        }
        return true;
    }
}
