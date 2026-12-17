import { describe, expect, it } from 'vitest';
import {
  createBackupJson,
  isEncryptedBackup,
  needsBackupReminder,
  parseBackupJson
} from '../utils/backup';
import type { LoyaltyCard } from '../types/card';

const sampleCard: LoyaltyCard = {
  id: 'card-1',
  storeId: 'lilly',
  storeName: 'Lilly Drogerie',
  cardNumber: '000123456789',
  barcodeFormat: 'Code 128',
  ownerName: 'Ana',
  category: 'Drogerije',
  color: '#e6007e',
  isFavorite: true,
  sortOrder: 0,
  usageCount: 3,
  createdAt: 1700000000000,
  updatedAt: 1700000000000
};

describe('Backup export and import', () => {
  it('exports and parses plain JSON backup preserving leading zeros', async () => {
    const json = await createBackupJson([sampleCard]);
    expect(isEncryptedBackup(json)).toBe(false);

    const parsed = await parseBackupJson(json);
    expect(parsed.cards).toHaveLength(1);
    expect(parsed.cards[0].cardNumber).toBe('000123456789');
  });

  it('encrypts and decrypts backup with password', async () => {
    const json = await createBackupJson([sampleCard], undefined, 'tajna123');
    expect(isEncryptedBackup(json)).toBe(true);

    await expect(parseBackupJson(json, 'pogresna')).rejects.toThrow();

    const parsed = await parseBackupJson(json, 'tajna123');
    expect(parsed.cards).toHaveLength(1);
    expect(parsed.cards[0].storeName).toBe('Lilly Drogerie');
  });

  it('evaluates backup reminder correctly', () => {
    const now = 1700500000000;
    expect(needsBackupReminder([], undefined, now)).toBe(false);
    expect(needsBackupReminder([sampleCard], undefined, now)).toBe(true);
    expect(needsBackupReminder([sampleCard], now - 1000, now)).toBe(false);
    expect(needsBackupReminder([sampleCard], sampleCard.updatedAt - 1000, now)).toBe(true);
    expect(needsBackupReminder([sampleCard], now - 31 * 24 * 60 * 60 * 1000, now)).toBe(true);
  });
});
