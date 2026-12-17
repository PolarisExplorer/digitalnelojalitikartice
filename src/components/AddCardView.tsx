import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  Image as ImageIcon,
  Plus,
  Search,
  Sparkles,
  Upload,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { CARD_COLORS, STORE_CATALOG, STORE_CATEGORIES } from '../data/stores';
import type {
  BarcodeFormat,
  LoyaltyCard,
  StoreCategory,
  StoreTemplate
} from '../types/card';
import { SUPPORTED_FORMATS, validateBarcodeValue } from '../utils/barcode';
import { decodeBarcodeFromFile } from '../utils/scanner';
import { compressImageFile } from '../utils/image';
import { CameraScanner } from './CameraScanner';
import { StoreLogo } from './StoreLogo';

interface AddCardViewProps {
  editingCard?: LoyaltyCard | null;
  onSave: (
    data: Omit<LoyaltyCard, 'id' | 'sortOrder' | 'usageCount' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onCancel: () => void;
}

export const AddCardView: React.FC<AddCardViewProps> = ({
  editingCard,
  onSave,
  onCancel
}) => {
  const [step, setStep] = useState<'catalog' | 'form'>(editingCard ? 'form' : 'catalog');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<StoreTemplate | null>(null);

  // Form state
  const [storeId, setStoreId] = useState<string | undefined>(editingCard?.storeId);
  const [storeName, setStoreName] = useState(editingCard?.storeName ?? '');
  const [cardNumber, setCardNumber] = useState(editingCard?.cardNumber ?? '');
  const [barcodeFormat, setBarcodeFormat] = useState<BarcodeFormat>(
    editingCard?.barcodeFormat ?? 'EAN-13'
  );
  const [ownerName, setOwnerName] = useState(editingCard?.ownerName ?? '');
  const [note, setNote] = useState(editingCard?.note ?? '');
  const [category, setCategory] = useState<StoreCategory>(
    editingCard?.category ?? 'Supermarketi'
  );
  const [color, setColor] = useState(editingCard?.color ?? CARD_COLORS[0].hex);
  const [customLogo, setCustomLogo] = useState<string | undefined>(editingCard?.customLogo);
  const [frontImage, setFrontImage] = useState<string | undefined>(editingCard?.frontImage);
  const [backImage, setBackImage] = useState<string | undefined>(editingCard?.backImage);
  const [isDynamic, setIsDynamic] = useState<boolean>(Boolean(editingCard?.isDynamic));
  const [officialUrl, setOfficialUrl] = useState<string>(editingCard?.officialUrl ?? '');

  const [showScanner, setShowScanner] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const galleryScanInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const frontInputRef = useRef<HTMLInputElement | null>(null);
  const backInputRef = useRef<HTMLInputElement | null>(null);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return STORE_CATALOG;
    return STORE_CATALOG.filter(
      (s) => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
    );
  }, [catalogSearch]);

  const handleSelectStore = (store: StoreTemplate) => {
    setSelectedTemplate(store);
    setStoreId(store.id);
    setStoreName(store.name);
    setCategory(store.category);
    setColor(store.color);
    setBarcodeFormat(store.defaultFormat);
    setIsDynamic(Boolean(store.isDynamic));
    setOfficialUrl(store.officialUrl ?? '');
    setStep('form');
  };

  const handleSelectCustom = () => {
    setSelectedTemplate(null);
    setStoreId(undefined);
    setStoreName('');
    setCategory('Ostalo');
    setColor(CARD_COLORS[0].hex);
    setBarcodeFormat('Code 128');
    setIsDynamic(false);
    setOfficialUrl('');
    setStep('form');
  };

  const handleGalleryDecode = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setStatusMessage(null);
    try {
      const result = await decodeBarcodeFromFile(file);
      setCardNumber(result.text);
      setBarcodeFormat(result.format);
      setIsDynamic(false);
      setStatusMessage({
        type: 'success',
        text: `Kod uspešno očitan (${result.format}): ${result.text}`
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Na izabranoj slici nije pronađen čitljiv bar-kod ili QR kod. Pokušajte jasniju sliku ili ručni unos.'
      });
    }
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string | undefined) => void,
    maxDim = 1200
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, maxDim);
      setter(dataUrl);
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Nije moguće obraditi izabranu sliku.'
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!storeName.trim()) {
      setStatusMessage({ type: 'error', text: 'Unesite naziv prodavnice.' });
      return;
    }

    if (!isDynamic) {
      const validationError = validateBarcodeValue(cardNumber, barcodeFormat);
      if (validationError) {
        setStatusMessage({ type: 'error', text: validationError });
        return;
      }
    }

    setSaving(true);
    try {
      await onSave({
        storeId,
        storeName: storeName.trim(),
        cardNumber: isDynamic ? cardNumber.trim() : cardNumber,
        barcodeFormat,
        ownerName: ownerName.trim() || undefined,
        note: note.trim() || undefined,
        category,
        color,
        customLogo,
        frontImage,
        backImage,
        isFavorite: editingCard?.isFavorite ?? false,
        isDynamic,
        officialUrl: officialUrl.trim() || undefined
      });
    } finally {
      setSaving(false);
    }
  };

  if (step === 'catalog') {
    return (
      <div className="max-w-3xl mx-auto px-4 pt-safe pb-nav-safe">
        <header className="pt-2 pb-4 flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2 -ml-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
            aria-label="Nazad"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Izaberi prodavnicu
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Izaberite iz kataloga ili kreirajte prilagođenu karticu
            </p>
          </div>
        </header>

        <div className="relative mb-4">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={catalogSearch}
            onChange={(e) => setCatalogSearch(e.target.value)}
            placeholder="Pretraži prodavnice..."
            className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 pl-10 pr-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        {/* Custom Card CTA */}
        <button
          type="button"
          onClick={handleSelectCustom}
          className="w-full mb-5 flex items-center gap-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/80 p-4 text-left hover:bg-blue-100/70 dark:hover:bg-blue-950/80 transition"
        >
          <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-blue-900 dark:text-blue-100">
              Prilagođena kartica
            </p>
            <p className="text-xs text-blue-700/80 dark:text-blue-300/80 mt-0.5">
              Prodavnica nije na listi? Kreirajte sopstvenu karticu sa logotipom i bojom.
            </p>
          </div>
          <Plus className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
        </button>

        {/* Store list */}
        <div className="space-y-2">
          {filteredCatalog.map((store) => (
            <button
              key={store.id}
              type="button"
              onClick={() => handleSelectStore(store)}
              className="w-full flex items-center gap-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 text-left hover:shadow-md active:scale-[0.99] transition"
            >
              <StoreLogo storeName={store.name} storeId={store.id} color={store.color} size="md" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                    {store.name}
                  </span>
                  {store.isDynamic && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-2 py-0.5 text-[10px] font-semibold">
                      Dinamički QR
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {store.category} • {store.defaultFormat}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 pt-safe pb-nav-safe">
      {showScanner && (
        <CameraScanner
          onScan={(res) => {
            setCardNumber(res.text);
            setBarcodeFormat(res.format);
            setIsDynamic(false);
            setShowScanner(false);
            setStatusMessage({
              type: 'success',
              text: `Skenirano (${res.format}): ${res.text}`
            });
          }}
          onClose={() => setShowScanner(false)}
        />
      )}

      <header className="pt-2 pb-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => (editingCard ? onCancel() : setStep('catalog'))}
          className="p-2 -ml-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
          aria-label="Nazad"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {editingCard ? 'Izmeni karticu' : 'Nova kartica'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Skenirajte kod ili unesite podatke ručno
          </p>
        </div>
      </header>

      {/* Dynamic QR Warning Banner */}
      {selectedTemplate?.isDynamic && (
        <div className="mb-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Napomena o dinamičkom programu lojalnosti</p>
              <p className="mt-1">{selectedTemplate.dynamicNote}</p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Scan / Gallery Buttons */}
      {!isDynamic && (
        <div className="grid grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            onClick={() => setShowScanner(true)}
            className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3.5 px-4 text-sm font-semibold shadow-sm active:scale-[0.98] transition"
          >
            <Camera className="w-4 h-4" />
            <span>Skeniraj kamerom</span>
          </button>

          <button
            type="button"
            onClick={() => galleryScanInputRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white py-3.5 px-4 text-sm font-semibold shadow-xs active:scale-[0.98] transition"
          >
            <ImageIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Iz galerije</span>
          </button>
          <input
            ref={galleryScanInputRef}
            type="file"
            accept="image/*"
            onChange={handleGalleryDecode}
            className="hidden"
          />
        </div>
      )}

      {statusMessage && (
        <div
          className={`mb-4 rounded-2xl p-3.5 text-xs font-medium flex items-center gap-2 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
              : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Card Preview */}
        <div
          style={{
            backgroundColor: color,
            backgroundImage:
              'linear-gradient(145deg, rgba(255,255,255,0.18) 0%, rgba(0,0,0,0.22) 100%)'
          }}
          className="rounded-3xl p-5 text-white shadow-md flex items-center gap-4"
        >
          <StoreLogo
            storeName={storeName || 'Kartica'}
            storeId={storeId}
            customLogo={customLogo}
            color={color}
            size="lg"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-wider text-white/75 font-semibold">
              {category}
            </p>
            <h2 className="text-xl font-bold truncate mt-0.5">
              {storeName || 'Naziv prodavnice'}
            </h2>
            {ownerName && (
              <p className="text-xs text-white/85 truncate mt-0.5">{ownerName}</p>
            )}
          </div>
        </div>

        {/* Store Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Naziv prodavnice *
          </label>
          <input
            type="text"
            required
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            placeholder="npr. Super Kartica"
            className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        {/* Dynamic shortcut toggle */}
        <label className="flex items-center justify-between gap-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 cursor-pointer">
          <div>
            <span className="text-sm font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
              <ExternalLink className="w-4 h-4 text-amber-500" />
              Dinamički QR / prečica ka aplikaciji
            </span>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Za prodavnice čiji se QR kod menja (npr. Lidl Plus)
            </p>
          </div>
          <input
            type="checkbox"
            checked={isDynamic}
            onChange={(e) => setIsDynamic(e.target.checked)}
            className="w-5 h-5 accent-blue-600 rounded"
          />
        </label>

        {isDynamic ? (
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Link ka zvaničnom sajtu / aplikaciji
            </label>
            <input
              type="url"
              value={officialUrl}
              onChange={(e) => setOfficialUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Broj kartice *
              </label>
              <input
                type="text"
                required={!isDynamic}
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="Unesite tačan broj sa kartice"
                className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Format bar-koda
              </label>
              <select
                value={barcodeFormat}
                onChange={(e) => setBarcodeFormat(e.target.value as BarcodeFormat)}
                className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              >
                {SUPPORTED_FORMATS.map((fmt) => (
                  <option key={fmt.value} value={fmt.value}>
                    {fmt.label} — {fmt.hint}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Ime vlasnika kartice
            </label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="npr. Marko, Ana..."
              className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Kategorija
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as StoreCategory)}
              className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            >
              {STORE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Color picker */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Boja kartice
          </label>
          <div className="flex flex-wrap gap-2.5">
            {CARD_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setColor(c.hex)}
                title={c.name}
                style={{ backgroundColor: c.hex }}
                className={`w-8 h-8 rounded-full transition flex items-center justify-center ${
                  color.toLowerCase() === c.hex.toLowerCase()
                    ? 'ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-slate-950 scale-110'
                    : 'opacity-85 hover:opacity-100'
                }`}
              >
                {color.toLowerCase() === c.hex.toLowerCase() && (
                  <Check className="w-4 h-4 text-white" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Napomena
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Opciona napomena (npr. PIN, pogodnosti...)"
            className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        {/* Custom Logo & Front/Back Card Photos */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => logoInputRef.current?.click()}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-3 text-center hover:border-blue-500 transition"
          >
            <Upload className="w-4 h-4 mx-auto text-slate-400" />
            <span className="block mt-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {customLogo ? 'Promeni logo' : 'Dodaj logo'}
            </span>
          </button>
          <input
            ref={logoInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleImageUpload(e, setCustomLogo, 400)}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => frontInputRef.current?.click()}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-3 text-center hover:border-blue-500 transition"
          >
            <ImageIcon className="w-4 h-4 mx-auto text-slate-400" />
            <span className="block mt-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {frontImage ? 'Prednja ✓' : 'Prednja strana'}
            </span>
          </button>
          <input
            ref={frontInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleImageUpload(e, setFrontImage)}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => backInputRef.current?.click()}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-3 text-center hover:border-blue-500 transition"
          >
            <ImageIcon className="w-4 h-4 mx-auto text-slate-400" />
            <span className="block mt-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {backImage ? 'Zadnja ✓' : 'Zadnja strana'}
            </span>
          </button>
          <input
            ref={backInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleImageUpload(e, setBackImage)}
            className="hidden"
          />
        </div>

        {/* Submit */}
        <div className="pt-2 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800 py-3.5 text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            Otkaži
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-[2] rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-3.5 text-sm font-semibold shadow-md active:scale-[0.98] transition"
          >
            {saving ? 'Čuvanje...' : editingCard ? 'Sačuvaj izmene' : 'Sačuvaj karticu'}
          </button>
        </div>
      </form>
    </div>
  );
};
