import { useEffect, useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { ALL_CATEGORIES, PartCategory, PartItem } from '../types';

interface AddPartModalProps {
  open: boolean;
  onClose: () => void;
  onAddPart: (part: PartItem) => void;
  currency: string;
}

export function AddPartModal({ open, onClose, onAddPart, currency }: AddPartModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<PartCategory>('Brakes');
  const [fits, setFits] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('piece');
  const [error, setError] = useState<string | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const fitsRef = useRef<HTMLInputElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    window.setTimeout(() => {
      nameRef.current?.focus();
    }, 100);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setError(null);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanFits = fits.trim();
    const numericPrice = Number(price.replace(/,/g, '').trim());

    if (!cleanName) {
      setError('Please enter the part name.');
      nameRef.current?.focus();
      return;
    }
    if (!cleanFits) {
      setError('Please enter which bikes this part fits.');
      fitsRef.current?.focus();
      return;
    }
    if (!price.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError(`Please enter a valid price in ${currency}.`);
      priceRef.current?.focus();
      return;
    }

    const newPart: PartItem = {
      id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      category,
      fits: cleanFits,
      price: Math.round(numericPrice),
      unit: unit.trim() || undefined,
    };

    onAddPart(newPart);

    // Reset form for next entry
    setName('');
    setFits('');
    setPrice('');
    setUnit('piece');
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Add new part"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-neutral-950/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal / Mobile Bottom Sheet */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative z-10 w-full sm:max-w-md max-h-[92dvh] flex flex-col bg-white dark:bg-[#14171d] text-neutral-900 dark:text-neutral-100 rounded-t-2xl sm:rounded-2xl shadow-2xl border-t sm:border border-neutral-200 dark:border-neutral-800"
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1 rounded-full bg-neutral-300 dark:bg-neutral-700" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight leading-none">
              Add New Part
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Saved on this device for your catalog right away.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add part form"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
          <div>
            <label
              htmlFor="new-part-name"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
            >
              Part name <span className="text-[#c81e1e] dark:text-[#f87171]">*</span>
            </label>
            <input
              ref={nameRef}
              id="new-part-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Speedometer Cable"
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#c81e1e] dark:focus:ring-[#facc15]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Category <span className="text-[#c81e1e] dark:text-[#f87171]">*</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ALL_CATEGORIES.map((cat) => {
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      selected
                        ? 'bg-[#c81e1e] text-white'
                        : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 hover:border-[#c81e1e]/50 dark:hover:border-[#facc15]/60'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="new-part-fits"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
            >
              Fits which bikes <span className="text-[#c81e1e] dark:text-[#f87171]">*</span>
            </label>
            <input
              ref={fitsRef}
              id="new-part-fits"
              type="text"
              value={fits}
              onChange={(e) => {
                setFits(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Boxer BM150, TVS HLX 125"
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#c81e1e] dark:focus:ring-[#facc15]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="new-part-price"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Price ({currency}) <span className="text-[#c81e1e] dark:text-[#f87171]">*</span>
              </label>
              <input
                ref={priceRef}
                id="new-part-price"
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. 450"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#c81e1e] dark:focus:ring-[#facc15] tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="new-part-unit"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Unit (optional)
              </label>
              <input
                id="new-part-unit"
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="piece, set, pair..."
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#c81e1e] dark:focus:ring-[#facc15]"
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-[#9f1212] dark:text-[#fca5a5] bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2"
            >
              {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 pt-3 pb-safe border-t border-neutral-200 dark:border-neutral-800 shrink-0 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#c81e1e] hover:bg-[#9f1212] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors active:scale-[0.99] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add part
          </button>
        </div>
      </form>
    </div>
  );
}
