import { Suspense } from "react";
import { getOrders } from "@/lib/orders";
import { getAllProducts } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import AdminOrdersTable from "@/components/admin/AdminOrdersTable";
import AdminSkeleton from "@/components/admin/AdminSkeleton";

async function OrdersData() {
  const [orders, products, settings] = await Promise.all([
    getOrders(),
    getAllProducts(),
    getSiteSettings(),
  ]);
  return (
    <AdminOrdersTable
      orders={orders}
      products={products.map((p) => ({ slug: p.slug, name: p.name, price: p.price }))}
      payments={settings.payments}
    />
  );
}

export default function AdminOrders() {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold tracking-tight">Pesanan</h1>
      <p className="mt-1 text-sm text-slate-500">
        Semua pesanan tersimpan otomatis di Supabase. Kelola status dan detail pesanan langsung dari sini.
      </p>
      <Suspense fallback={<AdminSkeleton variant="table" />}>
        <OrdersData />
      </Suspense>
    </div>
  );
}
