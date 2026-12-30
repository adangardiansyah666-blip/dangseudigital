"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { OrderRow } from "@/lib/orders";
import type { PaymentAccount } from "@/data/site";
import { deleteOrder } from "@/lib/admin-actions";
import { rupiah } from "@/lib/format";
import { swalAlert, swalConfirm, swalToast } from "@/lib/swal";
import OrderFormModal from "./OrderFormModal";
import OrderStatusSelect from "./OrderStatusSelect";
import {
  PencilIcon,
  PlusIcon,
  TrashIcon,
  WaIcon,
} from "@/components/icons";

const waAdmin = "6285795483278";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));
}

export default function AdminOrdersTable({
  orders,
  products,
  payments,
}: {
  orders: OrderRow[];
  products: { slug: string; name: string; price: number }[];
  payments: PaymentAccount[];
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState<OrderRow | null>(null);
  const [pending, startTransition] = useTransition();

  function openAdd() {
    setSelected(null);
    setModalOpen(true);
  }

  function openEdit(o: OrderRow) {
    setSelected(o);
    setModalOpen(true);
  }

  function handleDelete(o: OrderRow) {
    startTransition(async () => {
      const ok = await swalConfirm({
        title: "Hapus pesanan?",
        text: `${o.order_code} akan dihapus permanen.`,
        icon: "warning",
        confirmButtonText: "Ya, hapus",
      });
      if (!ok) return;
      const res = await deleteOrder(o.order_code);
      if (!res.ok) {
        await swalAlert({ title: "Gagal menghapus", text: res.error, icon: "error" });
        return;
      }
      await swalToast("Pesanan dihapus", "success");
      router.refresh();
    });
  }

  return (
    <>
      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <PlusIcon className="size-4" /> Tambah Pesanan
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="mt-4 grid place-items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <span className="text-4xl">📭</span>
          <p className="mt-3 font-semibold">Belum ada pesanan tersimpan</p>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Pesanan baru dari tombol &quot;Order via WhatsApp&quot; akan muncul di sini otomatis.
          </p>
          <a
            href={`https://wa.me/${waAdmin}`}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <WaIcon /> Buka WhatsApp Admin
          </a>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[1020px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Pemesan</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{o.order_code}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{o.payment_method}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(o.created_at)}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{o.product_name}</p>
                    <p className="text-xs text-slate-400">{o.qty} x</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{o.customer_name}</p>
                    <p className="text-xs text-slate-400">{o.customer_contact}</p>
                    {o.note ? <p className="mt-1 text-xs text-slate-500">Catatan : {o.note}</p> : null}
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">{rupiah(o.amount)}</td>
                  <td className="px-4 py-3">
                    <OrderStatusSelect orderCode={o.order_code} initialStatus={o.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(o)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-50"
                      >
                        <PencilIcon className="size-4" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(o)}
                        disabled={pending}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                      >
                        <TrashIcon className="size-4" /> Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <OrderFormModal
        key={selected?.order_code ?? "new"}
        open={modalOpen}
        order={selected}
        products={products}
        payments={payments}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
