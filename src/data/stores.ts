import type { StoreCategory, StoreTemplate } from '../types/card';

export const STORE_CATEGORIES: StoreCategory[] = [
  'Supermarketi',
  'Drogerije',
  'Apoteke',
  'Sport i oprema',
  'Moda i obuća',
  'Tehnika i dom',
  'Gorivo',
  'Knjižare i zabava',
  'Ostalo'
];

export const CARD_COLORS: { name: string; hex: string }[] = [
  { name: 'Plava', hex: '#1d4ed8' },
  { name: 'Crvena', hex: '#dc2626' },
  { name: 'Zelena', hex: '#059669' },
  { name: 'Tamno teget', hex: '#0f172a' },
  { name: 'Ljubičasta', hex: '#7c3aed' },
  { name: 'Roze', hex: '#db2777' },
  { name: 'Narandžasta', hex: '#ea580c' },
  { name: 'Zlatna', hex: '#d97706' },
  { name: 'Tirkizna', hex: '#0891b2' },
  { name: 'Grafit', hex: '#374151' }
];

export const STORE_CATALOG: StoreTemplate[] = [
  // Supermarketi
  {
    id: 'super-kartica',
    name: 'Super Kartica',
    category: 'Supermarketi',
    color: '#e31837',
    defaultFormat: 'EAN-13',
    logoKey: 'superkartica',
    officialUrl: 'https://www.superkartica.rs'
  },
  {
    id: 'maxi',
    name: 'Moj Maxi',
    category: 'Supermarketi',
    color: '#e30613',
    defaultFormat: 'QR Code',
    isDynamic: true,
    dynamicNote:
      'Moj Maxi aplikacija koristi dinamički QR kod vezan za vašu aktivnu sesiju. Možete sačuvati prečicu ka zvaničnoj aplikaciji ili uneti broj fizičke/Super Kartice ukoliko je koristite.',
    officialUrl: 'https://www.maxi.rs/moj-maxi',
    logoKey: 'maxi'
  },
  {
    id: 'idea',
    name: 'IDEA',
    category: 'Supermarketi',
    color: '#e31837',
    defaultFormat: 'EAN-13',
    logoKey: 'idea',
    officialUrl: 'https://www.idea.rs'
  },
  {
    id: 'roda',
    name: 'Roda',
    category: 'Supermarketi',
    color: '#d91f26',
    defaultFormat: 'EAN-13',
    logoKey: 'roda',
    officialUrl: 'https://www.roda.rs'
  },
  {
    id: 'lidl-plus',
    name: 'Lidl Plus',
    category: 'Supermarketi',
    color: '#0050aa',
    defaultFormat: 'QR Code',
    isDynamic: true,
    dynamicNote:
      'Lidl Plus koristi dinamički QR kod koji se periodično osvežava i ne može se sačuvati kao statička kartica. Sačuvajte ovu stavku kao brzu prečicu ka zvaničnoj Lidl Plus aplikaciji.',
    officialUrl: 'https://www.lidl.rs/lidl-plus',
    logoKey: 'lidl'
  },
  {
    id: 'univerexport',
    name: 'Univerexport',
    category: 'Supermarketi',
    color: '#007a3d',
    defaultFormat: 'EAN-13',
    logoKey: 'univerexport',
    officialUrl: 'https://univerexport.rs'
  },
  {
    id: 'dis',
    name: 'DIS',
    category: 'Supermarketi',
    color: '#d71920',
    defaultFormat: 'EAN-13',
    logoKey: 'dis',
    officialUrl: 'https://www.dis.rs'
  },
  {
    id: 'gomex',
    name: 'Gomex',
    category: 'Supermarketi',
    color: '#006837',
    defaultFormat: 'EAN-13',
    logoKey: 'gomex',
    officialUrl: 'https://www.gomex.rs'
  },
  {
    id: 'metro',
    name: 'METRO',
    category: 'Supermarketi',
    color: '#002d72',
    defaultFormat: 'Code 128',
    logoKey: 'metro',
    officialUrl: 'https://www.metro.rs'
  },

  // Drogerije
  {
    id: 'lilly',
    name: 'Lilly Drogerie',
    category: 'Drogerije',
    color: '#e6007e',
    defaultFormat: 'Code 128',
    logoKey: 'lilly',
    officialUrl: 'https://www.lilly.rs'
  },
  {
    id: 'dm',
    name: 'dm (Moj dm)',
    category: 'Drogerije',
    color: '#003c71',
    defaultFormat: 'QR Code',
    logoKey: 'dm',
    officialUrl: 'https://www.dm.rs'
  },

  // Apoteke
  {
    id: 'benu',
    name: 'BENU Apoteka',
    category: 'Apoteke',
    color: '#008752',
    defaultFormat: 'EAN-13',
    logoKey: 'benu',
    officialUrl: 'https://benu.rs'
  },
  {
    id: 'drmax',
    name: 'Dr. Max',
    category: 'Apoteke',
    color: '#006633',
    defaultFormat: 'EAN-13',
    logoKey: 'drmax',
    officialUrl: 'https://www.drmax.rs'
  },

  // Sport i oprema
  {
    id: 'decathlon',
    name: 'Decathlon',
    category: 'Sport i oprema',
    color: '#0082c3',
    defaultFormat: 'EAN-13',
    logoKey: 'decathlon',
    officialUrl: 'https://www.decathlon.rs'
  },
  {
    id: 'sport-vision',
    name: 'Sport Vision',
    category: 'Sport i oprema',
    color: '#111827',
    defaultFormat: 'Code 128',
    logoKey: 'sportvision',
    officialUrl: 'https://www.sportvision.rs'
  },
  {
    id: 'intersport',
    name: 'Intersport',
    category: 'Sport i oprema',
    color: '#003399',
    defaultFormat: 'EAN-13',
    logoKey: 'intersport',
    officialUrl: 'https://www.intersport.rs'
  },

  // Moda i obuća
  {
    id: 'hm',
    name: 'H&M',
    category: 'Moda i obuća',
    color: '#e50010',
    defaultFormat: 'QR Code',
    isDynamic: true,
    dynamicNote:
      'H&M program lojalnosti koristi dinamički QR kod unutar zvanične H&M aplikacije. Sačuvajte ovu stavku kao prečicu ka zvaničnom sajtu/aplikaciji.',
    officialUrl: 'https://www2.hm.com/sr_rs/index.html',
    logoKey: 'hm'
  },
  {
    id: 'pepco',
    name: 'PEPCO',
    category: 'Moda i obuća',
    color: '#004b93',
    defaultFormat: 'EAN-13',
    logoKey: 'pepco',
    officialUrl: 'https://pepco.rs'
  },
  {
    id: 'deichmann',
    name: 'Deichmann',
    category: 'Moda i obuća',
    color: '#007d4b',
    defaultFormat: 'EAN-13',
    logoKey: 'deichmann',
    officialUrl: 'https://www.deichmann.com/RS/sr/shop/welcome.html'
  },

  // Tehnika i dom
  {
    id: 'ikea',
    name: 'IKEA Family',
    category: 'Tehnika i dom',
    color: '#0058a3',
    defaultFormat: 'EAN-13',
    logoKey: 'ikea',
    officialUrl: 'https://www.ikea.com/rs/sr/ikea-family/'
  },
  {
    id: 'tehnomanija',
    name: 'Tehnomanija',
    category: 'Tehnika i dom',
    color: '#e31e24',
    defaultFormat: 'Code 128',
    logoKey: 'tehnomanija',
    officialUrl: 'https://www.tehnomanija.rs'
  },
  {
    id: 'gigatron',
    name: 'Gigatron',
    category: 'Tehnika i dom',
    color: '#1d4ed8',
    defaultFormat: 'Code 128',
    logoKey: 'gigatron',
    officialUrl: 'https://gigatron.rs'
  },
  {
    id: 'jysk',
    name: 'JYSK',
    category: 'Tehnika i dom',
    color: '#003d7c',
    defaultFormat: 'EAN-13',
    logoKey: 'jysk',
    officialUrl: 'https://jysk.rs'
  },

  // Gorivo
  {
    id: 'nis',
    name: 'Sa nama na putu (NIS)',
    category: 'Gorivo',
    color: '#0033a0',
    defaultFormat: 'EAN-13',
    logoKey: 'nis',
    officialUrl: 'https://www.sanamanaputu.rs'
  },
  {
    id: 'omv',
    name: 'OMV Save&Drive',
    category: 'Gorivo',
    color: '#006847',
    defaultFormat: 'EAN-13',
    logoKey: 'omv',
    officialUrl: 'https://www.omv.rs'
  },
  {
    id: 'mol',
    name: 'MOL Move',
    category: 'Gorivo',
    color: '#00843d',
    defaultFormat: 'QR Code',
    logoKey: 'mol',
    officialUrl: 'https://molmove.rs'
  },
  {
    id: 'eko',
    name: 'EKO Smile',
    category: 'Gorivo',
    color: '#00529b',
    defaultFormat: 'EAN-13',
    logoKey: 'eko',
    officialUrl: 'https://www.ekosmileklub.rs'
  },

  // Knjižare i zabava
  {
    id: 'laguna',
    name: 'Laguna / Delfi',
    category: 'Knjižare i zabava',
    color: '#c8102e',
    defaultFormat: 'Code 128',
    logoKey: 'laguna',
    officialUrl: 'https://www.laguna.rs'
  },
  {
    id: 'vulkan',
    name: 'Vulkan',
    category: 'Knjižare i zabava',
    color: '#b91c1c',
    defaultFormat: 'Code 128',
    logoKey: 'vulkan',
    officialUrl: 'https://www.knjizare-vulkan.rs'
  },
  {
    id: 'cineplexx',
    name: 'Cineplexx Bonus',
    category: 'Knjižare i zabava',
    color: '#991b1b',
    defaultFormat: 'Code 128',
    logoKey: 'cineplexx',
    officialUrl: 'https://www.cineplexx.rs'
  }
];

export function findStoreById(storeId?: string): StoreTemplate | undefined {
  if (!storeId) return undefined;
  return STORE_CATALOG.find((s) => s.id === storeId);
}
