import { connection } from "next/server";
import { getOrders } from "@/lib/orders";
import { getAllProducts } from "@/lib/products";
import AdminOrdersTable from "@/components/admin/AdminOrdersTable";

export const instant = false;

export default async function AdminOrders() {
  await connection();
  const [orders, products] = await Promise.all([getOrders(), getAllProducts()]);

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold tracking-tight">Pesanan</h1>
      <p className="mt-1 text-sm text-slate-500">
        Pesanan dari form toko tersimpan otomatis di Supabase. Konfirmasi pembayaran tetap lewat WhatsApp.
      </p>
      <AdminOrdersTable
        orders={orders}
        products={products.map((p) => ({ slug: p.slug, name: p.name, price: p.price }))}
      />
    </div>
  );
}
