import { Suspense } from "react";
import { getAllProducts } from "@/lib/products";
import AdminProductsTable from "@/components/admin/AdminProductsTable";
import AdminSkeleton from "@/components/admin/AdminSkeleton";

async function ProductsData() {
  const products = await getAllProducts();
  return <AdminProductsTable products={products} />;
}

export default function AdminProducts() {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold tracking-tight">Produk</h1>
      <p className="mt-1 text-sm text-slate-500">
        Kelola katalog & file asli produk langsung di Supabase : tambah, edit, dan pratinjau tanpa ubah kode.
      </p>
      <Suspense fallback={<AdminSkeleton variant="table" />}>
        <ProductsData />
      </Suspense>
    </div>
  );
}
