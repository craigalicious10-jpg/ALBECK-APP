import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { CartEntry, CustomerDetails, ShopConfig } from '../types';
import {
  buildOrderMessage,
  buildWhatsAppUrl,
  formatKes,
  isValidPhone,
  normalizeKenyanPhone,
} from '../utils/whatsapp';

interface OrderSheetProps {
  open: boolean;
  onClose: () => void;
  shop: ShopConfig;
  items: CartEntry[];
  customer: CustomerDetails;
  onCustomerChange: (next: CustomerDetails) => void;
  onUpdateQty: (partId: string, delta: number) => void;
  onClearCart: () => void;
  focusNotesOnOpen?: boolean;
}

export function OrderSheet({
  open,
  onClose,
  shop,
  items,
  customer,
  onCustomerChange,
  onUpdateQty,
  onClearCart,
  focusNotesOnOpen = false,
}: OrderSheetProps) {
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [sentNotice, setSentNotice] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const bikeRef = useRef<HTMLInputElement>(null);
  const placeRef = useRef<HTMLInputElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);

  const totalItems = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, entry) => sum + entry.part.price * entry.quantity, 0),
    [items]
  );

  const normalizedPhone = useMemo(
    () => normalizeKenyanPhone(customer.phone),
    [customer.phone]
  );

  const messageText = useMemo(
    () => buildOrderMessage(shop, items, customer),
    [shop, items, customer]
  );

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(shop.whatsappNumber, messageText),
    [shop.whatsappNumber, messageText]
  );

  const firstIssue = useMemo<{ message: string; field?: 'name' | 'phone' | 'bike' | 'place' | 'notes' } | null>(() => {
    if (items.length === 0 && !customer.notes.trim()) {
      return { message: 'Add at least one part, or write the part you need in Notes.', field: 'notes' };
    }
    if (!customer.name.trim()) {
      return { message: 'Please enter your name.', field: 'name' };
    }
    if (!isValidPhone(customer.phone)) {
      return { message: 'Please enter a valid phone number (e.g. 0712 345 678).', field: 'phone' };
    }
    if (!customer.bike.trim()) {
      return { message: 'Please enter your bike model.', field: 'bike' };
    }
    if (customer.fulfillment === 'delivery' && !customer.deliveryPlace.trim()) {
      return { message: 'Please enter your delivery place or landmark.', field: 'place' };
    }
    return null;
  }, [items.length, customer]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    if (focusNotesOnOpen) {
      window.setTimeout(() => {
        notesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        notesRef.current?.focus();
      }, 150);
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, focusNotesOnOpen]);

  useEffect(() => {
    if (validationError && !firstIssue) {
      setValidationError(null);
    }
  }, [validationError, firstIssue]);

  useEffect(() => {
    if (!open) {
      setSentNotice(false);
      setValidationError(null);
    }
  }, [open]);

  if (!open) return null;

  const focusField = (field?: 'name' | 'phone' | 'bike' | 'place' | 'notes') => {
    const map = {
      name: nameRef,
      phone: phoneRef,
      bike: bikeRef,
      place: placeRef,
      notes: notesRef,
    };
    const target = field ? map[field]?.current : null;
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.focus();
    }
  };

  const handleBlockedSend = () => {
    if (firstIssue) {
      setValidationError(firstIssue.message);
      focusField(firstIssue.field);
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
    } catch {
      // Fallback for restricted iframe clipboard permissions
      const textarea = document.createElement('textarea');
      textarea.value = messageText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } catch {
        setShowPreview(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
    window.setTimeout(() => setCopied(false), 2600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Review your order"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-neutral-950/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Bottom Sheet (mobile) / Slide-over Panel (desktop) */}
      <div className="relative z-10 w-full sm:max-w-[460px] max-h-[92dvh] sm:max-h-full flex flex-col bg-white dark:bg-[#14171d] text-neutral-900 dark:text-neutral-100 rounded-t-2xl sm:rounded-t-none sm:rounded-l-2xl shadow-2xl border-t sm:border-t-0 sm:border-l border-neutral-200 dark:border-neutral-800">
        {/* Grab handle on mobile */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1 rounded-full bg-neutral-300 dark:bg-neutral-700" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight leading-none">
              Review Order
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 tabular-nums">
              {totalItems} {totalItems === 1 ? 'item' : 'items'} · {formatKes(totalPrice, shop.currency)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order drawer"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-6">
          {/* Items Section */}
          <section aria-label="Selected parts">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Selected parts
              </h3>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-medium text-neutral-500 hover:text-[#c81e1e] dark:text-neutral-400 dark:hover:text-[#f87171] inline-flex items-center gap-1 min-h-[32px] px-1 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear all
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <div className="py-5 px-4 rounded-xl bg-neutral-100 dark:bg-neutral-900/70 text-center">
                <ShoppingBag className="w-6 h-6 mx-auto text-neutral-400 dark:text-neutral-500 mb-2" />
                <p className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                  No parts selected yet
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                  Close this panel to pick parts, or write what you need in Notes below.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
                {items.map(({ part, quantity }) => (
                  <li key={part.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                        {part.name}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums mt-0.5">
                        {formatKes(part.price, shop.currency)} each ·{' '}
                        <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                          {formatKes(part.price * quantity, shop.currency)}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center shrink-0 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(part.id, -1)}
                        aria-label={`Decrease quantity of ${part.name}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 rounded-l-lg transition-colors cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-7 text-center text-sm font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(part.id, 1)}
                        aria-label={`Increase quantity of ${part.name}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 rounded-r-lg transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {items.length > 0 && (
              <div className="flex items-center justify-between pt-3 text-base font-bold">
                <span>Total</span>
                <span className="tabular-nums text-[#c81e1e] dark:text-[#facc15]">
                  {formatKes(totalPrice, shop.currency)}
                </span>
              </div>
            )}
          </section>

          {/* Customer Details Form */}
          <section aria-label="Your details" className="space-y-4">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Your details
            </h3>

            <div>
              <label
                htmlFor="customer-name"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Full name <span className="text-[#c81e1e] dark:text-[#f87171]">*</span>
              </label>
              <input
                ref={nameRef}
                id="customer-name"
                type="text"
                autoComplete="name"
                value={customer.name}
                onChange={(e) => onCustomerChange({ ...customer, name: e.target.value })}
                placeholder="e.g. Peter Kamau"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#c81e1e] dark:focus:ring-[#facc15]"
              />
            </div>

            <div>
              <label
                htmlFor="customer-phone"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Phone number <span className="text-[#c81e1e] dark:text-[#f87171]">*</span>
              </label>
              <input
                ref={phoneRef}
                id="customer-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={customer.phone}
                onChange={(e) => onCustomerChange({ ...customer, phone: e.target.value })}
                placeholder="e.g. 0712 345 678"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#c81e1e] dark:focus:ring-[#facc15] tabular-nums"
              />
              {normalizedPhone && (
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1.5 tabular-nums">
                  Tap-to-chat link included: <span className="font-medium text-neutral-700 dark:text-neutral-200">wa.me/{normalizedPhone}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="customer-bike"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Bike model <span className="text-[#c81e1e] dark:text-[#f87171]">*</span>
              </label>
              <input
                ref={bikeRef}
                id="customer-bike"
                type="text"
                value={customer.bike}
                onChange={(e) => onCustomerChange({ ...customer, bike: e.target.value })}
                placeholder="e.g. Boxer BM150, TVS HLX 125"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#c81e1e] dark:focus:ring-[#facc15]"
              />
            </div>

            {/* Pick-up or Delivery */}
            <div>
              <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Pick-up or delivery
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => onCustomerChange({ ...customer, fulfillment: 'pickup' })}
                  className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    customer.fulfillment === 'pickup'
                      ? 'bg-[#c81e1e] text-white shadow-sm'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800'
                  }`}
                >
                  Pick-up at shop
                </button>
                <button
                  type="button"
                  onClick={() => onCustomerChange({ ...customer, fulfillment: 'delivery' })}
                  className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    customer.fulfillment === 'delivery'
                      ? 'bg-[#c81e1e] text-white shadow-sm'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800'
                  }`}
                >
                  Delivery
                </button>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1.5">
                {customer.fulfillment === 'pickup' ? shop.pickupNote : shop.deliveryNote}
              </p>
            </div>

            {customer.fulfillment === 'delivery' && (
              <div>
                <label
                  htmlFor="delivery-place"
                  className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
                >
                  Delivery place / landmark <span className="text-[#c81e1e] dark:text-[#f87171]">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={placeRef}
                    id="delivery-place"
                    type="text"
                    value={customer.deliveryPlace}
                    onChange={(e) => onCustomerChange({ ...customer, deliveryPlace: e.target.value })}
                    placeholder="e.g. Stage 18, near Total petrol station"
                    className="w-full min-h-[44px] pl-9 pr-3.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#c81e1e] dark:focus:ring-[#facc15]"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="order-notes"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                Notes (optional)
              </label>
              <textarea
                ref={notesRef}
                id="order-notes"
                rows={3}
                value={customer.notes}
                onChange={(e) => onCustomerChange({ ...customer, notes: e.target.value })}
                placeholder="Ask for a part not on the list, preferred brand, or pickup time."
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#c81e1e] dark:focus:ring-[#facc15] resize-none"
              />
            </div>
          </section>

          {/* Expandable Message Preview */}
          <section className="pt-1 border-t border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="w-full min-h-[44px] flex items-center justify-between text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <span>Preview WhatsApp message</span>
              {showPreview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showPreview && (
              <pre className="mt-1 mb-2 p-3 rounded-xl bg-neutral-100 dark:bg-neutral-900 text-xs text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap break-words font-sans leading-relaxed border border-neutral-200 dark:border-neutral-800">
                {messageText}
              </pre>
            )}
          </section>
        </div>

        {/* Sticky Sheet Footer Actions */}
        <div className="px-4 sm:px-6 pt-3 pb-safe border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#14171d] shrink-0 space-y-2.5">
          {validationError && (
            <p
              role="alert"
              className="text-xs font-medium text-[#9f1212] dark:text-[#fca5a5] bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2"
            >
              {validationError}
            </p>
          )}

          {sentNotice && (
            <p className="text-xs font-medium text-neutral-700 dark:text-neutral-200 bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700/50 rounded-lg px-3 py-2">
              WhatsApp opened with your order ready to send. Tap Copy order text below if it did not open.
            </p>
          )}

          {firstIssue ? (
            <button
              type="button"
              onClick={handleBlockedSend}
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#c81e1e] hover:bg-[#9f1212] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer"
            >
              <MessageCircle className="w-5 h-5" />
              Send order on WhatsApp
            </button>
          ) : (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setSentNotice(true)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#c81e1e] hover:bg-[#9f1212] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
            >
              <MessageCircle className="w-5 h-5" />
              Send order on WhatsApp
            </a>
          )}

          <button
            type="button"
            onClick={handleCopyText}
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#facc15] hover:bg-[#eab308] text-neutral-950 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                Order text copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy order text
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
