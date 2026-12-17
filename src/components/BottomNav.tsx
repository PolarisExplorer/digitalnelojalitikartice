import React from 'react';
import { CreditCard, PlusCircle, Settings } from 'lucide-react';

export type NavTab = 'cards' | 'add' | 'settings';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  showBackupBadge?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelect,
  showBackupBadge = false
}) => {
  const items: { id: NavTab; label: string; icon: React.ReactNode; badge?: boolean }[] = [
    {
      id: 'cards',
      label: 'Kartice',
      icon: <CreditCard className="w-5 h-5" />
    },
    {
      id: 'add',
      label: 'Dodaj karticu',
      icon: <PlusCircle className="w-5 h-5" />
    },
    {
      id: 'settings',
      label: 'Podešavanja',
      icon: <Settings className="w-5 h-5" />,
      badge: showBackupBadge
    }
  ];

  return (
    <nav
      aria-label="Glavna navigacija"
      className="fixed bottom-0 inset-x-0 z-30 bg-white/88 dark:bg-slate-900/88 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800/80 pb-safe"
    >
      <div className="max-w-3xl mx-auto flex items-center justify-around px-2 pt-2">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 py-1.5 px-4 rounded-2xl transition-colors min-w-[84px] ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <span className="relative">
                {item.icon}
                {item.badge && (
                  <span
                    aria-label="Preporučen backup"
                    className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900"
                  />
                )}
              </span>
              <span className="text-[11px] font-semibold">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
