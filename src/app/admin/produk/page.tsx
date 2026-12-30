import Link from "next/link";
import { getAllProducts } from "@/lib/products";
import { rupiah } from "@/lib/format";
import { EyeIcon } from "@/components/icons";
import { connection } from "next/server";

export const instant = false;


export default async function AdminProducts() {
  await connection();
  const products = await getAllProducts();
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-bold tracking-tight">Produk</h1>
      <p className="mt-1 text-sm text-slate-500">
        Data produk dibaca dari Supabase (tabel <code className="rounded bg-slate-100 px-1">products</code>).
      </p>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">Produk</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Harga</th>
              <th className="px-4 py-3">File</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.slug}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-lg bg-slate-100">{p.emoji}</span>
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-slate-400">{p.tagline}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 capitalize">{p.category}</td>
                <td className="px-4 py-3 font-semibold text-emerald-700">{rupiah(p.price)}</td>
                <td className="px-4 py-3 text-slate-500">{p.fileHint}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/produk/${p.slug}`} className="inline-flex items-center gap-1 text-emerald-700 hover:underline">
                    <EyeIcon className="size-4" /> Lihat
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
