// What the pack looked like last time, so each card knows whether it just changed and what was new.
// Same rules as the old page: when the set or order of strings changes every card is drawn fresh
// (and slides in); otherwise only cards whose string changed flash "Updated" and mark the new words.
import { isBest, type PackItem } from './strings';

export interface CardState {
  q: string;
  /** The string before the latest change; null when the card was just drawn. */
  prev: string | null;
  /** Bumped on every change, so the card can replay its animation. */
  ver: number;
}

export interface PackView {
  pack: PackItem[];
  ids: string;
  /** Bumped whenever cards are redrawn from scratch. */
  layout: number;
  cards: Record<string, CardState>;
  /** How many strings changed in the latest update. */
  changed: number;
  /** Counts updates that changed at least one string. */
  seq: number;
}

export const EMPTY_VIEW: PackView = { pack: [], ids: '', layout: 0, cards: {}, changed: 0, seq: 0 };

export function nextView(v: PackView, pack: PackItem[]): PackView {
  if (!pack.length) return { ...EMPTY_VIEW, pack, layout: v.layout, seq: v.seq };
  const best = pack.filter(isBest), more = pack.filter((s) => !isBest(s));
  const ids = best.map((s) => s.id).join() + '|' + more.map((s) => s.id).join();
  if (ids !== v.ids) {
    const cards: Record<string, CardState> = {};
    pack.forEach((s) => { cards[s.id] = { q: s.q, prev: null, ver: 0 }; });
    return { pack, ids, layout: v.layout + 1, cards, changed: pack.length, seq: v.seq + 1 };
  }
  let changed = 0;
  const cards: Record<string, CardState> = {};
  pack.forEach((s) => {
    const old = v.cards[s.id];
    if (old && old.q === s.q) cards[s.id] = old;
    else {
      cards[s.id] = { q: s.q, prev: old ? old.q : null, ver: (old ? old.ver : 0) + 1 };
      changed++;
    }
  });
  return { pack, ids, layout: v.layout, cards, changed, seq: changed ? v.seq + 1 : v.seq };
}
