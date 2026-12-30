"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { PaymentAccount } from "@/data/site";
import type { SiteSettings } from "@/lib/settings";
import { saveSiteSettings } from "@/lib/admin-actions";
import { swalAlert, swalConfirm, swalToast } from "@/lib/swal";
import AdminModal from "./AdminModal";
import { CloseIcon, GearIcon, PlusIcon, SaveIcon, TrashIcon } from "@/components/icons";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-bold text-slate-800">{title}</h3>
      <div className="mt-3 grid gap-3.5">{children}</div>
    </section>
  );
}

export default function SettingsFormModal({
  open,
  settings,
  onClose,
}: {
  open: boolean;
  settings: SiteSettings;
  onClose: () => void;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: settings.name,
    tagline: settings.tagline,
    description: settings.description,
    waAdmin: settings.waAdmin,
    waAdminDisplay: settings.waAdminDisplay,
    email: settings.email,
    socials: { ...settings.socials } as Record<string, string>,
  });
  const [payments, setPayments] = useState<PaymentAccount[]>(settings.payments);
  const [pending, startTransition] = useTransition();

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updatePayment(index: number, key: keyof PaymentAccount, value: string) {
    setPayments((prev) => prev.map((p, i) => (i === index ? { ...p, [key]: value } : p)));
  }

  function addPayment() {
    setPayments((prev) => [
      ...prev,
      { id: `rek-${Date.now()}`, type: "bank", name: "", number: "", holder: "" },
    ]);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await swalConfirm({
      title: "Simpan pengaturan toko?",
      text: "Perubahan langsung tampil di halaman toko.",
      icon: "question",
      confirmButtonText: "Ya, simpan",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await saveSiteSettings({ ...form, payments });
      if (!res.ok) {
        await swalAlert({ title: "Gagal menyimpan", text: res.error, icon: "error" });
        return;
      }
      await swalToast("Pengaturan toko diperbarui", "success");
      onClose();
      router.refresh();
    });
  }

  const footer = (
    <div className="flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={onClose}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
      >
        <CloseIcon className="size-4" /> Batal
      </button>
      <button
        type="submit"
        form="settings-form"
        disabled={pending}
        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        <SaveIcon className="size-4" /> {pending ? "Menyimpan..." : "Simpan"}
      </button>
    </div>
  );

  return (
    <AdminModal
      open={open}
      title="Edit Pengaturan Toko"
      icon={<GearIcon className="size-5 text-emerald-700" />}
      onClose={onClose}
      footer={footer}
    >
      <form id="settings-form" onSubmit={submit} className="grid gap-4 text-sm">
        <Section title="Identitas toko">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Nama toko</span>
              <input
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                required
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
          </div>
          <label className="grid gap-1.5">
            <span className="font-medium text-slate-700">Tagline</span>
            <input
              value={form.tagline}
              onChange={(e) => set("tagline", e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="font-medium text-slate-700">Deskripsi</span>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={3}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">WA Admin (angka)</span>
              <input
                value={form.waAdmin}
                onChange={(e) => set("waAdmin", e.target.value)}
                required
                placeholder="6285795483278"
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">WA Admin (tampilan)</span>
              <input
                value={form.waAdminDisplay}
                onChange={(e) => set("waAdminDisplay", e.target.value)}
                placeholder="0857-9548-3278"
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
          </div>
        </Section>

        <Section title="Rekening pembayaran">
          <div className="grid gap-3">
            {payments.map((p, idx) => (
              <div key={p.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-500">Rekening {idx + 1}</p>
                  <button
                    type="button"
                    onClick={() => setPayments((prev) => prev.filter((_, i) => i !== idx))}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-100"
                  >
                    <TrashIcon className="size-3.5" /> Hapus
                  </button>
                </div>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-4">
                  <label className="grid gap-1">
                    <span className="text-xs font-medium text-slate-600">Tipe</span>
                    <select
                      value={p.type}
                      onChange={(e) => updatePayment(idx, "type", e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
                    >
                      <option value="bank">Bank</option>
                      <option value="ewallet">E-wallet</option>
                    </select>
                  </label>
                  <label className="grid gap-1">
                    <span className="text-xs font-medium text-slate-600">Nama</span>
                    <input
                      value={p.name}
                      onChange={(e) => updatePayment(idx, "name", e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </label>
                  <label className="grid gap-1">
                    <span className="text-xs font-medium text-slate-600">Nomor</span>
                    <input
                      value={p.number}
                      onChange={(e) => updatePayment(idx, "number", e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </label>
                  <label className="grid gap-1">
                    <span className="text-xs font-medium text-slate-600">Atas nama</span>
                    <input
                      value={p.holder}
                      onChange={(e) => updatePayment(idx, "holder", e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addPayment}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-600/30 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            <PlusIcon className="size-3.5" /> Tambah rekening
          </button>
        </Section>

        <Section title="Sosial media">
          <div className="grid gap-3.5 sm:grid-cols-2">
            {Object.keys(form.socials).map((key) => (
              <label key={key} className="grid gap-1.5">
                <span className="font-medium capitalize text-slate-700">{key}</span>
                <input
                  value={form.socials[key] ?? ""}
                  onChange={(e) =>
                    set("socials", { ...form.socials, [key]: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
                />
              </label>
            ))}
          </div>
        </Section>
      </form>
    </AdminModal>
  );
}
