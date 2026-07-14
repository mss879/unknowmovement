/**
 * Database types — hand-maintained to match supabase/migrations/*.sql.
 *
 * If you change a migration, change this file in the same commit. You can
 * also regenerate it once the schema is live:
 *
 *   npx supabase gen types typescript --project-id <ref> --schema public > lib/supabase/types.ts
 */

export type ProductGender = "men" | "women" | "unisex";
export type ProductStatus = "drop" | "core" | "coming-soon";
export type ProductVisibility = "draft" | "published" | "archived";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentMethod = "cod" | "bank_transfer";

export type PaymentStatus =
  | "pending"
  | "awaiting_verification"
  | "paid"
  | "failed"
  | "refunded";

type Timestamps = { created_at: string; updated_at: string };

export type CategoryRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
} & Timestamps;

export type ProductRow = {
  id: string;
  slug: string;
  name: string;
  gender: ProductGender;
  category_id: string | null;
  price_cents: number;
  compare_at_price_cents: number | null;
  colorway: string | null;
  status: ProductStatus;
  visibility: ProductVisibility;
  drop_tag: string | null;
  tagline: string | null;
  description_html: string | null;
  detail_fit: string | null;
  detail_fabric: string | null;
  detail_construction: string | null;
  detail_care: string | null;
  is_featured: boolean;
  sort_order: number;
} & Timestamps;

export type ProductImageRow = {
  id: string;
  product_id: string;
  url: string;
  storage_path: string | null;
  alt: string | null;
  sort_order: number;
  created_at: string;
};

export type ProductVariantRow = {
  id: string;
  product_id: string;
  size: string;
  sku: string | null;
  stock_quantity: number;
  sort_order: number;
} & Timestamps;

export type OrderRow = {
  id: string;
  order_number: string;
  access_token: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_line1: string;
  shipping_line2: string | null;
  shipping_city: string;
  shipping_district: string;
  shipping_postal_code: string | null;
  shipping_country: string;
  customer_note: string | null;
  admin_note: string | null;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  currency: string;
  payment_slip_path: string | null;
  payment_slip_uploaded_at: string | null;
} & Timestamps;

export type OrderItemRow = {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  product_slug: string;
  size: string | null;
  image_url: string | null;
  unit_price_cents: number;
  quantity: number;
  line_total_cents: number;
  created_at: string;
};

export type SettingsRow = {
  id: boolean;
  shipping_flat_cents: number;
  free_shipping_threshold_cents: number | null;
  cod_enabled: boolean;
  bank_transfer_enabled: boolean;
  announcement_text: string | null;
  announcement_href: string | null;
  announcement_enabled: boolean;
  contact_email: string | null;
  contact_phone: string | null;
  instagram_url: string | null;
  updated_at: string;
};

export type PaymentSettingsRow = {
  id: boolean;
  bank_name: string | null;
  bank_branch: string | null;
  account_name: string | null;
  account_number: string | null;
  transfer_note: string | null;
  payment_window_hours: number;
  updated_at: string;
};

export type SubscriberRow = {
  id: string;
  email: string;
  source: string | null;
  product_slug: string | null;
  is_subscribed: boolean;
} & Timestamps;

export type AdminUserRow = {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
};

/** Return shape of the public.create_order() RPC. */
export type CreateOrderResult = {
  order_id: string;
  order_number: string;
  access_token: string;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
};

type Table<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      admin_users: Table<AdminUserRow>;
      categories: Table<CategoryRow>;
      products: Table<ProductRow>;
      product_images: Table<ProductImageRow>;
      product_variants: Table<ProductVariantRow>;
      orders: Table<OrderRow>;
      order_items: Table<OrderItemRow>;
      settings: Table<SettingsRow>;
      payment_settings: Table<PaymentSettingsRow>;
      subscribers: Table<SubscriberRow>;
    };
    Views: Record<never, never>;
    Functions: {
      is_admin: { Args: Record<never, never>; Returns: boolean };
      create_order: {
        Args: {
          p_customer_name: string;
          p_customer_email: string;
          p_customer_phone: string;
          p_shipping_line1: string;
          p_shipping_line2: string | null;
          p_shipping_city: string;
          p_shipping_district: string;
          p_shipping_postal_code: string | null;
          p_payment_method: PaymentMethod;
          p_customer_note: string | null;
          p_items: { variant_id: string; quantity: number }[];
        };
        Returns: CreateOrderResult[];
      };
      restock_order: { Args: { p_order_id: string }; Returns: void };
    };
    Enums: {
      product_gender: ProductGender;
      product_status: ProductStatus;
      product_visibility: ProductVisibility;
      order_status: OrderStatus;
      payment_method: PaymentMethod;
      payment_status: PaymentStatus;
    };
    CompositeTypes: Record<never, never>;
  };
};
