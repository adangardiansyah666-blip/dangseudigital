"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/session";

export type OrderStatus = "baru" | "dibayar" | "dikirim" | "batal";

export type OrderRow = {
  id: string;
  order_code: string;
  created_at: string;
  product_slug: string;
  product_name: string;
  qty: number;
  amount: number;
  customer_name: string;
  customer_contact: string;
  payment_method: string;
  note: string | null;
  status: OrderStatus;
};

function makeOrderCode() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `INV-${stamp}-${rand}`;
}

export async function createOrder(input: {
  productSlug: string;
  productName: string;
  qty: number;
  amount: number;
  customerName: string;
  customerContact: string;
  paymentMethod: string;
  note?: string;
}) {
  const supabase = createAdminClient();
  const order_code = makeOrderCode();
  const { data, error } = await supabase
    .from("orders")
    .insert({
      order_code,
      product_slug: input.productSlug,
      product_name: input.productName,
      qty: input.qty,
      amount: input.amount,
      customer_name: input.customerName,
      customer_contact: input.customerContact,
      payment_method: input.paymentMethod,
      note: input.note || null,
      status: "baru",
    })
    .select("order_code")
    .single();

  if (error) {
    return { ok: false as const, error: error.message };
  }
  return { ok: true as const, orderCode: data.order_code as string };
}

export async function getOrders(): Promise<OrderRow[]> {
  await requireAdmin();
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(`Gagal memuat pesanan: ${error.message}`);
  return (data as OrderRow[]) ?? [];
}

export async function getOrderStats() {
  await requireAdmin();
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select("amount,status");
  if (error) throw new Error(`Gagal memuat statistik: ${error.message}`);
  const rows = (data as { amount: number; status: OrderStatus }[]) ?? [];
  const paid = rows.filter((r) => r.status === "dibayar" || r.status === "dikirim");
  return {
    orderCount: rows.length,
    paidCount: paid.length,
    revenue: paid.reduce((s, r) => s + (r.amount || 0), 0),
  };
}

export async function updateOrderStatus(orderCode: string, status: OrderStatus) {
  await requireAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from("orders").update({ status }).eq("order_code", orderCode);
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}
