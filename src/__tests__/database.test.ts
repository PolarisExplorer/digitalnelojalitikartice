import { beforeEach, describe, expect, it } from 'vitest';
import {
  addCard,
  db,
  deleteCard,
  getSettings,
  recordCardUsage,
  reorderCards,
  resetAllData,
  updateCard
} from '../db/database';

describe('IndexedDB persistence via Dexie', () => {
  beforeEach(async () => {
    await resetAllData();
  });

  it('starts empty and persists added cards with exact leading zeros', async () => {
    expect(await db.cards.count()).toBe(0);

    const created = await addCard({
      storeName: 'Super Kartica',
      cardNumber: '0012345678905',
      barcodeFormat: 'EAN-13',
      category: 'Supermarketi',
      color: '#e31837',
      isFavorite: false
    });

    const all = await db.cards.toArray();
    expect(all).toHaveLength(1);
    expect(all[0].cardNumber).toBe('0012345678905');

    await updateCard(created.id, { isFavorite: true });
    await recordCardUsage(created.id);

    const updated = await db.cards.get(created.id);
    expect(updated?.isFavorite).toBe(true);
    expect(updated?.usageCount).toBe(1);
    expect(updated?.lastUsedAt).toBeTypeOf('number');

    await deleteCard(created.id);
    expect(await db.cards.count()).toBe(0);
  });

  it('reorders cards and initializes default settings', async () => {
    const c1 = await addCard({
      storeName: 'Prva',
      cardNumber: '11111111',
      barcodeFormat: 'Code 128',
      category: 'Ostalo',
      color: '#1d4ed8',
      isFavorite: false
    });
    const c2 = await addCard({
      storeName: 'Druga',
      cardNumber: '22222222',
      barcodeFormat: 'Code 128',
      category: 'Ostalo',
      color: '#059669',
      isFavorite: false
    });

    await reorderCards([c2.id, c1.id]);
    expect((await db.cards.get(c2.id))?.sortOrder).toBe(0);
    expect((await db.cards.get(c1.id))?.sortOrder).toBe(1);

    const settings = await getSettings();
    expect(settings.theme).toBe('auto');
  });
});
