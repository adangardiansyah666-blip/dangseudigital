"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/data/products";
import { rupiah } from "@/lib/format";
import {
  BoxIcon,
  CardIcon,
  ReceiptIcon,
  ShareIcon,
  TagIcon,
  TrendUpIcon,
  TrophyIcon,
  WalletIcon,
} from "@/components/icons";

type OrderLike = {
  created_at: string;
  product_slug: string;
  product_name: string;
  qty: number;
  amount: number;
  status: string;
};

export default function AdminStats({
  products,
  orders,
  paymentCount,
  socialCount,
}: {
  products: Product[];
  orders: OrderLike[];
  paymentCount: number;
  socialCount: number;
}) {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
  }, []);

  const valid = orders.filter((o) => o.status !== "batal");
  const paid = valid.filter((o) => o.status === "dibayar" || o.status === "dikirim");

  const todayIncome = today
    ? paid.filter((o) => o.created_at.slice(0, 10) === today).reduce((sum, o) => sum + o.amount, 0)
    : 0;
  const totalIncome = paid.reduce((sum, o) => sum + o.amount, 0);
  const avgPrice = products.length
    ? Math.round(products.reduce((sum, p) => sum + p.price, 0) / products.length)
    : 0;

  const sold = new Map<string, number>();
  for (const o of valid) sold.set(o.product_slug, (sold.get(o.product_slug) ?? 0) + o.qty);
  const bestSlug = [...sold.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const best = products.find((p) => p.slug === bestSlug) || (bestSlug ? { name: orders.find(o => o.product_slug === bestSlug)?.product_name || "-" } as any : null);

  const stats = [
    { label: "Produk aktif", value: String(products.length), Icon: BoxIcon },
    { label: "Pesanan masuk", value: String(valid.length), Icon: ReceiptIcon },
    { label: "Pemasukan hari ini", value: rupiah(todayIncome), Icon: WalletIcon },
    { label: "Total pemasukan", value: rupiah(totalIncome), Icon: TrendUpIcon },
    { label: "Rata-rata harga produk", value: rupiah(avgPrice), Icon: TagIcon },
    { label: "Produk terlaris", value: best ? best.name : "-", Icon: TrophyIcon },
    { label: "Sosmed terhubung", value: String(socialCount), Icon: ShareIcon },
    { label: "Metode bayar", value: String(paymentCount), Icon: CardIcon },
  ];

  return (
    <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{s.label}</p>
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
              <s.Icon />
            </span>
          </div>
          <p className="mt-1 truncate text-xl font-bold" title={s.value}>
            {s.value}
          </p>
        </div>
      ))}
    </div>
  );
}
