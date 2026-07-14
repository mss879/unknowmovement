import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { mapOrder } from "@/lib/orders";
import type { Order, OrderStatus } from "@/lib/types";
import type {
  CategoryRow,
  OrderItemRow,
  OrderRow,
  PaymentSettingsRow,
  ProductImageRow,
  ProductRow,
  ProductVariantRow,
  SettingsRow,
  SubscriberRow,
} from "@/lib/supabase/types";

/**
 * Admin reads.
 *
 * These use the service role and therefore see everything — drafts,
 * orders, customer details. Every caller must have passed requireAdmin()
 * first. Nothing here is cached: an admin editing the catalog must see
 * their own writes immediately, and these pages are dynamic anyway
 * (requireAdmin reads cookies).
 */

export type AdminProduct = ProductRow & {
  category: Pick<CategoryRow, "id" | "name" | "slug"> | null;
  images: ProductImageRow[];
  variants: ProductVariantRow[];
};

const ADMIN_PRODUCT_SELECT = `
  *,
  category:categories ( id, name, slug ),
  images:product_images ( * ),
  variants:product_variants ( * )
` as const;

function normalizeProduct(row: unknown): AdminProduct {
  const r = row as AdminProduct & { category: AdminProduct["category"] | AdminProduct["category"][] };
  const category = Array.isArray(r.category) ? (r.category[0] ?? null) : r.category;
  return {
    ...r,
    category,
    images: (r.images ?? []).slice().sort((a, b) => a.sort_order - b.sort_order),
    variants: (r.variants ?? []).slice().sort((a, b) => a.sort_order - b.sort_order),
  };
}

export async function listAdminProducts(): Promise<AdminProduct[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("products")
    .select(ADMIN_PRODUCT_SELECT)
    .order("sort_order")
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Could not load products: ${error.message}`);
  return (data ?? []).map(normalizeProduct);
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("products")
    .select(ADMIN_PRODUCT_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return normalizeProduct(data);
}

export async function listAdminCategories(): Promise<CategoryRow[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order")
    .order("name");

  if (error) throw new Error(`Could not load categories: ${error.message}`);
  return data ?? [];
}

export async function getAdminCategory(id: string): Promise<CategoryRow | null> {
  const supabase = createAdminClient();
  const { data } = await supabase.from("categories").select("*").eq("id", id).maybeSingle();
  return data ?? null;
}

/** How many products reference a category — a category in use can't be deleted. */
export async function categoryProductCounts(): Promise<Record<string, number>> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("products").select("category_id");
  if (error) return {};

  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    if (row.category_id) counts[row.category_id] = (counts[row.category_id] ?? 0) + 1;
  }
  return counts;
}

export async function listAdminOrders(filter?: {
  status?: OrderStatus;
  search?: string;
}): Promise<Order[]> {
  const supabase = createAdminClient();
  let query = supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .order("created_at", { ascending: false })
    .limit(200);

  if (filter?.status) query = query.eq("status", filter.status);

  if (filter?.search) {
    const term = filter.search.trim();
    if (term) {
      // Escape PostgREST's or() delimiters so a comma or paren in the
      // search box can't rewrite the filter expression.
      const safe = term.replace(/[,()]/g, " ");
      query = query.or(
        `order_number.ilike.%${safe}%,customer_name.ilike.%${safe}%,customer_email.ilike.%${safe}%,customer_phone.ilike.%${safe}%`,
      );
    }
  }

  const { data, error } = await query;
  if (error) throw new Error(`Could not load orders: ${error.message}`);

  return (data ?? []).map((row) => mapOrder(row as unknown as OrderRow & { items: OrderItemRow[] }));
}

export async function getAdminOrder(id: string): Promise<Order | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return mapOrder(data as unknown as OrderRow & { items: OrderItemRow[] });
}

export async function listSubscribers(): Promise<SubscriberRow[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("subscribers")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1000);

  if (error) throw new Error(`Could not load subscribers: ${error.message}`);
  return data ?? [];
}

export async function getAdminSettings(): Promise<SettingsRow | null> {
  const supabase = createAdminClient();
  const { data } = await supabase.from("settings").select("*").eq("id", true).maybeSingle();
  return data ?? null;
}

export async function getAdminPaymentSettings(): Promise<PaymentSettingsRow | null> {
  const supabase = createAdminClient();
  const { data } = await supabase.from("payment_settings").select("*").eq("id", true).maybeSingle();
  return data ?? null;
}

export type DashboardStats = {
  ordersToday: number;
  ordersThisMonth: number;
  revenueThisMonth: number;
  pendingOrders: number;
  awaitingPayment: number;
  lowStock: { name: string; size: string; stock: number; productId: string }[];
  liveProducts: number;
  draftProducts: number;
  subscribers: number;
  recentOrders: Order[];
};

/**
 * Dashboard figures.
 *
 * Revenue deliberately excludes cancelled and refunded orders — money that
 * came back is not money earned, and a dashboard that says otherwise is
 * worse than no dashboard.
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = createAdminClient();

  const now = new Date();
  const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  const startOfToday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  ).toISOString();

  const [monthOrders, products, subscribers, recent, variants] = await Promise.all([
    supabase.from("orders").select("total_cents, status, created_at").gte("created_at", startOfMonth),
    supabase.from("products").select("id, visibility"),
    supabase.from("subscribers").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("*, items:order_items(*)").order("created_at", { ascending: false }).limit(8),
    supabase
      .from("product_variants")
      .select("id, size, stock_quantity, product_id, products(name)")
      .lte("stock_quantity", 3)
      .order("stock_quantity")
      .limit(12),
  ]);

  const orders = monthOrders.data ?? [];
  const counted = orders.filter((o) => o.status !== "cancelled" && o.status !== "refunded");

  const allOrders = await supabase.from("orders").select("status, payment_status");
  const every = allOrders.data ?? [];

  type VariantJoin = {
    id: string;
    size: string;
    stock_quantity: number;
    product_id: string;
    products: { name: string } | { name: string }[] | null;
  };

  return {
    ordersToday: orders.filter((o) => o.created_at >= startOfToday).length,
    ordersThisMonth: orders.length,
    revenueThisMonth: counted.reduce((sum, o) => sum + o.total_cents, 0),
    pendingOrders: every.filter((o) => o.status === "pending").length,
    awaitingPayment: every.filter((o) => o.payment_status === "awaiting_verification").length,
    lowStock: ((variants.data ?? []) as unknown as VariantJoin[]).map((v) => {
      const product = Array.isArray(v.products) ? v.products[0] : v.products;
      return {
        name: product?.name ?? "Unknown product",
        size: v.size,
        stock: v.stock_quantity,
        productId: v.product_id,
      };
    }),
    liveProducts: (products.data ?? []).filter((p) => p.visibility === "published").length,
    draftProducts: (products.data ?? []).filter((p) => p.visibility === "draft").length,
    subscribers: subscribers.count ?? 0,
    recentOrders: (recent.data ?? []).map((row) =>
      mapOrder(row as unknown as OrderRow & { items: OrderItemRow[] }),
    ),
  };
}
