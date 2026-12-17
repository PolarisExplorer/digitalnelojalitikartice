import type { AppSettings, BackupPayload, EncryptedBackupEnvelope, LoyaltyCard } from '../types/card';

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function createBackupJson(
  cards: LoyaltyCard[],
  settings?: AppSettings,
  password?: string
): Promise<string> {
  const payload: BackupPayload = {
    app: 'moje-kartice',
    version: 1,
    exportedAt: new Date().toISOString(),
    cards,
    settings
  };

  const json = JSON.stringify(payload, null, 2);
  if (!password || !password.trim()) {
    return json;
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const encoded = new TextEncoder().encode(json);
  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );

  const envelope: EncryptedBackupEnvelope = {
    app: 'moje-kartice',
    encrypted: true,
    version: 1,
    exportedAt: payload.exportedAt,
    salt: toBase64(salt),
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(encryptedBuffer))
  };

  return JSON.stringify(envelope, null, 2);
}

export function isEncryptedBackup(rawJson: string): boolean {
  try {
    const parsed = JSON.parse(rawJson);
    return Boolean(parsed && parsed.app === 'moje-kartice' && parsed.encrypted === true);
  } catch {
    return false;
  }
}

export async function parseBackupJson(rawJson: string, password?: string): Promise<BackupPayload> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Izabrani fajl nije ispravan JSON dokument.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Nevažeći format rezervne kopije.');
  }

  const record = parsed as Record<string, unknown>;

  if (record.encrypted === true) {
    if (!password) {
      throw new Error('Ova rezervna kopija je zaštićena lozinkom. Unesite lozinku.');
    }
    const envelope = record as unknown as EncryptedBackupEnvelope;
    try {
      const salt = fromBase64(envelope.salt);
      const iv = fromBase64(envelope.iv);
      const ciphertext = fromBase64(envelope.ciphertext);
      const key = await deriveKey(password, salt);
      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv as BufferSource },
        key,
        ciphertext as BufferSource
      );
      const decryptedStr = new TextDecoder().decode(decrypted);
      return parseBackupJson(decryptedStr);
    } catch {
      throw new Error('Pogrešna lozinka ili oštećena šifrovana rezervna kopija.');
    }
  }

  if (record.app !== 'moje-kartice' || !Array.isArray(record.cards)) {
    throw new Error('Fajl ne pripada aplikaciji Moje kartice.');
  }

  return record as unknown as BackupPayload;
}

export function downloadJsonFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const BACKUP_REMINDER_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Returns true if the user has cards and either hasn't exported a backup yet,
 * modified cards after the last backup, or the last backup is older than 30 days.
 */
export function needsBackupReminder(
  cards: LoyaltyCard[],
  lastBackupAt?: number,
  now: number = Date.now()
): boolean {
  if (cards.length === 0) return false;
  if (!lastBackupAt) return true;
  if (now - lastBackupAt > BACKUP_REMINDER_MS) return true;
  return cards.some((c) => c.updatedAt > lastBackupAt);
}
