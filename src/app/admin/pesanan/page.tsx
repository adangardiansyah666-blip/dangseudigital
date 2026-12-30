import { getOrders } from "@/lib/orders";
import { rupiah } from "@/lib/format";
import OrderStatusSelect from "@/components/admin/OrderStatusSelect";
import { site } from "@/data/site";
import { WaIcon } from "@/components/icons";
import { connection } from "next/server";

export const instant = false;


function formatDate(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));
}

export default async function AdminOrders() {
  await connection();
  const orders = await getOrders();

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold tracking-tight">Pesanan</h1>
      <p className="mt-1 text-sm text-slate-500">
        Pesanan dari form toko tersimpan otomatis di Supabase. Konfirmasi pembayaran tetap lewat WhatsApp.
      </p>

      {orders.length === 0 ? (
        <div className="mt-6 grid place-items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <span className="text-4xl">📭</span>
          <p className="mt-3 font-semibold">Belum ada pesanan tersimpan</p>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Pesanan baru dari tombol &quot;Order via WhatsApp&quot; akan muncul di sini otomatis.
          </p>
          <a
            href={`https://wa.me/${site.waAdmin}`}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <WaIcon /> Buka WhatsApp Admin
          </a>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Pemesan</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
