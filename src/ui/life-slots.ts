import type { Session } from '../sim/engine';
import { BACKUP_KEY, SAVE_KEY, backup, decode, persist } from '../sim/save';

export type LifeSlot = 'life' | 'chapter';
type Store = Pick<Storage, 'getItem' | 'setItem'>;
const ACTIVE_SLOT = 'akb-otaku-life.active-slot.v1';
const CHAPTER_PREFIX = 'otaku-chapter.';

// Map the existing save/backup pair (including recovery copies) into a separate
// namespace for chapters. Both slots retain the same versioned save format.
function storageFor(slot: LifeSlot, store: Store): Store {
  if (slot === 'life') return store;
  return {
    getItem: key => store.getItem(CHAPTER_PREFIX + key),
    setItem: (key, value) => store.setItem(CHAPTER_PREFIX + key, value),
  };
}

export function activeLifeSlot(store: Store = localStorage): LifeSlot {
  return store.getItem(ACTIVE_SLOT) === 'chapter' ? 'chapter' : 'life';
}
export function savedLife(slot: LifeSlot, previous = false, store: Store = localStorage): string | null {
  return storageFor(slot, store).getItem(previous ? BACKUP_KEY : SAVE_KEY);
}
export function saveLife(game: Session, slot: LifeSlot, store: Store = localStorage): void {
  persist(game, storageFor(slot, store));
}
export function replaceLife(game: Session, slot: LifeSlot, store: Store = localStorage): void {
  const target = storageFor(slot, store);
  backup(target);
  persist(game, target);
  store.setItem(ACTIVE_SLOT, slot);
}
export function resumeLife(slot: LifeSlot, store: Store = localStorage): Session {
  const raw = savedLife(slot, false, store);
  if (!raw) throw new Error('未有這份人生存檔。');
  const game = decode(raw);
  store.setItem(ACTIVE_SLOT, slot);
  return game;
}
