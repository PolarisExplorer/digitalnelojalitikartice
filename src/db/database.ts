import Dexie, { type EntityTable } from 'dexie';
import type { AppSettings, LoyaltyCard } from '../types/card';

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'app-settings',
  theme: 'auto',
  viewMode: 'grid',
  sortMode: 'manual',
  groupByCategory: false
};

class MojeKarticeDatabase extends Dexie {
  cards!: EntityTable<LoyaltyCard, 'id'>;
  settings!: EntityTable<AppSettings, 'id'>;

  constructor() {
    super('MojeKarticeDB');
    this.version(1).stores({
      cards: 'id, storeName, category, isFavorite, sortOrder, usageCount, lastUsedAt, createdAt',
      settings: 'id'
    });
  }
}

export const db = new MojeKarticeDatabase();

export async function getSettings(): Promise<AppSettings> {
  const existing = await db.settings.get('app-settings');
  if (existing) {
    return { ...DEFAULT_SETTINGS, ...existing };
  }
  await db.settings.put(DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}

export async function updateSettings(patch: Partial<Omit<AppSettings, 'id'>>): Promise<AppSettings> {
  const current = await getSettings();
  const next: AppSettings = { ...current, ...patch, id: 'app-settings' };
  await db.settings.put(next);
  return next;
}

export async function addCard(
  input: Omit<LoyaltyCard, 'id' | 'sortOrder' | 'usageCount' | 'createdAt' | 'updatedAt'>
): Promise<LoyaltyCard> {
  const now = Date.now();
  const count = await db.cards.count();
  const card: LoyaltyCard = {
    ...input,
    id: crypto.randomUUID ? crypto.randomUUID() : `card-${now}-${Math.random().toString(36).slice(2, 9)}`,
    sortOrder: count,
    usageCount: 0,
    createdAt: now,
    updatedAt: now
  };
  await db.cards.add(card);
  return card;
}

export async function updateCard(id: string, patch: Partial<LoyaltyCard>): Promise<void> {
  await db.cards.update(id, {
    ...patch,
    updatedAt: Date.now()
  });
}

export async function deleteCard(id: string): Promise<void> {
  await db.cards.delete(id);
}

export async function recordCardUsage(id: string): Promise<void> {
  const card = await db.cards.get(id);
  if (!card) return;
  await db.cards.update(id, {
    usageCount: (card.usageCount || 0) + 1,
    lastUsedAt: Date.now()
  });
}

export async function reorderCards(orderedIds: string[]): Promise<void> {
  await db.transaction('rw', db.cards, async () => {
    for (let i = 0; i < orderedIds.length; i++) {
      await db.cards.update(orderedIds[i], { sortOrder: i });
    }
  });
}

export async function resetAllData(): Promise<void> {
  await db.transaction('rw', db.cards, db.settings, async () => {
    await db.cards.clear();
    await db.settings.put(DEFAULT_SETTINGS);
  });
}
