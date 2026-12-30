import Link from "next/link";
import { notFound } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import OrderForm from "@/components/OrderForm";
import PaymentInfo from "@/components/PaymentInfo";
import TopBar from "@/components/TopBar";
import { getProductBySlug } from "@/lib/products";
import { rupiah } from "@/lib/format";
import { connection } from "next/server";

export const instant = false;


export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <>
      <TopBar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <nav className="text-sm text-slate-500">
          <Link href="/" className="hover:text-emerald-700">
            Beranda
          </Link>
          <span className="mx-2">/</span>
          <Link href="/#katalog" className="hover:text-emerald-700">
            Katalog
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-900">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <div className={`relative flex h-56 items-center justify-center rounded-3xl bg-gradient-to-br ${product.gradient} md:h-72`}>
              <span className="text-7xl drop-shadow">{product.emoji}</span>
              {product.badge ? (
                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-emerald-700">
                  {product.badge}
                </span>
              ) : null}
            </div>

            <h1 className="mt-6 text-3xl font-bold tracking-tight">{product.name}</h1>
            <p className="mt-1 text-slate-500">{product.tagline}</p>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-2xl font-bold text-emerald-700">{rupiah(product.price)}</span>
              {product.oldPrice ? (
                <span className="text-slate-400 line-through">{rupiah(product.oldPrice)}</span>
              ) : null}
            </div>

            <p className="mt-5 text-justify leading-relaxed text-slate-700">{product.description}</p>

            <div className="mt-6 rounded-2xl border border-emerald-950/5 bg-white p-5">
              <h2 className="font-semibold">Yang kamu dapat</h2>
              <ul className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
                {product.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="mt-0.5 text-emerald-600">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-slate-500">Format file : {product.fileHint}</p>
            </div>
          </div>

          <div className="grid content-start gap-5 lg:col-span-2">
            <OrderForm product={product} />
            <PaymentInfo />
          </div>
        </div>
      </main>
      <Footer />
      <BottomNav />
    </>
  );
}