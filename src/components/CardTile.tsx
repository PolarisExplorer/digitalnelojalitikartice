import React from 'react';
import { GripVertical, Star, ExternalLink } from 'lucide-react';
import type { LoyaltyCard, ViewMode } from '../types/card';
import { StoreLogo } from './StoreLogo';

interface CardTileProps {
  card: LoyaltyCard;
  viewMode: ViewMode;
  draggable?: boolean;
  onOpen: (card: LoyaltyCard) => void;
  onToggleFavorite: (e: React.MouseEvent, card: LoyaltyCard) => void;
  onDragStart?: (id: string) => void;
  onDragOver?: (e: React.DragEvent, id: string) => void;
  onDrop?: (id: string) => void;
}

export const CardTile: React.FC<CardTileProps> = ({
  card,
  viewMode,
  draggable = false,
  onOpen,
  onToggleFavorite,
  onDragStart,
  onDragOver,
  onDrop
}) => {
  if (viewMode === 'list') {
    return (
      <div
        draggable={draggable}
        onDragStart={() => onDragStart?.(card.id)}
        onDragOver={(e) => onDragOver?.(e, card.id)}
        onDrop={() => onDrop?.(card.id)}
        onClick={() => onOpen(card)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(card);
          }
        }}
        className="group flex items-center gap-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 shadow-xs hover:shadow-md active:scale-[0.99] transition cursor-pointer"
      >
        {draggable && (
          <div
            className="text-slate-300 dark:text-slate-600 cursor-grab active:cursor-grabbing shrink-0"
            title="Prevuci za promenu redosleda"
          >
            <GripVertical className="w-4 h-4" />
          </div>
        )}
        <StoreLogo
          storeName={card.storeName}
          storeId={card.storeId}
          customLogo={card.customLogo}
          color={card.color}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="font-semibold text-slate-900 dark:text-white truncate text-[15px]">
              {card.storeName}
            </h3>
            {card.isDynamic && (
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {card.ownerName ? `${card.ownerName} • ` : ''}
            {card.isDynamic ? 'Dinamički kod / prečica' : card.cardNumber}
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => onToggleFavorite(e, card)}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
          aria-label={card.isFavorite ? 'Ukloni iz omiljenih' : 'Dodaj u omiljene'}
        >
          <Star
            className={`w-4 h-4 ${
              card.isFavorite
                ? 'fill-amber-400 text-amber-400'
                : 'text-slate-300 dark:text-slate-600'
            }`}
          />
        </button>
      </div>
    );
  }

  return (
    <div
      draggable={draggable}
      onDragStart={() => onDragStart?.(card.id)}
      onDragOver={(e) => onDragOver?.(e, card.id)}
      onDrop={() => onDrop?.(card.id)}
      onClick={() => onOpen(card)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(card);
        }
      }}
      style={{
        backgroundColor: card.color,
        backgroundImage:
          'linear-gradient(145deg, rgba(255,255,255,0.18) 0%, rgba(0,0,0,0.22) 100%)'
      }}
      className="relative aspect-[1.58/1] rounded-3xl p-4 text-white shadow-md hover:shadow-xl active:scale-[0.97] transition-all cursor-pointer flex flex-col justify-between overflow-hidden select-none border border-white/15"
    >
      <div className="flex items-start justify-between gap-2">
        <StoreLogo
          storeName={card.storeName}
          storeId={card.storeId}
          customLogo={card.customLogo}
          color={card.color}
          size="sm"
        />
        <div className="flex items-center gap-1">
          {draggable && (
            <span
              className="p-1 rounded-lg bg-black/15 text-white/75 cursor-grab"
              title="Prevuci za promenu redosleda"
            >
              <GripVertical className="w-3.5 h-3.5" />
            </span>
          )}
          <button
            type="button"
            onClick={(e) => onToggleFavorite(e, card)}
            className="p-1.5 rounded-full bg-black/15 hover:bg-black/25 transition"
            aria-label={card.isFavorite ? 'Ukloni iz omiljenih' : 'Dodaj u omiljene'}
          >
            <Star
              className={`w-3.5 h-3.5 ${
                card.isFavorite ? 'fill-amber-300 text-amber-300' : 'text-white/75'
              }`}
            />
          </button>
        </div>
      </div>

      <div className="min-w-0">
        <h3 className="font-bold text-base leading-tight truncate drop-shadow-xs">
          {card.storeName}
        </h3>
        <div className="flex items-center justify-between gap-2 mt-1">
          <p className="text-[11px] text-white/80 truncate font-medium">
            {card.ownerName || (card.isDynamic ? 'Prečica aplikacije' : card.category)}
          </p>
          {card.isDynamic && (
            <ExternalLink className="w-3.5 h-3.5 text-white/80 shrink-0" />
          )}
        </div>
      </div>
    </div>
  );
};
