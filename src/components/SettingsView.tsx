import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Info,
  Lock,
  Moon,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  Monitor
} from 'lucide-react';
import type { AppSettings, LoyaltyCard, SortMode, ThemeMode, ViewMode } from '../types/card';
import {
  createBackupJson,
  downloadJsonFile,
  isEncryptedBackup,
  needsBackupReminder,
  parseBackupJson
} from '../utils/backup';
import { ConfirmModal } from './ConfirmModal';

const APP_VERSION = '1.0.0';

interface SettingsViewProps {
  cards: LoyaltyCard[];
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<Omit<AppSettings, 'id'>>) => Promise<void>;
  onImportCards: (importedCards: LoyaltyCard[], importedSettings?: Partial<AppSettings>) => Promise<void>;
  onResetApp: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  cards,
  settings,
  onUpdateSettings,
  onImportCards,
  onResetApp
}) => {
  const [backupPassword, setBackupPassword] = useState('');
  const [importPassword, setImportPassword] = useState('');
  const [pendingImportJson, setPendingImportJson] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExport = async () => {
    setStatusMsg(null);
    try {
      const json = await createBackupJson(cards, settings, backupPassword || undefined);
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadJsonFile(`moje-kartice-backup-${dateStr}.json`, json);
      await onUpdateSettings({ lastBackupAt: Date.now() });
      setBackupPassword('');
      setStatusMsg({
        type: 'ok',
        text: `Rezervna kopija (${cards.length} kartica) je uspešno preuzeta.`
      });
    } catch {
      setStatusMsg({ type: 'err', text: 'Greška prilikom izvoza rezervne kopije.' });
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setStatusMsg(null);

    try {
      const text = await file.text();
      if (isEncryptedBackup(text)) {
        setPendingImportJson(text);
        return;
      }
      const parsed = await parseBackupJson(text);
      await onImportCards(parsed.cards, parsed.settings);
      setStatusMsg({
        type: 'ok',
        text: `Uspešno uvezeno ${parsed.cards.length} kartica.`
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Neuspešan uvoz rezervne kopije.'
      });
    }
  };

  const handleDecryptAndImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingImportJson) return;
    try {
      const parsed = await parseBackupJson(pendingImportJson, importPassword);
      await onImportCards(parsed.cards, parsed.settings);
      setPendingImportJson(null);
      setImportPassword('');
      setStatusMsg({
        type: 'ok',
        text: `Uspešno otključano i uvezeno ${parsed.cards.length} kartica.`
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Pogrešna lozinka.'
      });
    }
  };

  const themes: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'light', label: 'Svetli', icon: <Sun className="w-4 h-4" /> },
    { id: 'dark', label: 'Tamni', icon: <Moon className="w-4 h-4" /> },
    { id: 'auto', label: 'Automatski', icon: <Monitor className="w-4 h-4" /> }
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 pt-safe pb-nav-safe space-y-6">
      <header className="pt-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Podešavanja
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Izgled, rezervne kopije i informacije o aplikaciji
        </p>
      </header>

      {statusMsg && (
        <div
          className={`rounded-2xl p-3.5 text-xs font-medium ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
              : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Theme & Display */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-5 shadow-xs">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
            Tema aplikacije
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {themes.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onUpdateSettings({ theme: t.id })}
                className={`flex items-center justify-center gap-1.5 rounded-2xl py-2.5 px-3 text-xs font-semibold border transition ${
                  settings.theme === t.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Način prikaza kartica
            </label>
            <select
              value={settings.viewMode}
              onChange={(e) => onUpdateSettings({ viewMode: e.target.value as ViewMode })}
              className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              <option value="grid">Mreža (kartice)</option>
              <option value="list">Lista</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Podrazumevano sortiranje
            </label>
            <select
              value={settings.sortMode}
              onChange={(e) => onUpdateSettings({ sortMode: e.target.value as SortMode })}
              className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              <option value="manual">Ručni redosled</option>
              <option value="name">Po nazivu (A–Ž)</option>
              <option value="usage">Najčešće korišćene</option>
              <option value="lastUsed">Nedavno korišćene</option>
            </select>
          </div>
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4 shadow-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Rezervna kopija i privatnost
          </h2>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Sve kartice se čuvaju isključivo lokalno na vašem uređaju (IndexedDB). Podaci se nikada ne šalju na internet.
        </p>

        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <div className="space-y-1">
            <p>
              Važno: Brisanje podataka pregledača ili deinstalacija aplikacije može trajno obrisati sačuvane kartice. Redovno izvozite rezervnu kopiju.
            </p>
            {needsBackupReminder(cards, settings.lastBackupAt) ? (
              <p className="font-semibold">
                {settings.lastBackupAt
                  ? 'Imate izmene od poslednje rezervne kopije — preporučujemo novi izvoz.'
                  : 'Još uvek niste napravili rezervnu kopiju svojih kartica.'}
              </p>
            ) : settings.lastBackupAt ? (
              <p className="text-emerald-700 dark:text-emerald-300 font-medium">
                Poslednja rezervna kopija: {new Date(settings.lastBackupAt).toLocaleDateString('sr-Latn-RS')}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Opciona lozinka za šifrovanje rezervne kopije
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              value={backupPassword}
              onChange={(e) => setBackupPassword(e.target.value)}
              placeholder="Ostavite prazno za običan JSON"
              className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 text-xs font-semibold transition"
          >
            <Download className="w-4 h-4" />
            <span>Izvezi kopiju</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white py-3 px-4 text-xs font-semibold transition"
          >
            <Upload className="w-4 h-4" />
            <span>Uvezi kopiju</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileSelected}
            className="hidden"
          />
        </div>

        {pendingImportJson && (
          <form
            onSubmit={handleDecryptAndImport}
            className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4 space-y-3"
          >
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Ova rezervna kopija je zaštićena lozinkom:
            </p>
            <input
              type="password"
              required
              value={importPassword}
              onChange={(e) => setImportPassword(e.target.value)}
              placeholder="Unesite lozinku"
              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setPendingImportJson(null);
                  setImportPassword('');
                }}
                className="flex-1 rounded-xl bg-slate-200 dark:bg-slate-700 py-2 text-xs font-semibold"
              >
                Otkaži
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-blue-600 text-white py-2 text-xs font-semibold"
              >
                Otključaj i uvezi
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Installation Guide */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3 shadow-xs">
        <div className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Instalacija na telefon
          </h2>
        </div>
        <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <p>
            <strong className="text-slate-900 dark:text-white">iPhone (Safari):</strong>{' '}
            Otvorite aplikaciju u Safari pregledaču, dodirnite ikonicu za deljenje (Share), zatim izaberite{' '}
            <em>„Add to Home Screen“</em> (Dodaj na početni ekran).
          </p>
          <p>
            <strong className="text-slate-900 dark:text-white">Android (Chrome / Edge):</strong>{' '}
            Dodirnite meni (tri tačke) u gornjem uglu i izaberite{' '}
            <em>„Install app“</em> ili <em>„Add to Home screen“</em>.
          </p>
        </div>
      </section>

      {/* About & Reset */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-slate-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Moje kartice
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Verzija {APP_VERSION} • Offline PWA
              </p>
            </div>
          </div>
          <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-mono text-slate-600 dark:text-slate-300">
            v{APP_VERSION}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="w-full flex items-center justify-center gap-2 rounded-2xl bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-950/70 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 py-3 px-4 text-xs font-semibold transition"
        >
          <Trash2 className="w-4 h-4" />
          <span>Resetuj aplikaciju i obriši sve kartice</span>
        </button>
      </section>

      <ConfirmModal
        open={confirmReset}
        title="Resetovanje aplikacije"
        message="Da li ste sigurni da želite da obrišete sve sačuvane kartice i vratite podešavanja na podrazumevane vrednosti?"
        confirmLabel="Resetuj sve"
        destructive
        onCancel={() => setConfirmReset(false)}
        onConfirm={async () => {
          setConfirmReset(false);
          await onResetApp();
          setStatusMsg({
            type: 'ok',
            text: 'Aplikacija je uspešno resetovana.'
          });
        }}
      />
    </div>
  );
};
