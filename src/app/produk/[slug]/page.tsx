import Link from "next/link";
import { notFound } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import OrderForm from "@/components/OrderForm";
import PaymentInfo from "@/components/PaymentInfo";
import TopBar from "@/components/TopBar";
import { getProductBySlug } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import { rupiah } from "@/lib/format";
import { EyeIcon, FileIcon } from "@/components/icons";
import { connection } from "next/server";

export const instant = false;


export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSiteSettings()]);
  if (!product) notFound();

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/$/, "");
  const previewUrl = product.previewPath
    ? `${base}/storage/v1/object/public/produk-preview/${product.previewPath}`
    : null;
  const isImage = Boolean(product.previewType?.startsWith("image/"));
  const isPdf = product.previewType === "application/pdf" || product.previewName?.toLowerCase().endsWith(".pdf");

  return (
    <>
      <TopBar settings={settings} />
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
              {product.fileName ? (
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-emerald-700">
                  <FileIcon className="size-3.5" /> File asli : {product.fileName}
                </p>
              ) : null}
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <EyeIcon className="size-5 text-emerald-700" />
                <div>
                  <h2 className="font-semibold">Pratinjau Produk</h2>
                  <p className="text-xs text-slate-500">
                    {previewUrl
                      ? `Lihat isi produk sebelum membeli : ${product.previewName ?? "pratinjau"}`
                      : "Pratinjau membantu calon pembeli melihat isi produk sebelum order."}
                  </p>
                </div>
              </div>
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {previewUrl && isImage ? (
                  <img
                    src={previewUrl}
                    alt={`Pratinjau ${product.name}`}
                    className="mx-auto max-h-[600px] w-full object-contain"
                  />
                ) : previewUrl && isPdf ? (
                  <iframe
                    src={previewUrl}
                    title={`Pratinjau ${product.name}`}
                    className="h-[560px] w-full"
                  />
                ) : previewUrl ? (
                  <div className="grid gap-2 p-6 text-center text-sm text-slate-600">
                    <p>Pratinjau tersedia dalam format berkas khusus.</p>
                    <a
                      href={previewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 font-semibold text-emerald-700 hover:underline"
                    >
                      <EyeIcon className="size-4" /> Buka pratinjau
                    </a>
                  </div>
                ) : (
                  <div className="grid gap-2 p-8 text-center text-sm text-slate-500">
                    <EyeIcon className="mx-auto size-8 text-slate-300" />
                    <p className="font-medium text-slate-700">Pratinjau belum tersedia</p>
                    <p className="text-xs">
                      Untuk produk Excel/ZIP, admin bisa mengunggah screenshot atau PDF pratinjau agar isi produk bisa dilihat calon pembeli.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid content-start gap-5 lg:col-span-2">
            <OrderForm product={product} settings={settings} />
            <PaymentInfo payments={settings.payments} />
          </div>
        </div>
      </main>
      <Footer settings={settings} />
      <BottomNav waAdmin={settings.waAdmin} />
    </>
  );
}