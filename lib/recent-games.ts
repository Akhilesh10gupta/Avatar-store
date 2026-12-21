export interface RecentGameEntry {
  id: string;
  title: string;
  image: string;
  genre?: string;
  href: string;
  is3D?: boolean;
  playedAt: number;
}

const STORAGE_KEY = 'avatarplay_recent_games_v1';
const EVENT_NAME = 'avatarplay:recent-updated';
const MAX_RECENT_GAMES = 8;

export function readRecentGames(): RecentGameEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RecentGameEntry =>
        Boolean(item && typeof item.id === 'string' && typeof item.title === 'string' && typeof item.href === 'string')
    );
  } catch {
    return [];
  }
}

export function recordRecentGame(entry: Omit<RecentGameEntry, 'playedAt'>): void {
  if (typeof window === 'undefined' || !entry.id || !entry.title) return;
  try {
    const existing = readRecentGames().filter((item) => item.id !== entry.id);
    const updated: RecentGameEntry[] = [
      { ...entry, playedAt: Date.now() },
      ...existing,
    ].slice(0, MAX_RECENT_GAMES);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // Ignore storage quota or private-mode restriction errors
  }
}

export function clearRecentGames(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // Ignore storage restriction errors
  }
}

export const RECENT_GAMES_EVENT = EVENT_NAME;
