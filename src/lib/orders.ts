"use server";

import { query } from "@/lib/db";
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
  const order_code = makeOrderCode();
  try {
    await query(
      `insert into public.orders
        (order_code, product_slug, product_name, qty, amount, customer_name, customer_contact, payment_method, note, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'baru')`,
      [
        order_code,
        input.productSlug,
        input.productName,
        input.qty,
        input.amount,
        input.customerName,
        input.customerContact,
        input.paymentMethod,
        input.note || null,
      ],
    );
    return { ok: true as const, orderCode: order_code };
  } catch (e) {
    return { ok: false as const, error: (e as Error).message };
  }
}

export async function getOrders(): Promise<OrderRow[]> {
  await requireAdmin();
  const { rows } = await query<OrderRow>(
    `select * from public.orders order by created_at desc limit 200`,
  );
  return rows;
}

export async function updateOrderStatus(orderCode: string, status: OrderStatus) {
  await requireAdmin();
  try {
    await query(`update public.orders set status = $1 where order_code = $2`, [
      status,
      orderCode,
    ]);
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: (e as Error).message };
  }
}
