import { useEffect, useMemo, useState } from 'react';
import {
  MessageCircle,
  Minus,
  Moon,
  Plus,
  Search,
  ShoppingBag,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  CartEntry,
  CustomerDetails,
  PartCategory,
  PartItem,
  ShopConfig,
} from './types';
import { OrderSheet } from './components/OrderSheet';
import { AddPartModal } from './components/AddPartModal';
import { formatKes, normalizeKenyanPhone } from './utils/whatsapp';
import heroWorkshopImg from './assets/images/hero_workshop_1797687868179.jpg';

// =============================================================================
// EDIT YOUR SHOP DETAILS, WHATSAPP NUMBER, AND PARTS PRICES HERE
// Update any price, bike fitment, or add/remove items right below.
// =============================================================================

const SHOP_CONFIG: ShopConfig = {
  name: 'Albeck Enterprise',
  tagline: 'Quality motorcycle spares ready for pick-up or delivery.',
  whatsappNumber: '254717792030', // Format: 2547XXXXXXXX (no + or spaces)
  currency: 'KES',
  pickupNote: 'Pay when you collect your parts at the shop.',
  deliveryNote: 'Share a stage, street, or nearby landmark for faster rider dispatch.',
  hours: 'Mon – Sat, 8:00 AM – 6:30 PM',
};

