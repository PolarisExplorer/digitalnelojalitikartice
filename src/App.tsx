import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  addCard,
  db,
  DEFAULT_SETTINGS,
  deleteCard,
  getSettings,
  recordCardUsage,
  reorderCards,
  resetAllData,
  updateCard,
  updateSettings
} from './db/database';
import type { AppSettings, LoyaltyCard } from './types/card';
import { useTheme } from './hooks/useTheme';
import { needsBackupReminder } from './utils/backup';
import { BottomNav, type NavTab } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { AddCardView } from './components/AddCardView';
import { CardDetailView } from './components/CardDetailView';
import { SettingsView } from './components/SettingsView';

export function App() {
  const cards = useLiveQuery(() => db.cards.toArray(), [], [] as LoyaltyCard[]);
  const storedSettings = useLiveQuery(() => db.settings.get('app-settings'));

  const settings: AppSettings = storedSettings ?? DEFAULT_SETTINGS;
  useTheme(settings.theme);

  useEffect(() => {
    void getSettings();
  }, []);

  const [activeTab, setActiveTab] = useState<NavTab>('cards');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(() => {
    const match = window.location.hash.match(/^#card=(.+)$/);
    return match ? decodeURIComponent(match[1]) : null;
  });
  const [editingCard, setEditingCard] = useState<LoyaltyCard | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      const match = window.location.hash.match(/^#card=(.+)$/);
      setSelectedCardId(match ? decodeURIComponent(match[1]) : null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const updateSelectedCard = (id: string | null) => {
    setSelectedCardId(id);
    const nextHash = id ? `#card=${encodeURIComponent(id)}` : '';
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash || `${window.location.pathname}${window.location.search}`);
    }
  };

  const selectedCard = selectedCardId
    ? cards.find((c) => c.id === selectedCardId) ?? null
    : null;

  const handleOpenCard = (card: LoyaltyCard) => {
    updateSelectedCard(card.id);
    void recordCardUsage(card.id);
  };

  const handleToggleFavorite = async (card: LoyaltyCard) => {
    await updateCard(card.id, { isFavorite: !card.isFavorite });
  };

  const handleSaveCard = async (
    data: Omit<LoyaltyCard, 'id' | 'sortOrder' | 'usageCount' | 'createdAt' | 'updatedAt'>
  ) => {
    if (editingCard) {
      await updateCard(editingCard.id, data);
      setEditingCard(null);
      updateSelectedCard(editingCard.id);
      setActiveTab('cards');
    } else {
      await addCard(data);
      setActiveTab('cards');
    }
  };

  const handleImportCards = async (
    importedCards: LoyaltyCard[],
    importedSettings?: Partial<AppSettings>
  ) => {
    await db.transaction('rw', db.cards, db.settings, async () => {
      for (const card of importedCards) {
        const exists = await db.cards.get(card.id);
        if (exists) {
          await db.cards.put({ ...card, updatedAt: Date.now() });
        } else {
          await db.cards.add(card);
        }
      }
      if (importedSettings) {
        await updateSettings(importedSettings);
      }
    });
  };

  return (
    <div className="min-h-dvh bg-[#f4f5f7] dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors">
      {activeTab === 'cards' && (
        <HomeView
          cards={cards}
          settings={settings}
          onOpenCard={handleOpenCard}
          onAddClick={() => {
            setEditingCard(null);
            setActiveTab('add');
          }}
          onToggleFavorite={handleToggleFavorite}
          onChangeViewMode={(viewMode) => void updateSettings({ viewMode })}
          onChangeSortMode={(sortMode) => void updateSettings({ sortMode })}
          onToggleGroupByCategory={() =>
            void updateSettings({ groupByCategory: !settings.groupByCategory })
          }
          onReorder={(orderedIds) => void reorderCards(orderedIds)}
        />
      )}

      {activeTab === 'add' && (
        <AddCardView
          editingCard={editingCard}
          onSave={handleSaveCard}
          onCancel={() => {
            setEditingCard(null);
            setActiveTab('cards');
          }}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsView
          cards={cards}
          settings={settings}
          onUpdateSettings={async (patch) => {
            await updateSettings(patch);
          }}
          onImportCards={handleImportCards}
          onResetApp={async () => {
            await resetAllData();
            updateSelectedCard(null);
            setEditingCard(null);
          }}
        />
      )}

      {selectedCard && (
        <CardDetailView
          card={selectedCard}
          onClose={() => updateSelectedCard(null)}
          onToggleFavorite={handleToggleFavorite}
          onEdit={(card) => {
            updateSelectedCard(null);
            setEditingCard(card);
            setActiveTab('add');
          }}
          onDelete={async (id) => {
            await deleteCard(id);
            updateSelectedCard(null);
          }}
        />
      )}

      {!selectedCard && (
        <BottomNav
          activeTab={activeTab}
          showBackupBadge={needsBackupReminder(cards, settings.lastBackupAt)}
          onSelect={(tab) => {
            if (tab !== 'add') setEditingCard(null);
            setActiveTab(tab);
          }}
        />
      )}
    </div>
  );
}

export default App;
