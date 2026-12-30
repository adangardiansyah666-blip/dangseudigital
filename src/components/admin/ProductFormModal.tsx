"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Product } from "@/data/products";
import { saveProduct, type ProductInput } from "@/lib/admin-actions";
import { swalAlert, swalConfirm, swalToast } from "@/lib/swal";
import AdminModal from "./AdminModal";
import { BoxIcon, CloseIcon, SaveIcon } from "@/components/icons";

const emptyInput: ProductInput = {
  slug: "",
  name: "",
  tagline: "",
  description: "",
  price: 0,
  oldPrice: null,
  category: "template",
  badge: "",
  gradient: "from-emerald-500 to-teal-700",
  emoji: "📦",
  featuresText: "",
  fileHint: "",
  active: true,
};

export default function ProductFormModal({
  open,
  product,
  onClose,
}: {
  open: boolean;
  product: Product | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const isEdit = Boolean(product);
  const [form, setForm] = useState<ProductInput>(() =>
    product
      ? {
          slug: product.slug,
          name: product.name,
          tagline: product.tagline,
          description: product.description,
          price: product.price,
          oldPrice: product.oldPrice ?? null,
          category: product.category,
          badge: product.badge ?? "",
          gradient: product.gradient,
          emoji: product.emoji,
          featuresText: product.features.join("\n"),
          fileHint: product.fileHint,
          active: true,
        }
      : emptyInput,
  );
  const [pending, startTransition] = useTransition();

  function set<K extends keyof ProductInput>(key: K, value: ProductInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await swalConfirm({
      title: isEdit ? "Simpan perubahan produk?" : "Tambahkan produk ini?",
      text: form.name,
      icon: "question",
      confirmButtonText: "Ya, simpan",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await saveProduct(form, isEdit);
      if (!res.ok) {
        await swalAlert({ title: "Gagal menyimpan", text: res.error, icon: "error" });
        return;
      }
      await swalToast(isEdit ? "Produk diperbarui" : "Produk ditambahkan", "success");
      onClose();
      router.refresh();
    });
  }

  return (
    <AdminModal
      open={open}
      title={isEdit ? "Edit Produk" : "Tambah Produk"}
      icon={<BoxIcon className="size-5 text-emerald-700" />}
      onClose={onClose}
    >
      <form onSubmit={submit} className="grid gap-3 text-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1">
            <span className="font-medium text-slate-700">Slug</span>
            <input
              value={form.slug}
              onChange={(e) => set("slug", e.target.value)}
              disabled={isEdit}
              required
              placeholder="template-keuangan-umkm"
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500 disabled:bg-slate-100"
            />
          </label>
          <label className="grid gap-1">
            <span className="font-medium text-slate-700">Nama produk</span>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              required
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>
        </div>

        <label className="grid gap-1">
          <span className="font-medium text-slate-700">Tagline</span>
          <input
            value={form.tagline}
            onChange={(e) => set("tagline", e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
          />
        </label>

        <label className="grid gap-1">
          <span className="font-medium text-slate-700">Deskripsi</span>
          <textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            rows={3}
            className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1">
            <span className="font-medium text-slate-700">Harga (Rp)</span>
            <input
              type="number"
              min={0}
              value={form.price}
              onChange={(e) => set("price", Number(e.target.value) || 0)}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>
          <label className="grid gap-1">
            <span className="font-medium text-slate-700">Harga lama (opsional)</span>
            <input
              type="number"
              min={0}
              value={form.oldPrice ?? ""}
              onChange={(e) => set("oldPrice", e.target.value ? Number(e.target.value) : null)}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>
          <label className="grid gap-1">
            <span className="font-medium text-slate-700">Kategori</span>
            <select
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            >
              <option value="template">Template</option>
              <option value="ebook">E-book</option>
              <option value="worksheet">Worksheet</option>
              <option value="aplikasi">Aplikasi</option>
              <option value="bundle">Bundle</option>
            </select>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1">
            <span className="font-medium text-slate-700">Badge</span>
            <input
              value={form.badge}
              onChange={(e) => set("badge", e.target.value)}
              placeholder="Terlaris"
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>
          <label className="grid gap-1">
            <span className="font-medium text-slate-700">Emoji</span>
            <input
              value={form.emoji}
              onChange={(e) => set("emoji", e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>
          <label className="grid gap-1">
            <span className="font-medium text-slate-700">Gradient Tailwind</span>
            <input
              value={form.gradient}
              onChange={(e) => set("gradient", e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>
        </div>

        <label className="grid gap-1">
          <span className="font-medium text-slate-700">Fitur (satu per baris)</span>
          <textarea
            value={form.featuresText}
            onChange={(e) => set("featuresText", e.target.value)}
            rows={4}
            className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
          />
        </label>

        <label className="grid gap-1">
          <span className="font-medium text-slate-700">Format file</span>
          <input
            value={form.fileHint}
            onChange={(e) => set("fileHint", e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
          />
        </label>

        <label className="flex items-center gap-2 font-medium text-slate-700">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => set("active", e.target.checked)}
            className="size-4 accent-emerald-600"
          />
          Aktif tampil di toko
        </label>

        <div className="mt-2 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <CloseIcon className="size-4" /> Batal
          </button>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            <SaveIcon className="size-4" /> {pending ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}
