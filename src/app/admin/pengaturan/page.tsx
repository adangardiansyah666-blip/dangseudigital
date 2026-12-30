import { payments, site } from "@/data/site";
import BrandIcon from "@/components/BrandIcon";
import { ArrowRightIcon } from "@/components/icons";

export default function AdminSettings() {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-bold tracking-tight">Pengaturan</h1>
      <p className="mt-1 text-sm text-slate-500">
        Konfigurasi toko ada di <code className="rounded bg-slate-100 px-1">src/data/site.ts</code> dan{" "}
        <code className="rounded bg-slate-100 px-1">src/data/products.ts</code>.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Identitas toko</h2>
          <dl className="mt-3 grid gap-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Nama</dt>
              <dd className="font-medium">{site.name}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">WA Admin</dt>
              <dd className="font-medium">{site.waAdminDisplay}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Email</dt>
              <dd className="font-medium">{site.email}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Rekening pembayaran</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {payments.map((p) => (
              <li key={p.id} className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
                <BrandIcon id={p.id} name={p.name} size={20} />
                <div>
                  <p className="font-medium">
                    {p.name} : {p.number}
                  </p>
                  <p className="text-xs text-slate-500">a.n. {p.holder}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Sosmed</h2>
        <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          {Object.entries(site.socials).map(([name, url]) => (
            <li key={name} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2">
              <span className="capitalize text-slate-500">{name}</span>
              <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline">
                Buka <ArrowRightIcon className="size-4" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-4 text-xs text-slate-400">
        Catatan : produk dan pesanan dikelola lewat menu Produk dan Pesanan (tambah/edit/hapus via modal, dikonfirmasi dengan SweetAlert).
      </p>
    </div>
  );
}
