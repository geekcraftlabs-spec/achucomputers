import type { CartItem } from "@/context/CartContext";

export type ShippingMethodId =
  | "pickup-marshalltown"
  | "pickup-panorama"
  | "tcg-lpf"
  | "tcg-lpp"
  | "tcg-lsf"
  | "tcg-lsp"
  | "tcg-sdx";

export interface ShippingOption {
  id: ShippingMethodId;
  name: string;
  courierCode?: string;
  eta: string;
  description: string;
  price: number;
  isPickup: boolean;
}

export const SHIPPING_OPTIONS: ShippingOption[] = [
  {
    id: "pickup-marshalltown",
    name: "Branch Collection — Marshalltown CBD",
    eta: "Ready in 2–4 business hours",
    description: "Swart Building, 26 Von Brandis St, Marshalltown, Johannesburg",
    price: 0,
    isPickup: true,
  },
  {
    id: "pickup-panorama",
    name: "Branch Collection — Panorama Flea Market",
    eta: "Ready next market day (Sat/Sun/Holidays)",
    description: "Panorama Flea Market, Mulbarton / Klipriver Dr, Johannesburg",
    price: 0,
    isPickup: true,
  },
  {
    id: "tcg-lpf",
    name: "The Courier Guy — Local Flyer",
    courierCode: "LPF",
    eta: "1–2 business days (Gauteng)",
    description: "Ideal for SSDs, RAM, chargers, and small accessories",
    price: 128.86,
    isPickup: false,
  },
  {
    id: "tcg-lpp",
    name: "The Courier Guy — Local Parcel",
    courierCode: "LPP",
    eta: "1–2 business days (JHB / PTA)",
    description: "Standard local box delivery for laptops and peripherals",
    price: 148.18,
    isPickup: false,
  },
  {
    id: "tcg-lsf",
    name: "The Courier Guy — Economy Flyer",
    courierCode: "LSF",
    eta: "2–4 business days (National SA)",
    description: "Tracked nationwide economy flyer delivery",
    price: 154.34,
    isPickup: false,
  },
  {
    id: "tcg-lsp",
    name: "The Courier Guy — Economy Parcel",
    courierCode: "LSP",
    eta: "2–4 business days (National SA)",
    description: "Tracked nationwide box delivery for desktops & monitors",
    price: 154.34,
    isPickup: false,
  },
  {
    id: "tcg-sdx",
    name: "The Courier Guy — Same-Day Express",
    courierCode: "SDX",
    eta: "Same-day / Next-morning urgent air",
    description: "Priority express courier for urgent business hardware",
    price: 1270.86,
    isPickup: false,
  },
];

export interface CustomerProfile {
  fullName: string;
  email: string;
  phone: string;
  streetAddress: string;
  suburb: string;
  city: string;
  province: string;
  postalCode: string;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  status: "Paid (Yoco Test Demo)";
  paymentMethod: "Yoco Card" | "Yoco Apple Pay" | "Yoco Google Pay";
  isGuestOrder?: boolean;
  customer: CustomerProfile;
  shipping: ShippingOption;
  orderNote: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
}

const ORDERS_STORAGE_KEY = "achu_orders_v1";
const PROFILE_STORAGE_KEY = "achu_customer_profile_v1";

export function getShippingOption(id: ShippingMethodId): ShippingOption {
  return SHIPPING_OPTIONS.find((o) => o.id === id) ?? SHIPPING_OPTIONS[2];
}

export function generateOrderNumber(): string {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `ACHU-${random}`;
}

export function getStoredOrders(): OrderRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredOrder(order: OrderRecord): void {
  if (typeof window === "undefined") return;
  const existing = getStoredOrders();
  const updated = [order, ...existing.filter((o) => o.orderNumber !== order.orderNumber)];
  window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
}

export function getStoredOrderByNumber(orderNumber: string): OrderRecord | undefined {
  return getStoredOrders().find((o) => o.orderNumber === orderNumber);
}

export function getStoredProfile(): CustomerProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CustomerProfile;
  } catch {
    return null;
  }
}

export function saveStoredProfile(profile: CustomerProfile): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
}

export function clearStoredProfile(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PROFILE_STORAGE_KEY);
}