"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { PaymentAccount } from "@/data/site";
import type { OrderRow, OrderStatus } from "@/lib/orders";
import { saveOrder, type OrderInput } from "@/lib/admin-actions";
import { swalAlert, swalConfirm, swalToast } from "@/lib/swal";
import AdminModal from "./AdminModal";
import { CloseIcon, ReceiptIcon, SaveIcon } from "@/components/icons";

function emptyInput(payments: PaymentAccount[]): OrderInput {
  return {
    productSlug: "template-keuangan-umkm",
    productName: "Template Keuangan UMKM",
    qty: 1,
    amount: 49000,
    customerName: "",
    customerContact: "",
    paymentMethod: payments[0]?.name ?? "BCA",
    note: "",
    status: "baru",
  };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-bold text-slate-800">{title}</h3>
      <div className="mt-3 grid gap-3.5">{children}</div>
    </section>
  );
}

export default function OrderFormModal({
  open,
  order,
  products,
  payments,
  onClose,
}: {
  open: boolean;
  order: OrderRow | null;
  products: { slug: string; name: string; price: number }[];
  payments: PaymentAccount[];
  onClose: () => void;
}) {
  const router = useRouter();
  const isEdit = Boolean(order);
  const [form, setForm] = useState<OrderInput>(() =>
    order
      ? {
          orderCode: order.order_code,
          productSlug: order.product_slug,
          productName: order.product_name,
          qty: order.qty,
          amount: order.amount,
          customerName: order.customer_name,
          customerContact: order.customer_contact,
          paymentMethod: order.payment_method,
          note: order.note ?? "",
          status: order.status,
        }
      : emptyInput(payments),
  );
  const [pending, startTransition] = useTransition();

  function set<K extends keyof OrderInput>(key: K, value: OrderInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function chooseProduct(slug: string) {
    const p = products.find((x) => x.slug === slug);
    setForm((prev) => ({
      ...prev,
      productSlug: slug,
      productName: p?.name ?? prev.productName,
      amount: (p?.price ?? prev.amount) * prev.qty,
    }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await swalConfirm({
      title: isEdit ? "Simpan perubahan pesanan?" : "Tambahkan pesanan ini?",
      text: `${form.customerName} - ${form.productName}`,
      icon: "question",
      confirmButtonText: "Ya, simpan",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await saveOrder(form, isEdit);
      if (!res.ok) {
        await swalAlert({ title: "Gagal menyimpan", text: res.error, icon: "error" });
        return;
      }
      await swalToast(isEdit ? "Pesanan diperbarui" : "Pesanan ditambahkan", "success");
      onClose();
      router.refresh();
    });
  }

  const footer = (
    <div className="flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={onClose}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
      >
        <CloseIcon className="size-4" /> Batal
      </button>
      <button
        type="submit"
        form="order-form"
        disabled={pending}
        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        <SaveIcon className="size-4" /> {pending ? "Menyimpan..." : "Simpan"}
      </button>
    </div>
  );

  return (
    <AdminModal
      open={open}
      title={isEdit ? "Edit Pesanan" : "Tambah Pesanan"}
      icon={<ReceiptIcon className="size-5 text-emerald-700" />}
      onClose={onClose}
      footer={footer}
    >
      <form id="order-form" onSubmit={submit} className="grid gap-4 text-sm">
        {isEdit ? (
          <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
            Kode : {form.orderCode}
          </p>
        ) : null}

        <Section title="Produk & jumlah">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Produk</span>
              <select
                value={form.productSlug}
                onChange={(e) => chooseProduct(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              >
                {products.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Jumlah</span>
              <input
                type="number"
                min={1}
                max={100}
                value={form.qty}
                onChange={(e) => set("qty", Math.max(1, Number(e.target.value) || 1))}
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
          </div>
        </Section>

        <Section title="Pemesan">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Nama pemesan</span>
              <input
                value={form.customerName}
                onChange={(e) => set("customerName", e.target.value)}
                required
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Kontak</span>
              <input
                value={form.customerContact}
                onChange={(e) => set("customerContact", e.target.value)}
                required
                placeholder="08xx atau email"
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
          </div>
        </Section>

        <Section title="Pembayaran & status">
          <div className="grid gap-3.5 sm:grid-cols-3">
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Total (Rp)</span>
              <input
                type="number"
                min={0}
                value={form.amount}
                onChange={(e) => set("amount", Number(e.target.value) || 0)}
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Metode bayar</span>
              <input
                value={form.paymentMethod}
                onChange={(e) => set("paymentMethod", e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Status</span>
              <select
                value={form.status}
                onChange={(e) => set("status", e.target.value as OrderStatus)}
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              >
                <option value="baru">Baru</option>
                <option value="dibayar">Dibayar</option>
                <option value="dikirim">Dikirim</option>
                <option value="batal">Batal</option>
              </select>
            </label>
          </div>
          <label className="grid gap-1.5">
            <span className="font-medium text-slate-700">Catatan</span>
            <textarea
              value={form.note}
              onChange={(e) => set("note", e.target.value)}
              rows={2}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>
        </Section>
      </form>
    </AdminModal>
  );
}
