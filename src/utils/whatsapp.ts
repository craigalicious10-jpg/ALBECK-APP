import { CartEntry, CustomerDetails, ShopConfig } from '../types';

/**
 * Formats a numeric price in Kenyan Shillings (KES) with thousands separators.
 */
export function formatKes(amount: number, currency = 'KES'): string {
  return `${currency} ${Math.round(amount).toLocaleString('en-KE')}`;
}

/**
 * Converts Kenyan phone numbers to international WhatsApp format (254...).
 * Examples:
 *  - "0717 792 030"   -> "254717792030"
 *  - "0112-345-678"   -> "254112345678"
 *  - "+254717792030"  -> "254717792030"
 *  - "717792030"      -> "254717792030"
 *  - "254717792030"   -> "254717792030"
 */
export function normalizeKenyanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length >= 10) {
    return `254${digits.slice(1)}`;
  }
  if (digits.startsWith('0')) {
    return `254${digits.slice(1)}`;
  }
  if (digits.startsWith('254')) {
    return digits;
  }
  if ((digits.startsWith('7') || digits.startsWith('1')) && digits.length === 9) {
    return `254${digits}`;
  }
  return digits;
}

/**
 * Checks whether a raw phone string looks like a valid Kenyan mobile number.
 */
export function isValidPhone(raw: string): boolean {
  const normalized = normalizeKenyanPhone(raw);
  return normalized.length >= 11 && normalized.length <= 15;
}

/**
 * Builds the exact WhatsApp message sent to Albeck Enterprise.
 */
export function buildOrderMessage(
  shop: ShopConfig,
  items: CartEntry[],
  customer: CustomerDetails
): string {
  const normalizedPhone = normalizeKenyanPhone(customer.phone);
  const chatLink = normalizedPhone ? `https://wa.me/${normalizedPhone}` : '';
  const total = items.reduce((sum, entry) => sum + entry.part.price * entry.quantity, 0);

  const lines: string[] = [];
  lines.push(`*New Order — ${shop.name}*`);
  lines.push('');
  lines.push(`*Customer:* ${customer.name.trim() || '-'}`);
  lines.push(`*Phone:* ${customer.phone.trim() || '-'}`);
  if (chatLink) {
    lines.push(`*Reply on WhatsApp:* ${chatLink}`);
  }
  lines.push(`*Bike model:* ${customer.bike.trim() || '-'}`);
  lines.push('');

  if (customer.fulfillment === 'delivery') {
    lines.push('*Fulfillment:* Delivery');
    lines.push(`*Delivery place:* ${customer.deliveryPlace.trim() || '-'}`);
  } else {
    lines.push('*Fulfillment:* Pick-up at shop');
  }

  lines.push('');
  lines.push('*Items ordered:*');
  if (items.length === 0) {
    lines.push('(No catalog parts selected — see notes below)');
  } else {
    items.forEach((entry, index) => {
      const lineTotal = entry.part.price * entry.quantity;
      lines.push(
        `${index + 1}. ${entry.part.name} × ${entry.quantity} — ${formatKes(lineTotal, shop.currency)} (${formatKes(entry.part.price, shop.currency)} each)`
      );
    });
  }

  lines.push('');
  lines.push(`*Total: ${formatKes(total, shop.currency)}*`);

  if (customer.notes.trim()) {
    lines.push('');
    lines.push(`*Notes / Unlisted parts:* ${customer.notes.trim()}`);
  }

  return lines.join('\n');
}

/**
 * Generates the wa.me URL for opening WhatsApp directly to the shop number.
 */
export function buildWhatsAppUrl(shopNumber: string, message: string): string {
  const cleanShopNumber = normalizeKenyanPhone(shopNumber);
  return `https://wa.me/${cleanShopNumber}?text=${encodeURIComponent(message)}`;
}
