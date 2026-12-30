import { connection } from "next/server";
import { getAllProducts } from "@/lib/products";
import AdminProductsTable from "@/components/admin/AdminProductsTable";

export const instant = false;

export default async function AdminProducts() {
  await connection();
  const products = await getAllProducts();
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold tracking-tight">Produk</h1>
      <p className="mt-1 text-sm text-slate-500">
        Kelola katalog & file asli produk langsung di Supabase : tambah, edit, dan pratinjau tanpa ubah kode.
      </p>
      <AdminProductsTable products={products} />
    </div>
  );
}
