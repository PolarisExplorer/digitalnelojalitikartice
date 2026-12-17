export type BarcodeFormat =
  | 'EAN-13'
  | 'EAN-8'
  | 'Code 128'
  | 'Code 39'
  | 'UPC-A'
  | 'UPC-E'
  | 'ITF'
  | 'QR Code'
  | 'Data Matrix'
  | 'PDF417'
  | 'Aztec';

export type StoreCategory =
  | 'Supermarketi'
  | 'Drogerije'
  | 'Apoteke'
  | 'Sport i oprema'
  | 'Moda i obuća'
  | 'Tehnika i dom'
  | 'Gorivo'
  | 'Knjižare i zabava'
  | 'Ostalo';

export interface StoreTemplate {
  id: string;
  name: string;
  category: StoreCategory;
  color: string;
  textColor?: string;
  defaultFormat: BarcodeFormat;
  /**
   * True if the official loyalty program uses rotating/dynamic QR codes
   * or requires an active app session (e.g. Lidl Plus).
   */
  isDynamic?: boolean;
  dynamicNote?: string;
  officialUrl?: string;
  /** Short 1-3 letter emblem or SVG key */
  logoKey: string;
}

export interface LoyaltyCard {
  id: string;
  storeId?: string;
  storeName: string;
  cardNumber: string;
  barcodeFormat: BarcodeFormat;
  ownerName?: string;
  note?: string;
  category: StoreCategory;
  color: string;
  customLogo?: string; // base64/dataURL
  frontImage?: string; // base64/dataURL
  backImage?: string; // base64/dataURL
  isFavorite: boolean;
  isDynamic?: boolean;
  officialUrl?: string;
  sortOrder: number;
  usageCount: number;
  lastUsedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export type ThemeMode = 'light' | 'dark' | 'auto';
export type ViewMode = 'grid' | 'list';
export type SortMode = 'manual' | 'name' | 'usage' | 'lastUsed';

export interface AppSettings {
  id: 'app-settings';
  theme: ThemeMode;
  viewMode: ViewMode;
  sortMode: SortMode;
  groupByCategory: boolean;
  lastBackupAt?: number;
}

export interface BackupPayload {
  app: 'moje-kartice';
  version: number;
  exportedAt: string;
  cards: LoyaltyCard[];
  settings?: Partial<AppSettings>;
}

export interface EncryptedBackupEnvelope {
  app: 'moje-kartice';
  encrypted: true;
  version: number;
  exportedAt: string;
  salt: string;
  iv: string;
  ciphertext: string;
}
