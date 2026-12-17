import React, { useMemo, useState } from 'react';
import {
  LayoutGrid,
  List,
  Plus,
  Search,
  Wallet,
  ArrowUpDown,
  FolderKanban,
  X
} from 'lucide-react';
import type { AppSettings, LoyaltyCard, SortMode, StoreCategory, ViewMode } from '../types/card';
import { CardTile } from './CardTile';

interface HomeViewProps {
  cards: LoyaltyCard[];
  settings: AppSettings;
  onOpenCard: (card: LoyaltyCard) => void;
  onAddClick: () => void;
  onToggleFavorite: (card: LoyaltyCard) => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onChangeSortMode: (mode: SortMode) => void;
  onToggleGroupByCategory: () => void;
  onReorder: (orderedIds: string[]) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  cards,
  settings,
  onOpenCard,
  onAddClick,
  onToggleFavorite,
  onChangeViewMode,
  onChangeSortMode,
  onToggleGroupByCategory,
  onReorder
}) => {
  const [search, setSearch] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const normalizedQuery = search.trim().toLowerCase();

  const sortedCards = useMemo(() => {
    const copy = [...cards];
    switch (settings.sortMode) {
      case 'name':
        copy.sort((a, b) => a.storeName.localeCompare(b.storeName, 'sr-Latn'));
        break;
      case 'usage':
        copy.sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0));
        break;
      case 'lastUsed':
        copy.sort((a, b) => (b.lastUsedAt || 0) - (a.lastUsedAt || 0));
        break;
      case 'manual':
      default:
        copy.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        break;
    }
    return copy;
  }, [cards, settings.sortMode]);

  const filteredCards = useMemo(() => {
    if (!normalizedQuery) return sortedCards;
    return sortedCards.filter(
      (c) =>
        c.storeName.toLowerCase().includes(normalizedQuery) ||
        (c.ownerName && c.ownerName.toLowerCase().includes(normalizedQuery)) ||
        c.category.toLowerCase().includes(normalizedQuery)
    );
  }, [sortedCards, normalizedQuery]);

  const favoriteCards = useMemo(
    () => sortedCards.filter((c) => c.isFavorite),
    [sortedCards]
  );

  const recentCards = useMemo(
    () =>
      [...cards]
        .filter((c) => Boolean(c.lastUsedAt))
        .sort((a, b) => (b.lastUsedAt || 0) - (a.lastUsedAt || 0))
        .slice(0, 4),
    [cards]
  );

  const groupedCards = useMemo(() => {
    if (!settings.groupByCategory) return null;
    const map = new Map<StoreCategory, LoyaltyCard[]>();
    for (const card of filteredCards) {
      const list = map.get(card.category) ?? [];
      list.push(card);
      map.set(card.category, list);
    }
    return Array.from(map.entries());
  }, [filteredCards, settings.groupByCategory]);

  const handleToggleFav = (e: React.MouseEvent, card: LoyaltyCard) => {
    e.stopPropagation();
    onToggleFavorite(card);
  };

  const canDrag = settings.sortMode === 'manual' && !normalizedQuery && !settings.groupByCategory;

  const handleDrop = (targetId: string) => {
    if (!draggedId || draggedId === targetId || !canDrag) return;
    const ids = sortedCards.map((c) => c.id);
    const fromIndex = ids.indexOf(draggedId);
    const toIndex = ids.indexOf(targetId);
    if (fromIndex === -1 || toIndex === -1) return;
    ids.splice(fromIndex, 1);
    ids.splice(toIndex, 0, draggedId);
    setDraggedId(null);
    onReorder(ids);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 pt-safe pb-nav-safe">
      {/* Header */}
      <header className="pt-2 pb-4 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Moje kartice
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {cards.length === 0
              ? 'Digitalni novčanik lojalnosti'
              : `Ukupno kartica: ${cards.length}`}
          </p>
        </div>
        <button
          type="button"
          onClick={onAddClick}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-sm font-semibold shadow-sm active:scale-[0.97] transition"
        >
          <Plus className="w-4 h-4" />
          <span>Dodaj</span>
        </button>
      </header>

      {/* Empty State */}
      {cards.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 text-center shadow-sm">
          <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
            <Wallet className="w-8 h-8" />
          </div>
          <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
            Vaš novčanik je prazan
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            Dodajte prvu karticu lojalnosti skeniranjem kamerom, učitavanjem slike iz galerije ili ručnim unosom. Svi podaci ostaju isključivo na vašem uređaju.
          </p>
          <button
            type="button"
            onClick={onAddClick}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 text-sm font-semibold shadow-md active:scale-[0.98] transition"
          >
            <Plus className="w-5 h-5" />
            <span>Dodaj prvu karticu</span>
          </button>
        </div>
      ) : (
        <>
          {/* Search & Controls */}
          <div className="space-y-3 mb-5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pretraži po prodavnici ili vlasniku..."
                className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 pl-10 pr-9 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                  aria-label="Obriši pretragu"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    aria-label="Sortiranje kartica"
                    value={settings.sortMode}
                    onChange={(e) => onChangeSortMode(e.target.value as SortMode)}
                    className="bg-transparent focus:outline-none cursor-pointer"
                  >
                    <option value="manual" className="dark:bg-slate-900">
                      Ručni redosled
                    </option>
                    <option value="name" className="dark:bg-slate-900">
                      Po nazivu (A–Ž)
                    </option>
                    <option value="usage" className="dark:bg-slate-900">
                      Najčešće korišćene
                    </option>
                    <option value="lastUsed" className="dark:bg-slate-900">
                      Nedavno korišćene
                    </option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={onToggleGroupByCategory}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    settings.groupByCategory
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <FolderKanban className="w-3.5 h-3.5" />
                  <span>Kategorije</span>
                </button>
              </div>

              <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-0.5">
                <button
                  type="button"
                  onClick={() => onChangeViewMode('grid')}
                  className={`p-1.5 rounded-lg transition ${
                    settings.viewMode === 'grid'
                      ? 'bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400'
                      : 'text-slate-400'
                  }`}
                  aria-label="Prikaz u mreži"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeViewMode('list')}
                  className={`p-1.5 rounded-lg transition ${
                    settings.viewMode === 'list'
                      ? 'bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400'
                      : 'text-slate-400'
                  }`}
                  aria-label="Prikaz u listi"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Favorites Section */}
          {!normalizedQuery && favoriteCards.length > 0 && (
            <section className="mb-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Omiljene
              </h2>
              <div
                className={
                  settings.viewMode === 'grid'
                    ? 'grid grid-cols-2 sm:grid-cols-3 gap-3'
                    : 'space-y-2.5'
                }
              >
                {favoriteCards.map((card) => (
                  <CardTile
                    key={`fav-${card.id}`}
                    card={card}
                    viewMode={settings.viewMode}
                    onOpen={onOpenCard}
                    onToggleFavorite={handleToggleFav}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Recently Used Section */}
          {!normalizedQuery && recentCards.length > 0 && (
            <section className="mb-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Nedavno korišćene
              </h2>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {recentCards.map((card) => (
                  <div key={`rec-${card.id}`} className="w-44 shrink-0">
                    <CardTile
                      card={card}
                      viewMode="grid"
                      onOpen={onOpenCard}
                      onToggleFavorite={handleToggleFav}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* All Cards / Filtered / Grouped */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {normalizedQuery ? `Rezultati pretrage (${filteredCards.length})` : 'Sve kartice'}
              </h2>
              {canDrag && cards.length > 1 && (
                <span className="text-[11px] text-slate-400">
                  Prevucite kartice za redosled
                </span>
              )}
            </div>

            {filteredCards.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 text-center text-sm text-slate-500">
                Nema kartica koje odgovaraju pretrazi „{search}“.
              </div>
            ) : groupedCards ? (
              <div className="space-y-6">
                {groupedCards.map(([category, items]) => (
                  <div key={category}>
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
                      {category} ({items.length})
                    </h3>
                    <div
                      className={
                        settings.viewMode === 'grid'
                          ? 'grid grid-cols-2 sm:grid-cols-3 gap-3'
                          : 'space-y-2.5'
                      }
                    >
                      {items.map((card) => (
                        <CardTile
                          key={card.id}
                          card={card}
                          viewMode={settings.viewMode}
                          onOpen={onOpenCard}
                          onToggleFavorite={handleToggleFav}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className={
                  settings.viewMode === 'grid'
                    ? 'grid grid-cols-2 sm:grid-cols-3 gap-3'
                    : 'space-y-2.5'
                }
              >
                {filteredCards.map((card) => (
                  <CardTile
                    key={card.id}
                    card={card}
                    viewMode={settings.viewMode}
                    draggable={canDrag}
                    onOpen={onOpenCard}
                    onToggleFavorite={handleToggleFav}
                    onDragStart={setDraggedId}
                    onDragOver={(e) => {
                      if (canDrag) e.preventDefault();
                    }}
                    onDrop={handleDrop}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
