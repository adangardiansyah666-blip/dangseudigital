import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import TopBar from "@/components/TopBar";
import { getActiveProducts } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import { GridIcon, WaIcon } from "@/components/icons";
import LogoMark from "@/components/LogoMark";
import { rupiah } from "@/lib/format";
import { connection } from "next/server";

export const instant = false;


export default async function Home() {
  await connection();
  const [products, settings] = await Promise.all([getActiveProducts(), getSiteSettings()]);
  return (
    <>
      <TopBar settings={settings} />
      <main className="flex-1">
        <section className="bg-gradient-to-b from-emerald-50 to-transparent">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-2">
            <div>
              <p className="animate-fade-up text-sm font-semibold uppercase tracking-widest text-emerald-700">
                {settings.name}
              </p>
              <h1
                className="animate-fade-up mt-3 text-4xl font-bold tracking-tight text-slate-900 md:text-5xl"
                style={{ animationDelay: "0.05s" }}
              >
                Produk digital siap pakai untuk usaha, belajar, dan berkarya.
              </h1>
              <p
                className="animate-fade-up mt-4 text-justify text-slate-600"
                style={{ animationDelay: "0.1s" }}
              >
                {settings.tagline}
              </p>
              <div
                className="animate-fade-up mt-6 flex flex-wrap gap-3"
                style={{ animationDelay: "0.15s" }}
              >
                <a
                  href="#katalog"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <GridIcon /> Lihat Katalog
                </a>
                <a
                  href={`https://wa.me/${settings.waAdmin}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-600/30 px-6 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                >
                  <WaIcon /> Tanya Admin
                </a>
              </div>
              <ul
                className="animate-fade-up mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500"
                style={{ animationDelay: "0.2s" }}
              >
                <li>✓ Tanpa stok</li>
                <li>✓ Kirim via WA/email</li>
                <li>✓ Garansi file</li>
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-sm">
              <div className="animate-grow absolute inset-8 -z-10 rounded-full bg-emerald-300/50 blur-3xl" />
              <div className="animate-pop rounded-[2rem] border border-emerald-950/5 bg-white p-4 shadow-2xl shadow-emerald-900/10 transition duration-500 hover:scale-[1.02]">
                <div className="animate-float rounded-3xl bg-gradient-to-b from-emerald-600 to-emerald-800 p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <LogoMark className="size-7" />
                      <span className="text-sm font-semibold">Dangseu Digital</span>
                    </div>
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px]">Katalog</span>
                  </div>
                  <div className="mt-4 grid gap-2">
                    {products.slice(0, 3).map((p) => (
                      <div key={p.slug} className="flex items-center gap-3 rounded-xl bg-white/10 p-2">
                        <span className={`grid size-9 place-items-center rounded-lg bg-gradient-to-br ${p.gradient} text-lg`}>
                          {p.emoji}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium">{p.name}</p>
                          <p className="text-[10px] text-white/70">{rupiah(p.price)}</p>
                        </div>
                        <span className="text-white/60">→</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 rounded-full bg-white py-2 text-center text-xs font-semibold text-emerald-700">
                    Order via WhatsApp
                  </div>
                </div>
              </div>

              <div
                className="animate-float-slow absolute -left-4 top-10 rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-lg"
                style={{ animationDelay: "0.8s" }}
              >
                📦 Produk Digital
              </div>
              <div
                className="animate-float absolute -right-3 top-1/2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-lg"
                style={{ animationDelay: "1.6s" }}
              >
                💻 Web & Mobile
              </div>
              <div
                className="animate-float-slow absolute -bottom-3 left-8 rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-lg"
                style={{ animationDelay: "2.4s" }}
              >
                ⚡ Kirim Instan
              </div>
            </div>
          </div>
        </section>

        <section id="katalog" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Katalog Produk</h2>
            <p className="mt-1 text-sm text-slate-500">
              {products.length} produk digital, semua tanpa stok & langsung kirim.
            </p>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </section>

        <section id="tentang" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10 sm:px-6">
          <div className="rounded-3xl bg-emerald-900 px-6 py-10 text-white md:px-10">
            <h2 className="text-2xl font-bold tracking-tight">Tentang Dangseu Digital</h2>
            <p className="mt-3 text-justify text-emerald-50/90">
              Kami membuat dan menjual produk digital praktis : template Excel, e-book, worksheet anak,
              dan aplikasi kecil. Kami juga menerima pesanan aplikasi custom skala berat, web maupun
              mobile : sistem informasi, dashboard, toko online, hingga aplikasi multiplatform.
              Semua file produk digital dikirim via WhatsApp atau email setelah pembayaran dikonfirmasi
              admin; untuk proyek aplikasi, diskusikan kebutuhanmu dengan admin untuk penawaran dan
              jadwal pengerjaan.
            </p>
            <ul className="mt-5 grid gap-2 text-sm text-emerald-50/90 sm:grid-cols-2">
              <li>✓ File dikirim maksimal 1-24 jam</li>
              <li>✓ Garansi file rusak : kirim ulang gratis</li>
              <li>✓ Bisa request custom</li>
              <li>✓ Terima pesanan aplikasi web & mobile</li>
            </ul>
          </div>
        </section>
      </main>
      <Footer settings={settings} />
      <BottomNav waAdmin={settings.waAdmin} />
    </>
  );
}
