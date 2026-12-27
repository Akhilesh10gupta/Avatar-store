import type { Game } from '@/lib/firestore';

export type HomepageFilterTab =
  | 'All'
  | 'Racing & Bikes'
  | 'Indian Viral'
  | 'Action & Horror'
  | 'Arcade & Fun';

const RACING_REGEX =
  /racing|drift|drive|driving|road|bike|auto|scooter|kart|rally|formula|gp|highway/i;

const INDIAN_VIRAL_REGEX =
  /indian|desi|safar|lafda|bengaluru|benglooru|awadh|modi|gali|machar|auto|cid|thaxnay|hanuman|ramayana|sheru|chudail|vichhu|big b|thala|dholakpur|patel|dadi|daddi|tatya|buna|halku|langra|grout|fightkaro|latent|hindi|bharat|chuड़ैल/i;

const ACTION_HORROR_REGEX =
  /horror|survival|shoot|shooting|fight|fighting|action|crime|stealth|chase|swing/i;

const HORROR_REGEX =
  /horror|survival|ghost|chudail|aatma|bhoot|dead|scary|zombie|nightmare|terror|shadow tide/i;

export function isRacingGame(game: Pick<Game, 'title' | 'genre'>): boolean {
  return RACING_REGEX.test(`${game.genre || ''} ${game.title || ''}`);
}

export function isIndianViralGame(game: Pick<Game, 'title' | 'genre' | 'showInIndianGames'>): boolean {
  return Boolean(game.showInIndianGames) || INDIAN_VIRAL_REGEX.test(`${game.title || ''} ${game.genre || ''}`);
}

export function isHorrorGame(game: Pick<Game, 'title' | 'genre'>): boolean {
  return HORROR_REGEX.test(`${game.genre || ''} ${game.title || ''}`);
}

export function isMobileBrowserGame(game: Pick<Game, 'id' | 'platform' | 'hiddenFromHome'>): boolean {
  return (
    game.platform === 'Web' &&
    (!game.hiddenFromHome || game.id === 'game-gacha-3d-claw-machine')
  );
}

export function matchesHomepageFilter(
  game: Pick<Game, 'title' | 'genre'>,
  tab: HomepageFilterTab
): boolean {
  if (tab === 'All') return true;
  if (tab === 'Racing & Bikes') return isRacingGame(game);
  if (tab === 'Indian Viral') return isIndianViralGame(game);
  if (tab === 'Action & Horror') {
    return ACTION_HORROR_REGEX.test(`${game.genre || ''} ${game.title || ''}`);
  }
  return (
    !isRacingGame(game) &&
    !ACTION_HORROR_REGEX.test(`${game.genre || ''} ${game.title || ''}`)
  );
}
