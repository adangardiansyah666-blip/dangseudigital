import { Suspense } from "react";
import { getSiteSettings } from "@/lib/settings";
import BrandIcon from "@/components/BrandIcon";
import AdminSkeleton from "@/components/admin/AdminSkeleton";
import SettingsView from "@/components/admin/SettingsView";
import { ArrowRightIcon } from "@/components/icons";

async function SettingsData() {
  const settings = await getSiteSettings();
  return (
    <>
      <div className="mt-5 flex justify-end">
        <SettingsView settings={settings} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Identitas toko</h2>
          <dl className="mt-3 grid gap-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Nama</dt>
              <dd className="font-medium">{settings.name}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">WA Admin</dt>
              <dd className="font-medium">{settings.waAdminDisplay}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Email</dt>
              <dd className="font-medium">{settings.email}</dd>
            </div>
            <div className="border-t border-slate-100 pt-2">
              <dt className="text-slate-500">Tagline</dt>
              <dd className="mt-1 text-slate-700">{settings.tagline}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Rekening pembayaran</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {settings.payments.map((p) => (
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
          {Object.entries(settings.socials).map(([name, url]) => (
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
        Semua pengaturan di atas tersimpan di Supabase dan langsung berlaku di halaman toko.
      </p>
    </>
  );
}

export default function AdminSettings() {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-bold tracking-tight">Pengaturan</h1>
      <p className="mt-1 text-sm text-slate-500">
        Kelola identitas toko, rekening pembayaran, dan sosial media langsung dari Supabase.
      </p>
      <Suspense fallback={<AdminSkeleton variant="settings" />}>
        <SettingsData />
      </Suspense>
    </div>
  );
}
