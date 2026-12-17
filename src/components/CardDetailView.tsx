import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  RotateCw,
  Star,
  Sun,
  Trash2,
  X
} from 'lucide-react';
import type { LoyaltyCard } from '../types/card';
import { useWakeLock } from '../hooks/useWakeLock';
import { createBackupJson, downloadJsonFile } from '../utils/backup';
import { BarcodeDisplay } from './BarcodeDisplay';
import { ConfirmModal } from './ConfirmModal';
import { StoreLogo } from './StoreLogo';

interface CardDetailViewProps {
  card: LoyaltyCard;
  onClose: () => void;
  onToggleFavorite: (card: LoyaltyCard) => void;
  onEdit: (card: LoyaltyCard) => void;
  onDelete: (id: string) => Promise<void>;
}

export const CardDetailView: React.FC<CardDetailViewProps> = ({
  card,
  onClose,
  onToggleFavorite,
  onEdit,
  onDelete
}) => {
  const wakeLockActive = useWakeLock(true);
  const [copied, setCopied] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [landscape, setLandscape] = useState(false);
  const [showPhotos, setShowPhotos] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleCopy = async () => {
    if (!card.cardNumber) return;
    try {
      await navigator.clipboard.writeText(card.cardNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback
    }
  };

  const handleExportSingle = async () => {
    const json = await createBackupJson([card]);
    const safeName = card.storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const filename = `kartica-${safeName || 'moje-kartice'}.json`;

    if (typeof navigator.share === 'function') {
      try {
        const file = new File([json], filename, { type: 'application/json' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: card.storeName,
            text: `Kartica lojalnosti: ${card.storeName}`,
            files: [file]
          });
          return;
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }

    downloadJsonFile(filename, json);
  };

  const hasPhotos = Boolean(card.frontImage || card.backImage);

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col overflow-y-auto animate-card-open"
      style={{
        backgroundColor: card.color,
        backgroundImage:
          'linear-gradient(160deg, rgba(255,255,255,0.12) 0%, rgba(0,0,0,0.34) 100%)'
      }}
    >
      {/* Top Bar */}
      <header className="pt-safe px-4 pb-3 flex items-center justify-between text-white">
        <button
          type="button"
          onClick={onClose}
          className="p-2.5 -ml-1 rounded-full bg-black/20 hover:bg-black/30 backdrop-blur-md transition"
          aria-label="Zatvori karticu"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          {wakeLockActive && (
            <span
              title="Ekran ostaje uključen dok je kartica otvorena"
              className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-medium text-white/90"
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Ekran aktivan</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => onToggleFavorite(card)}
            className="p-2.5 rounded-full bg-black/20 hover:bg-black/30 backdrop-blur-md transition"
            aria-label={card.isFavorite ? 'Ukloni iz omiljenih' : 'Dodaj u omiljene'}
          >
            <Star
              className={`w-5 h-5 ${
                card.isFavorite ? 'fill-amber-300 text-amber-300' : 'text-white'
              }`}
            />
          </button>
          <button
            type="button"
            onClick={() => onEdit(card)}
            className="p-2.5 rounded-full bg-black/20 hover:bg-black/30 backdrop-blur-md transition"
            aria-label="Izmeni karticu"
          >
            <Edit3 className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-xl w-full mx-auto px-4 pb-safe flex flex-col justify-between gap-5">
        <div className="space-y-5">
          {/* Store Header */}
          <div className="flex items-center gap-4 text-white pt-1">
            <StoreLogo
              storeName={card.storeName}
              storeId={card.storeId}
              customLogo={card.customLogo}
              color={card.color}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/75">
                {card.category}
              </span>
              <h1 className="text-2xl font-bold truncate">{card.storeName}</h1>
              {card.ownerName && (
                <p className="text-sm text-white/85 truncate">{card.ownerName}</p>
              )}
            </div>
          </div>

          {/* Barcode or Dynamic Notice */}
          {card.isDynamic ? (
            <div className="rounded-3xl bg-white text-slate-900 p-6 shadow-xl space-y-4">
              <div className="space-y-1.5">
                <h2 className="text-base font-bold">Dinamički program lojalnosti</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Ova prodavnica koristi dinamički QR kod koji se periodično menja u zvaničnoj aplikaciji. Da biste izbegli zastareli kod na kasi, otvorite zvaničnu aplikaciju ili sajt prodavnice.
                </p>
              </div>
              {card.officialUrl && (
                <a
                  href={card.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white py-3.5 px-5 text-sm font-semibold shadow-sm transition"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Otvori zvanični sajt / aplikaciju</span>
                </a>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setZoomed((z) => !z)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setZoomed((z) => !z);
                  }
                }}
                aria-label={zoomed ? 'Umanji bar-kod' : 'Uvećaj bar-kod'}
                className="shadow-xl rounded-3xl cursor-pointer active:scale-[0.99] transition-transform"
              >
                <BarcodeDisplay
                  value={card.cardNumber}
                  format={card.barcodeFormat}
                  zoomed={zoomed}
                  landscape={landscape}
                />
              </div>

              {/* Barcode Action Pills */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-black/25 hover:bg-black/35 text-white py-3 px-3 text-xs font-semibold backdrop-blur-md transition"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span>Kopirano</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Kopiraj broj</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-black/25 hover:bg-black/35 text-white py-3 px-3 text-xs font-semibold backdrop-blur-md transition"
                >
                  {zoomed ? (
                    <>
                      <Minimize2 className="w-4 h-4" />
                      <span>Umanji</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-4 h-4" />
                      <span>Uvećaj kod</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setLandscape(true)}
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-black/25 hover:bg-black/35 text-white py-3 px-3 text-xs font-semibold backdrop-blur-md transition"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>Horizontalno</span>
                </button>
              </div>
            </div>
          )}

          {/* Note */}
          {card.note && (
            <div className="rounded-2xl bg-black/20 backdrop-blur-md p-4 text-white">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">
                Napomena
              </p>
              <p className="mt-1 text-sm text-white/95 whitespace-pre-wrap">{card.note}</p>
            </div>
          )}

          {/* Original Card Photos */}
          {hasPhotos && (
            <button
              type="button"
              onClick={() => setShowPhotos(true)}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-black/20 hover:bg-black/30 text-white py-3.5 px-4 text-sm font-semibold backdrop-blur-md transition"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Prikaži originalnu fotografiju kartice</span>
            </button>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="pt-4 pb-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleExportSingle}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-black/20 hover:bg-black/30 text-white py-3 px-4 text-xs font-semibold backdrop-blur-md transition"
          >
            <Download className="w-4 h-4" />
            <span>Izvezi karticu</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-red-500/85 hover:bg-red-600 text-white py-3 px-4 text-xs font-semibold backdrop-blur-md transition"
          >
            <Trash2 className="w-4 h-4" />
            <span>Obriši karticu</span>
          </button>
        </div>
      </main>

      {/* Landscape Fullscreen Barcode Overlay */}
      {landscape && !card.isDynamic && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setLandscape(false)}
            className="fixed top-4 right-4 z-10 p-3 rounded-full bg-slate-900 text-white shadow-lg"
            aria-label="Zatvori horizontalni prikaz"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="w-full max-w-2xl rotate-90 sm:rotate-0 flex items-center justify-center">
            <BarcodeDisplay
              value={card.cardNumber}
              format={card.barcodeFormat}
              zoomed
              landscape
            />
          </div>
        </div>
      )}

      {/* Original Photos Modal */}
      {showPhotos && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col p-4 overflow-y-auto">
          <div className="pt-safe flex items-center justify-between text-white mb-4">
            <h2 className="font-semibold text-base">Fotografije kartice</h2>
            <button
              type="button"
              onClick={() => setShowPhotos(false)}
              className="p-2 rounded-full bg-white/15"
              aria-label="Zatvori fotografije"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="max-w-lg mx-auto w-full space-y-4 pb-safe">
            {card.frontImage && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-white/75">Prednja strana</p>
                <img
                  src={card.frontImage}
                  alt="Prednja strana kartice"
                  className="w-full rounded-2xl border border-white/10"
                />
              </div>
            )}
            {card.backImage && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-white/75">Zadnja strana</p>
                <img
                  src={card.backImage}
                  alt="Zadnja strana kartice"
                  className="w-full rounded-2xl border border-white/10"
                />
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmDelete}
        title="Brisanje kartice"
        message={`Da li ste sigurni da želite da obrišete karticu „${card.storeName}“? Ova radnja se ne može poništiti.`}
        confirmLabel="Obriši"
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setConfirmDelete(false);
          await onDelete(card.id);
        }}
      />
    </div>
  );
};
