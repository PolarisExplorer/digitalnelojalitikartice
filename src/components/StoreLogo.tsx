import React from 'react';

interface StoreLogoProps {
  storeName: string;
  storeId?: string;
  customLogo?: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}

const BRAND_MONOGRAMS: Record<string, { text: string; bg?: string }> = {
  'super-kartica': { text: 'SK' },
  maxi: { text: 'M' },
  idea: { text: 'IDEA' },
  roda: { text: 'RODA' },
  'lidl-plus': { text: 'LIDL' },
  univerexport: { text: 'UE' },
  dis: { text: 'DIS' },
  gomex: { text: 'GMX' },
  metro: { text: 'METRO' },
  lilly: { text: 'Lilly' },
  dm: { text: 'dm' },
  benu: { text: 'BENU' },
  drmax: { text: 'DrMax' },
  decathlon: { text: 'DEC' },
  'sport-vision': { text: 'SV' },
  intersport: { text: 'IS' },
  hm: { text: 'H&M' },
  pepco: { text: 'PEPCO' },
  deichmann: { text: 'D' },
  ikea: { text: 'IKEA' },
  tehnomanija: { text: 'TM' },
  gigatron: { text: 'G' },
  jysk: { text: 'JYSK' },
  nis: { text: 'NIS' },
  omv: { text: 'OMV' },
  mol: { text: 'MOL' },
  eko: { text: 'EKO' },
  laguna: { text: 'L' },
  vulkan: { text: 'V' },
  cineplexx: { text: 'CPX' }
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'K';
  if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const StoreLogo: React.FC<StoreLogoProps> = ({
  storeName,
  storeId,
  customLogo,
  color,
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'w-9 h-9 text-xs rounded-xl',
    md: 'w-12 h-12 text-sm rounded-2xl',
    lg: 'w-16 h-16 text-lg rounded-2xl'
  }[size];

  if (customLogo) {
    return (
      <div
        className={`${sizeClasses} overflow-hidden bg-white flex items-center justify-center shrink-0 shadow-sm border border-black/5`}
      >
        <img
          src={customLogo}
          alt={storeName}
          className="w-full h-full object-contain p-1"
        />
      </div>
    );
  }

  const brand = storeId ? BRAND_MONOGRAMS[storeId] : undefined;
  const label = brand?.text ?? getInitials(storeName);
  const fontSizeClass =
    label.length >= 4
      ? size === 'lg'
        ? 'text-xs'
        : 'text-[10px]'
      : label.length === 3
        ? size === 'lg'
          ? 'text-sm'
          : 'text-[11px]'
        : '';

  return (
    <div
      className={`${sizeClasses} flex items-center justify-center shrink-0 font-bold tracking-tight text-white shadow-sm select-none`}
      style={{
        backgroundColor: color,
        backgroundImage: 'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(0,0,0,0.12) 100%)'
      }}
      aria-hidden="true"
    >
      <span className={fontSizeClass}>{label}</span>
    </div>
  );
};
