import Link from "next/link";
import { payments, site } from "@/data/site";
import { getAllProducts } from "@/lib/products";
import { getOrders } from "@/lib/orders";
import { rupiah } from "@/lib/format";
import AdminStats from "@/components/admin/AdminStats";
import { ArrowRightIcon, WaIcon } from "@/components/icons";
import { connection } from "next/server";

export const instant = false;


export default async function AdminDashboard() {
  await connection();
  const [products, orders] = await Promise.all([getAllProducts(), getOrders()]);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">
        Ringkasan langsung dari Supabase : katalog, pesanan, dan pemasukan terkini untuk {site.name}.
      </p>

      <AdminStats
        products={products}
        orders={orders}
        paymentCount={payments.length}
        socialCount={Object.keys(site.socials).length}
      />

      <p className="mt-2 text-xs text-slate-400">
        Data produk & pesanan dibaca langsung dari Supabase.
      </p>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h2 className="font-semibold">Produk terbaru</h2>
          <Link href="/admin/produk" className="inline-flex items-center gap-1 text-sm text-emerald-700 hover:underline">
            Lihat semua <ArrowRightIcon className="size-4" />
          </Link>
        </div>
        <ul className="divide-y divide-slate-100">
          {products.slice(0, 5).map((p) => (
            <li key={p.slug} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-lg bg-slate-100 text-lg">{p.emoji}</span>
                <div>
                  <p className="text-sm font-medium">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.fileHint}</p>
                </div>
              </div>
              <span className="text-sm font-semibold text-emerald-700">{rupiah(p.price)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
        Pesanan baru dari form toko otomatis tersimpan ke database, lalu pembeli diarahkan ke WhatsApp{" "}
        <a className="inline-flex items-center gap-1 font-semibold underline" href={`https://wa.me/${site.waAdmin}`} target="_blank" rel="noreferrer">
          <WaIcon className="size-4" /> {site.waAdminDisplay}
        </a>{" "}
        untuk konfirmasi pembayaran.
      </div>
    </div>
  );
}
