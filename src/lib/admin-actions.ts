"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/session";
import type { OrderStatus } from "@/lib/orders";

const ALLOWED_CATEGORIES = ["template", "ebook", "worksheet", "aplikasi", "bundle"];
const ALLOWED_STATUS: OrderStatus[] = ["baru", "dibayar", "dikirim", "batal"];

export type ProductInput = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  oldPrice: number | null;
  category: string;
  badge: string;
  gradient: string;
  emoji: string;
  featuresText: string;
  fileHint: string;
  active: boolean;
};

export type OrderInput = {
  orderCode?: string;
  productSlug: string;
  productName: string;
  qty: number;
  amount: number;
  customerName: string;
  customerContact: string;
  paymentMethod: string;
  note: string;
  status: OrderStatus;
};

function makeOrderCode() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `INV-${stamp}-${rand}`;
}

function productPayload(input: ProductInput) {
  const features = input.featuresText
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    slug: input.slug.trim().toLowerCase(),
    name: input.name.trim(),
    tagline: input.tagline.trim(),
    description: input.description.trim(),
    price: Math.max(0, Number(input.price) || 0),
    old_price: input.oldPrice ? Math.max(0, Number(input.oldPrice)) : null,
    category: ALLOWED_CATEGORIES.includes(input.category) ? input.category : "template",
    badge: input.badge.trim() || null,
    gradient: input.gradient.trim() || "from-emerald-500 to-teal-700",
    emoji: input.emoji.trim() || "📦",
    features,
    file_hint: input.fileHint.trim(),
    active: input.active,
    updated_at: new Date().toISOString(),
  };
}

export async function saveProduct(input: ProductInput, isEdit: boolean) {
  await requireAdmin();
  const payload = productPayload(input);
  if (!/^[a-z0-9-]+$/.test(payload.slug)) {
    return { ok: false as const, error: "Slug hanya boleh huruf kecil, angka, dan tanda hubung." };
  }
  if (!payload.name) {
    return { ok: false as const, error: "Nama produk wajib diisi." };
  }
  const supabase = createAdminClient();
  const query = isEdit
    ? supabase.from("products").update(payload).eq("slug", payload.slug)
    : supabase.from("products").insert(payload);
  const { error } = await query;
  if (error) {
    return { ok: false as const, error: error.message };
  }
  return { ok: true as const, slug: payload.slug };
}

export async function deleteProduct(slug: string) {
  await requireAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from("products").delete().eq("slug", slug);
  if (error) {
    return {
      ok: false as const,
      error: error.message.includes("foreign key")
        ? "Produk sudah memiliki pesanan. Nonaktifkan produk ini saja."
        : error.message,
    };
  }
  return { ok: true as const };
}

export async function saveOrder(input: OrderInput, isEdit: boolean) {
  await requireAdmin();
  if (!ALLOWED_STATUS.includes(input.status)) {
    return { ok: false as const, error: "Status tidak valid." };
  }
  const supabase = createAdminClient();
  const payload = {
    product_slug: input.productSlug.trim(),
    product_name: input.productName.trim(),
    qty: Math.max(1, Number(input.qty) || 1),
    amount: Math.max(0, Number(input.amount) || 0),
    customer_name: input.customerName.trim(),
    customer_contact: input.customerContact.trim(),
    payment_method: input.paymentMethod.trim(),
    note: input.note.trim() || null,
    status: input.status,
  };
  if (!payload.customer_name || !payload.product_slug) {
    return { ok: false as const, error: "Nama pemesan dan produk wajib diisi." };
  }

  if (isEdit) {
    if (!input.orderCode) return { ok: false as const, error: "Kode pesanan tidak ditemukan." };
    const { error } = await supabase.from("orders").update(payload).eq("order_code", input.orderCode);
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const, orderCode: input.orderCode };
  }

  const order_code = makeOrderCode();
  const { error } = await supabase.from("orders").insert({ order_code, ...payload });
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const, orderCode: order_code };
}

export async function deleteOrder(orderCode: string) {
  await requireAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from("orders").delete().eq("order_code", orderCode);
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

export async function updateOrderStatusAction(orderCode: string, status: OrderStatus) {
  await requireAdmin();
  if (!ALLOWED_STATUS.includes(status)) return { ok: false as const, error: "Status tidak valid." };
  const supabase = createAdminClient();
  const { error } = await supabase.from("orders").update({ status }).eq("order_code", orderCode);
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}
