/**
 * Shared storefront types.
 *
 * Client-safe on purpose: this module imports nothing from Supabase, so
 * Client Components (PurchasePanel, cart, checkout) can type against the
 * same shapes the server queries return without dragging server code —
 * or the service role key — into the browser bundle.
 *
 * These are the *view* models. The raw row types live in
 * lib/supabase/types.ts; lib/db.ts maps one to the other.
 */

import type {
  PaymentMethod,
  PaymentStatus,
  OrderStatus,
  ProductGender,
  ProductStatus,
} from "@/lib/supabase/types";

export type { PaymentMethod, PaymentStatus, OrderStatus, ProductStatus };
export type Gender = ProductGender;

export type ProductImage = {
  url: string;
  alt: string | null;
};

export type ProductVariant = {
  id: string;
  size: string;
  stock: number;
  inStock: boolean;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  gender: Gender;
  categorySlug: string | null;
  categoryName: string | null;
  /** Integer cents, LKR. Rs. 24,500.00 => 2450000. */
  price: number;
  compareAtPrice: number | null;
  colorway: string | null;
  status: ProductStatus;
  dropTag: string | null;
  tagline: string | null;
  /** Sanitised HTML from the admin editor. Safe to render. */
  descriptionHtml: string | null;
  images: ProductImage[];
  variants: ProductVariant[];
  details: {
    fit: string | null;
    fabric: string | null;
    construction: string | null;
    care: string | null;
  };
  isFeatured: boolean;
  /** True when at least one size has stock. */
  inStock: boolean;
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
};

export type StoreSettings = {
  shippingFlatCents: number;
  freeShippingThresholdCents: number | null;
  codEnabled: boolean;
  bankTransferEnabled: boolean;
  announcementText: string | null;
  announcementHref: string | null;
  announcementEnabled: boolean;
  contactEmail: string | null;
  contactPhone: string | null;
  instagramUrl: string | null;
};

export type BankDetails = {
  bankName: string | null;
  bankBranch: string | null;
  accountName: string | null;
  accountNumber: string | null;
  transferNote: string | null;
  paymentWindowHours: number;
};

export type OrderItem = {
  id: string;
  productName: string;
  productSlug: string;
  size: string | null;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type Order = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shipping: {
    line1: string;
    line2: string | null;
    city: string;
    district: string;
    postalCode: string | null;
    country: string;
  };
  customerNote: string | null;
  adminNote: string | null;
  subtotal: number;
  shippingCost: number;
  total: number;
  paymentSlipPath: string | null;
  createdAt: string;
  items: OrderItem[];
};
