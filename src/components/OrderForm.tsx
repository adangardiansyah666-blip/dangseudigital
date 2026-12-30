"use client";

import { useMemo, useState, useTransition } from "react";
import { payments as defaultPayments, site as defaultSite, type PaymentAccount } from "@/data/site";
import type { SiteSettings } from "@/lib/settings";
import type { Product } from "@/data/products";
import { rupiah, waLink } from "@/lib/format";
import { createOrder } from "@/lib/orders";
import { swalAlert, swalToast } from "@/lib/swal";
import { WaIcon } from "./icons";

export default function OrderForm({
  product,
  settings,
}: {
  product: Product;
  settings?: SiteSettings;
}) {
  const payments = settings?.payments ?? defaultPayments;
  const site = settings ?? defaultSite;
  const [nama, setNama] = useState("");
  const [kontak, setKontak] = useState("");
  const [qty, setQty] = useState(1);
  const [metode, setMetode] = useState(payments[0]?.id ?? "");
  const [catatan, setCatatan] = useState("");
  const [isPending, startTransition] = useTransition();

  const total = useMemo(() => product.price * qty, [product.price, qty]);
  const metodeLabel = payments.find((p) => p.id === metode);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await createOrder({
        productSlug: product.slug,
        productName: product.name,
        qty,
        amount: total,
        customerName: nama,
        customerContact: kontak,
        paymentMethod: metodeLabel ? `${metodeLabel.name} (${metodeLabel.number})` : metode,
        note: catatan.trim() || undefined,
      });

      if (!result.ok) {
        await swalAlert({
          title: "Pesanan gagal disimpan",
          text: `${result.error}. Silakan coba lagi.`,
          icon: "error",
        });
        return;
      }

      const lines = [
        "Halo Admin Dangseu Digital 👋",
        "Saya mau order :",
        `• Kode Pesanan : ${result.orderCode}`,
        `• Produk : ${product.name}`,
        `• Jumlah : ${qty}`,
        `• Total : ${rupiah(total)}`,
        `• No. Rek Tujuan : ${metodeLabel ? `${metodeLabel.name} (${metodeLabel.number})` : "-"}`,
        `• Nama : ${nama || "-"}`,
        `• Kontak : ${kontak || "-"}`,
      ];
      if (catatan.trim()) lines.push(`• Catatan : ${catatan.trim()}`);
      lines.push("", "Mohon info langkah selanjutnya. Terima kasih!");
      window.open(waLink(site.waAdmin, lines.join("\n")), "_blank", "noopener");
      await swalToast("Pesanan tersimpan, membuka WhatsApp", "success");
    });
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-emerald-950/5 bg-white p-5">
      <h3 className="font-semibold text-slate-900">Form Pesanan</h3>
      <p className="mt-1 text-sm text-slate-500">
        Isi data, lalu pesanan dikirim ke WhatsApp admin untuk pembayaran dan pengiriman file.
      </p>

      <div className="mt-4 grid gap-3">
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-slate-700">Nama</span>
          <input
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            required
            placeholder="Nama kamu"
            className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
          />
        </label>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-slate-700">Kontak (WA / email)</span>
          <input
            value={kontak}
            onChange={(e) => setKontak(e.target.value)}
            required
            placeholder="08xx atau email"
            className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 text-sm">
            <span className="font-medium text-slate-700">Jumlah</span>
            <input
              type="number"
              min={1}
              max={20}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-medium text-slate-700">Pilih No. Rek Tujuan</span>
            <select
              value={metode}
              onChange={(e) => setMetode(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            >
              {payments.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-slate-700">Catatan (opsional)</span>
          <textarea
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            rows={2}
            placeholder="Contoh : kirim ke email saya xxx@gmail.com"
            className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
          />
        </label>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <p className="text-xs text-slate-500">Total</p>
          <p className="text-xl font-bold text-emerald-700">{rupiah(total)}</p>
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
        >
          <WaIcon className="size-5" /> {isPending ? "Menyimpan..." : "Order via WhatsApp"}
        </button>
      </div>
    </form>
  );
}