const PARTS_CATALOG: PartItem[] = [
  // Brakes
  {
    id: 'brk-01',
    name: 'Front Disc Brake Pads',
    category: 'Brakes',
    fits: 'Bajaj Boxer BM150, Pulsar 150, TVS HLX 150',
    price: 450,
    unit: 'set',
  },
  {
    id: 'brk-02',
    name: 'Rear Brake Shoes (Heavy Duty)',
    category: 'Brakes',
    fits: 'Boxer BM100/125/150, TVS Star, Skygo 125',
    price: 550,
    unit: 'set',
  },
  {
    id: 'brk-03',
    name: 'Front Brake Disc Rotor',
    category: 'Brakes',
    fits: 'Bajaj Pulsar 150/180, Kibo K150, Captain',
    price: 2200,
    unit: 'piece',
  },
  {
    id: 'brk-04',
    name: 'Front Brake Cable',
    category: 'Brakes',
    fits: 'Honda Ace 125, Boxer BM125, TVS HLX 125',
    price: 350,
    unit: 'piece',
  },

  // Drive
  {
    id: 'drv-01',
    name: '428H Heavy-Duty Chain & Sprocket Kit',
    category: 'Drive',
    fits: 'Bajaj Boxer BM150, TVS HLX 150',
    price: 1850,
    unit: 'kit',
  },
  {
    id: 'drv-02',
    name: 'Drive Chain 428H (122 Links)',
    category: 'Drive',
    fits: 'Honda CG125, Skygo, Haojue, Boxer BM125',
    price: 950,
    unit: 'piece',
  },
  {
    id: 'drv-03',
    name: 'Clutch Cable',
    category: 'Drive',
    fits: 'Boxer BM150, TVS HLX 125/150, Captain',
    price: 350,
    unit: 'piece',
  },
  {
    id: 'drv-04',
    name: 'Rear Hub Cush Drive Rubbers',
    category: 'Drive',
    fits: 'Boxer BM100/125/150, TVS HLX 125',
    price: 300,
    unit: 'set of 4',
  },

  // Engine
  {
    id: 'eng-01',
    name: 'Piston & Rings Kit (STD)',
    category: 'Engine',
    fits: 'Bajaj Boxer BM150, Discover 150',
    price: 1950,
    unit: 'kit',
  },
  {
    id: 'eng-02',
    name: 'Clutch Plate Set',
    category: 'Engine',
    fits: 'TVS HLX 125/150, Boxer BM150',
    price: 850,
    unit: 'set',
  },
  {
    id: 'eng-03',
    name: 'NGK Spark Plug (D8EA)',
    category: 'Engine',
    fits: 'Boxer, Honda CG125, Skygo, Captain, Kibo',
    price: 300,
    unit: 'piece',
  },
  {
    id: 'eng-04',
    name: 'Foam Air Filter Element',
    category: 'Engine',
    fits: 'Boxer BM125/150, TVS HLX 125/150',
    price: 350,
    unit: 'piece',
  },

  // Oils
  {
    id: 'oil-01',
    name: '4T Engine Oil 20W-50 (1L)',
    category: 'Oils',
    fits: 'All 4-stroke commuter & boda-boda bikes',
    price: 750,
    unit: '1 litre',
  },
  {
    id: 'oil-02',
    name: '4T Semi-Synthetic Oil 10W-40 (1L)',
    category: 'Oils',
    fits: 'Pulsar, Kibo, Honda, TVS, Boxer',
    price: 1150,
    unit: '1 litre',
  },
  {
    id: 'oil-03',
    name: 'Chain Lube Spray (250ml)',
    category: 'Oils',
    fits: 'All standard & O-ring drive chains',
    price: 550,
    unit: 'can',
  },

  // Electrical
  {
    id: 'elc-01',
    name: '12V 5Ah Maintenance-Free Battery',
    category: 'Electrical',
    fits: 'Boxer BM150, TVS HLX, Honda Ace, Skygo',
    price: 2100,
    unit: 'piece',
  },
  {
    id: 'elc-02',
    name: 'LED Headlight Bulb (H4)',
    category: 'Electrical',
    fits: 'Universal 12V motorcycles',
    price: 850,
    unit: 'piece',
  },
  {
    id: 'elc-03',
    name: 'Starter Relay Solenoid',
    category: 'Electrical',
    fits: 'Bajaj Boxer, TVS HLX 125/150, Captain',
    price: 650,
    unit: 'piece',
  },
  {
    id: 'elc-04',
    name: 'Rectifier / Regulator Unit',
    category: 'Electrical',
    fits: 'Boxer BM125/150, Honda CG125',
    price: 900,
    unit: 'piece',
  },

  // Tyres
  {
    id: 'tyr-01',
    name: 'Rear Tyre 3.00-17 Heavy Duty',
    category: 'Tyres',
    fits: 'Bajaj Boxer BM100/125/150, TVS HLX',
    price: 2950,
    unit: 'piece',
  },
  {
    id: 'tyr-02',
    name: 'Front Tyre 2.75-17 All-Weather',
    category: 'Tyres',
    fits: 'Boxer BM125/150, Skygo, Honda Ace',
    price: 2550,
    unit: 'piece',
  },
  {
    id: 'tyr-03',
    name: 'Inner Tube 3.00-17 / 2.75-17',
    category: 'Tyres',
    fits: '17-inch commuter motorcycle wheels',
    price: 500,
    unit: 'piece',
  },

  // Body
  {
    id: 'bdy-01',
    name: 'Side Mirror Pair (10mm Thread)',
    category: 'Body',
    fits: 'Boxer, TVS HLX, Honda, Skygo, Haojue',
    price: 550,
    unit: 'pair',
  },
  {
    id: 'bdy-02',
    name: 'Front Mudguard (Heavy Plastic)',
    category: 'Body',
    fits: 'Bajaj Boxer BM150, TVS HLX 125',
    price: 950,
    unit: 'piece',
  },
  {
    id: 'bdy-03',
    name: 'Pair of Footrest Rubbers',
    category: 'Body',
    fits: 'Boxer BM100/125/150, TVS HLX',
    price: 300,
    unit: 'pair',
  },
];

// =============================================================================
// END OF EDITABLE SHOP CONFIGURATION
// =============================================================================

const HERO_IMAGE = heroWorkshopImg;
const CART_STORAGE_KEY = 'albeck_cart_v1';
const CUSTOMER_STORAGE_KEY = 'albeck_customer_v1';
const CUSTOM_PARTS_STORAGE_KEY = 'albeck_custom_parts_v1';
const THEME_STORAGE_KEY = 'albeck_theme';

const DEFAULT_CUSTOMER: CustomerDetails = {
  name: '',
  phone: '',
  bike: '',
  fulfillment: 'pickup',
  deliveryPlace: '',
  notes: '',
};

function readInitialDark(): boolean {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

function readInitialCustomParts(): PartItem[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PARTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validCategories = new Set<string>(ALL_CATEGORIES);
    return parsed.filter(
      (item): item is PartItem =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.fits === 'string' &&
        typeof item.price === 'number' &&
        item.price > 0 &&
        validCategories.has(item.category)
    );
  } catch {
    return [];
  }
}

