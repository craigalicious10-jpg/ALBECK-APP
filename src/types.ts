export type PartCategory =
  | 'Brakes'
  | 'Drive'
  | 'Engine'
  | 'Oils'
  | 'Electrical'
  | 'Tyres'
  | 'Body';

export const ALL_CATEGORIES: PartCategory[] = [
  'Brakes',
  'Drive',
  'Engine',
  'Oils',
  'Electrical',
  'Tyres',
  'Body',
];

export interface PartItem {
  id: string;
  name: string;
  category: PartCategory;
  fits: string;
  price: number;
  unit?: string;
}

export interface CartEntry {
  part: PartItem;
  quantity: number;
}

export type FulfillmentMethod = 'pickup' | 'delivery';

export interface CustomerDetails {
  name: string;
  phone: string;
  bike: string;
  fulfillment: FulfillmentMethod;
  deliveryPlace: string;
  notes: string;
}

export interface ShopConfig {
  name: string;
  tagline: string;
  whatsappNumber: string;
  currency: string;
  pickupNote: string;
  deliveryNote: string;
  hours: string;
}