function readInitialCart(customParts: PartItem[]): Record<string, number> {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    const validIds = new Set([...PARTS_CATALOG, ...customParts].map((p) => p.id));
    const cleaned: Record<string, number> = {};
    for (const [id, qty] of Object.entries(parsed)) {
      if (validIds.has(id) && typeof qty === 'number' && qty > 0) {
        cleaned[id] = Math.floor(qty);
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

function readInitialCustomer(): CustomerDetails {
  try {
    const raw = localStorage.getItem(CUSTOMER_STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOMER;
    const parsed = JSON.parse(raw) as Partial<CustomerDetails>;
    return {
      ...DEFAULT_CUSTOMER,
      ...parsed,
      fulfillment: parsed.fulfillment === 'delivery' ? 'delivery' : 'pickup',
    };
  } catch {
    return DEFAULT_CUSTOMER;
  }
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(readInitialDark);
  const [activeCategory, setActiveCategory] = useState<'All' | PartCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [customParts, setCustomParts] = useState<PartItem[]>(readInitialCustomParts);
  const [cart, setCart] = useState<Record<string, number>>(() =>
    readInitialCart(readInitialCustomParts())
  );
  const [customer, setCustomer] = useState<CustomerDetails>(readInitialCustomer);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addedBanner, setAddedBanner] = useState<string | null>(null);
  const [focusNotes, setFocusNotes] = useState(false);
  const [heroError, setHeroError] = useState(false);

  const customPartIds = useMemo(
    () => new Set(customParts.map((part) => part.id)),
    [customParts]
  );

  const allParts = useMemo(
    () => [...customParts, ...PARTS_CATALOG],
    [customParts]
  );

  // Sync Tailwind v4 dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage failures
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_PARTS_STORAGE_KEY, JSON.stringify(customParts));
    } catch {
      // Ignore storage failures
    }
  }, [customParts]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage failures
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customer));
    } catch {
      // Ignore storage failures
    }
  }, [customer]);

  const filteredParts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allParts.filter((part) => {
      if (activeCategory !== 'All' && part.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        part.name.toLowerCase().includes(q) ||
        part.fits.toLowerCase().includes(q) ||
        part.category.toLowerCase().includes(q)
      );
    });
  }, [allParts, activeCategory, searchQuery]);

  const cartEntries: CartEntry[] = useMemo(() => {
    return allParts
      .filter((part) => (cart[part.id] ?? 0) > 0)
      .map((part) => ({
        part,
        quantity: cart[part.id],
      }));
  }, [allParts, cart]);

  const totalItems = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartEntries]
  );

  const totalPrice = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.part.price * entry.quantity, 0),
    [cartEntries]
  );

  const updateQty = (partId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = (prev[partId] ?? 0) + delta;
      const copy = { ...prev };
      if (nextQty <= 0) {
        delete copy[partId];
      } else {
        copy[partId] = nextQty;
      }
      return copy;
    });
  };

  const clearCart = () => {
    setCart({});
  };

  const handleAddPart = (newPart: PartItem) => {
    setCustomParts((prev) => [newPart, ...prev]);
    if (activeCategory !== 'All' && activeCategory !== newPart.category) {
      setActiveCategory(newPart.category);
    }
    setSearchQuery('');
    setAddedBanner(`Added "${newPart.name}" (${formatKes(newPart.price, SHOP_CONFIG.currency)}).`);
    window.setTimeout(() => {
      setAddedBanner((current) =>
        current === `Added "${newPart.name}" (${formatKes(newPart.price, SHOP_CONFIG.currency)}).`
          ? null
          : current
      );
    }, 3500);
  };

  const handleRemoveCustomPart = (partId: string) => {
    setCustomParts((prev) => prev.filter((part) => part.id !== partId));
    setCart((prev) => {
      if (!(partId in prev)) return prev;
      const copy = { ...prev };
      delete copy[partId];
      return copy;
    });
  };

  const openOrderSheet = (shouldFocusNotes = false) => {
    setFocusNotes(shouldFocusNotes);
    setSheetOpen(true);
  };

  const directWhatsAppUrl = `https://wa.me/${normalizeKenyanPhone(
    SHOP_CONFIG.whatsappNumber
  )}?text=${encodeURIComponent(`Hello ${SHOP_CONFIG.name}, I would like to ask about a motorcycle spare part.`)}`;

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 text-neutral-900 dark:bg-[#0f1115] dark:text-neutral-100 transition-colors duration-200">
      {/* Compact Sticky Header (56px height, 3 clean zones) */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 dark:bg-[#0f1115]/95 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c81e1e] rounded"
          >
            <span
              className="w-7 h-7 rounded-md bg-[#c81e1e] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <span className="font-display text-lg font-bold leading-none text-[#facc15]">
                A
              </span>
            </span>
            <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-white leading-none">
              {SHOP_CONFIG.name}
            </span>
          </a>

          {/* Zone 2: Clean Desktop Navigation Links */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-600 dark:text-neutral-300"
            aria-label="Primary"
          >
            <a
              href="#parts"
              className="hover:text-[#c81e1e] dark:hover:text-[#facc15] transition-colors whitespace-nowrap shrink-0"
            >
              Parts
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#c81e1e] dark:hover:text-[#facc15] transition-colors whitespace-nowrap shrink-0"
            >
              How it Works
            </a>
            <a
              href="#contact"
              className="hover:text-[#c81e1e] dark:hover:text-[#facc15] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          {/* Zone 3: Primary Header Utility (Light/Dark Toggle) */}
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="min-h-[44px] min-w-[44px] px-2.5 flex items-center justify-center gap-1.5 rounded-lg text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0 cursor-pointer"
          >
            {darkMode ? (
              <Sun className="w-5 h-5 text-[#facc15]" />
            ) : (
              <Moon className="w-5 h-5 text-neutral-700" />
            )}
            <span className="hidden sm:inline text-xs font-medium whitespace-nowrap">
              {darkMode ? 'Light' : 'Dark'}
            </span>
          </button>
        </div>
      </header>

      <main id="top" className="flex-1 pb-12">
        {/* Compact Hero Banner */}
        <section className="relative overflow-hidden bg-neutral-900">
          {!heroError && (
            <img
              src={HERO_IMAGE}
              alt="Albeck Enterprise motorcycle spare parts shelves and counter"
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-r from-neutral-950/95 via-neutral-950/80 to-neutral-950/45"
            aria-hidden="true"
          />
          {/* Thin brand stripe accent */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#c81e1e] flex" aria-hidden="true">
            <div className="w-1/3 h-full bg-[#facc15]" />
          </div>

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-12 md:py-14">
            <div className="max-w-xl">
              <p className="text-xs sm:text-sm font-medium text-[#facc15] mb-2">
                Pick-up or delivery · Prices in KES
              </p>
              <h1
                className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.05]"
                style={{ textWrap: 'balance' }}
              >
                Order motorcycle spares straight on WhatsApp
              </h1>
              <p className="text-sm sm:text-base text-neutral-200 mt-3 max-w-lg leading-relaxed">
                {SHOP_CONFIG.tagline} Search by part name or bike model, add what you need, and send your order in one tap.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href="#parts"
                  className="min-h-[44px] px-5 rounded-lg bg-[#facc15] hover:bg-[#eab308] text-neutral-950 text-sm font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  Browse parts
                </a>
                <button
                  type="button"
                  onClick={() => openOrderSheet(true)}
                  className="min-h-[44px] px-4 rounded-lg text-white hover:bg-white/10 text-sm font-medium inline-flex items-center justify-center border border-white/25 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Ask for an unlisted part
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Parts Catalog Section */}
        <section id="parts" className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8">
          {/* Search Bar + Add New Part */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-neutral-500 dark:text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search part name or bike model..."
                aria-label="Search spare parts by name or bike model"
                className="w-full min-h-[46px] pl-10 pr-10 rounded-xl bg-white dark:bg-[#171b22] border border-neutral-200 dark:border-neutral-800 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 dark:placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#c81e1e] dark:focus:ring-[#facc15] shadow-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="min-h-[46px] px-3.5 sm:px-4 rounded-xl bg-[#facc15] hover:bg-[#eab308] text-neutral-950 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              <span>Add part</span>
            </button>
          </div>

          {addedBanner && (
            <div
              role="status"
              className="mt-3 px-3.5 py-2.5 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700/50 text-xs font-medium text-neutral-900 dark:text-yellow-100 flex items-center justify-between gap-2"
            >
              <span>{addedBanner}</span>
              <button
                type="button"
                onClick={() => setAddedBanner(null)}
                aria-label="Dismiss message"
                className="text-neutral-700 dark:text-yellow-200 hover:text-neutral-950 dark:hover:text-white cursor-pointer p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Horizontal Scrollable Category Filter Tabs */}
          <div
            className="mt-3.5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar"
            role="tablist"
            aria-label="Filter spares by type"
          >
            <div className="flex items-center gap-2 min-w-max pb-1">
              {(['All', ...ALL_CATEGORIES] as const).map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat)}
                    className={`min-h-[44px] px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#c81e1e] text-white'
                        : 'bg-white dark:bg-[#171b22] text-neutral-700 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-800 hover:border-[#c81e1e]/50 dark:hover:border-[#facc15]/60'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results meta row on mobile / reset button */}
          <div className="mt-3 mb-4 flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span className="tabular-nums">
              {activeCategory === 'All' ? 'All categories' : activeCategory} · {filteredParts.length}{' '}
              {filteredParts.length === 1 ? 'part' : 'parts'}
            </span>
            {(activeCategory !== 'All' || searchQuery.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
                className="font-semibold text-[#c81e1e] dark:text-[#facc15] hover:underline whitespace-nowrap cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Parts Grid */}
          {filteredParts.length === 0 ? (
            <div className="py-12 px-6 rounded-2xl bg-white dark:bg-[#171b22] border border-neutral-200 dark:border-neutral-800 text-center">
              <p className="text-base font-semibold text-neutral-900 dark:text-white">
                No matching parts found
              </p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1.5 max-w-md mx-auto">
                Try searching for another bike model or part name, or write what you need in the order notes and we will check stock for you.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('All');
                    setSearchQuery('');
                  }}
                  className="min-h-[44px] px-4 rounded-lg border border-neutral-300 dark:border-neutral-700 text-sm font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  Show all parts
                </button>
                <button
                  type="button"
                  onClick={() => openOrderSheet(true)}
                  className="min-h-[44px] px-4 rounded-lg bg-[#c81e1e] hover:bg-[#9f1212] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Request via WhatsApp note
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {filteredParts.map((part) => {
                const qty = cart[part.id] ?? 0;
                const inOrder = qty > 0;
                const isCustom = customPartIds.has(part.id);
                return (
                  <article
                    key={part.id}
                    className={`flex flex-col justify-between gap-3 p-4 rounded-xl bg-white dark:bg-[#171b22] border transition-colors duration-150 ${
                      inOrder
                        ? 'border-[#eab308] dark:border-[#facc15] ring-1 ring-[#facc15]/60'
                        : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                    }`}
                  >
                    {/* Part Name First */}
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[16px] font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
                          {part.name}
                        </h3>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomPart(part.id)}
                            aria-label={`Remove ${part.name} from catalog`}
                            className="min-h-[32px] min-w-[32px] -mt-1 -mr-1 flex items-center justify-center rounded-md text-neutral-400 hover:text-[#c81e1e] hover:bg-red-50 dark:hover:text-[#f87171] dark:hover:bg-red-950/40 transition-colors shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                        {part.category}
                        {part.unit ? (
                          <>
                            {' '}
                            <span aria-hidden="true">·</span> {part.unit}
                          </>
                        ) : null}
                      </p>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1.5 leading-relaxed">
                        Fits: {part.fits}
                      </p>
                    </div>

                    {/* Price & Add/Stepper Row */}
                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-neutral-100 dark:border-neutral-800/80">
                      <span className="text-base font-bold text-neutral-900 dark:text-[#facc15] tabular-nums whitespace-nowrap">
                        {formatKes(part.price, SHOP_CONFIG.currency)}
                      </span>

                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => updateQty(part.id, 1)}
                          className="min-h-[40px] sm:min-h-[42px] px-4 rounded-lg bg-[#c81e1e] hover:bg-[#9f1212] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1 transition-colors active:scale-[0.97] whitespace-nowrap cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          Add
                        </button>
                      ) : (
                        <div className="flex items-center rounded-lg bg-[#facc15] text-neutral-950 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateQty(part.id, -1)}
                            aria-label={`Remove one ${part.name}`}
                            className="min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:min-w-[42px] flex items-center justify-center rounded-l-lg hover:bg-[#eab308] transition-colors cursor-pointer"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-6 text-center text-sm font-bold tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(part.id, 1)}
                            aria-label={`Add one more ${part.name}`}
                            className="min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:min-w-[42px] flex items-center justify-center rounded-r-lg hover:bg-[#eab308] transition-colors cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Unlisted Part Callout */}
          <div className="mt-8 p-5 sm:p-6 rounded-2xl bg-neutral-100 dark:bg-[#171b22] border border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Do not see the part you need?
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-1 max-w-xl">
                Write the part name and your bike model in the order notes. We will confirm availability and price straight on WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openOrderSheet(true)}
              className="min-h-[44px] px-5 rounded-lg bg-[#facc15] hover:bg-[#eab308] text-neutral-950 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Add a note
            </button>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          className="max-w-6xl mx-auto px-4 sm:px-6 mt-12 pt-8 border-t border-neutral-200 dark:border-neutral-800"
        >
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">
            How ordering works
          </h2>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div className="pt-3 border-t-2 border-[#c81e1e]">
              <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                01. Pick your parts
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1.5 leading-relaxed">
                Filter by category or search your bike model, then adjust quantities for everything you need.
              </p>
            </div>
            <div className="pt-3 border-t-2 border-[#eab308]">
              <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                02. Add bike &amp; delivery
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1.5 leading-relaxed">
                Enter your name, phone number, and bike model, then choose shop pick-up or delivery to your stage.
              </p>
            </div>
            <div className="pt-3 border-t-2 border-neutral-900 dark:border-neutral-200">
              <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                03. Send on WhatsApp
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1.5 leading-relaxed">
                Tap Send to open WhatsApp with your full order in KES and a quick reply link already filled in.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        id="contact"
        className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#14171d] pb-24"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <p className="font-display text-2xl font-bold text-neutral-900 dark:text-white">
              {SHOP_CONFIG.name}
            </p>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
              {SHOP_CONFIG.hours} · Prices in {SHOP_CONFIG.currency}
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-2">
              WhatsApp: +{normalizeKenyanPhone(SHOP_CONFIG.whatsappNumber)}
            </p>
          </div>
          <a
            href={directWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-5 rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 hover:border-[#c81e1e] dark:hover:border-[#facc15] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4 text-[#c81e1e] dark:text-[#facc15]" />
            Chat on WhatsApp
          </a>
        </div>
      </footer>

      {/* Fixed Compact Bottom Order Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#14171d]/95 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-800 shadow-[0_-6px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_-6px_24px_rgba(0,0,0,0.4)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-2.5 pb-safe flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <ShoppingBag
                className="w-4 h-4 text-[#c81e1e] dark:text-[#facc15] shrink-0"
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300 tabular-nums whitespace-nowrap">
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </span>
            </div>
            <p className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white leading-tight tabular-nums whitespace-nowrap">
              {formatKes(totalPrice, SHOP_CONFIG.currency)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => openOrderSheet(false)}
            className={`min-h-[44px] px-5 sm:px-6 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] ${
              totalItems > 0
                ? 'bg-[#c81e1e] hover:bg-[#9f1212] text-white'
                : 'bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-[#facc15] dark:hover:bg-[#eab308] dark:text-neutral-950'
            }`}
          >
            Review order
          </button>
        </div>
      </div>

      {/* Review Order Bottom Sheet / Drawer */}
      <OrderSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        shop={SHOP_CONFIG}
        items={cartEntries}
        customer={customer}
        onCustomerChange={setCustomer}
        onUpdateQty={updateQty}
        onClearCart={clearCart}
        focusNotesOnOpen={focusNotes}
      />

      {/* Add New Part Modal / Bottom Sheet */}
      <AddPartModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAddPart={handleAddPart}
        currency={SHOP_CONFIG.currency}
      />
    </div>
  );
}
