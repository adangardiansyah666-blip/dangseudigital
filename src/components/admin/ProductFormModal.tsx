"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ProductWithFiles } from "@/lib/products";
import { getProductFileUrl, saveProductForm } from "@/lib/admin-actions";
import { swalAlert, swalConfirm, swalToast } from "@/lib/swal";
import AdminModal from "./AdminModal";
import {
  BoxIcon,
  CloseIcon,
  DownloadIcon,
  FileIcon,
  ImageIcon,
  SaveIcon,
} from "@/components/icons";

function formatSize(bytes: number | null) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function Section({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-bold text-slate-800">{title}</h3>
      {desc ? <p className="mt-0.5 text-xs text-slate-400">{desc}</p> : null}
      <div className="mt-3 grid gap-3.5">{children}</div>
    </section>
  );
}

export default function ProductFormModal({
  open,
  product,
  onClose,
}: {
  open: boolean;
  product: ProductWithFiles | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const isEdit = Boolean(product);
  const [pending, startTransition] = useTransition();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("active", fd.get("active") ? "true" : "false");
    if (isEdit && product) fd.set("slug", product.slug);

    const ok = await swalConfirm({
      title: isEdit ? "Simpan perubahan produk?" : "Tambahkan produk ini?",
      text: String(fd.get("name") || ""),
      icon: "question",
      confirmButtonText: "Ya, simpan",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await saveProductForm(fd, isEdit);
      if (!res.ok) {
        await swalAlert({ title: "Gagal menyimpan", text: res.error, icon: "error" });
        return;
      }
      await swalToast(isEdit ? "Produk diperbarui" : "Produk ditambahkan", "success");
      onClose();
      router.refresh();
    });
  }

  async function downloadOriginal() {
    if (!product?.filePath) return;
    const url = await getProductFileUrl(product.slug);
    if (!url) {
      await swalAlert({ title: "File belum ada", text: "Unggah file asli produk terlebih dahulu.", icon: "warning" });
      return;
    }
    window.open(url, "_blank", "noopener");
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
        form="product-form"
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
      title={isEdit ? "Edit Produk" : "Tambah Produk"}
      icon={<BoxIcon className="size-5 text-emerald-700" />}
      onClose={onClose}
      footer={footer}
    >
      <form id="product-form" onSubmit={submit} className="grid gap-4 text-sm">
        <Section title="Informasi dasar" desc="Judul dan penjelasan yang tampil di halaman toko.">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Slug</span>
              <input
                name="slug"
                defaultValue={product?.slug ?? ""}
                readOnly={isEdit}
                required
                placeholder="template-keuangan-umkm"
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500 read-only:cursor-not-allowed read-only:bg-slate-100 read-only:text-slate-500"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Nama produk</span>
              <input
                name="name"
                defaultValue={product?.name ?? ""}
                required
                placeholder="Template Keuangan UMKM"
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
          </div>

          <label className="grid gap-1.5">
            <span className="font-medium text-slate-700">Tagline</span>
            <input
              name="tagline"
              defaultValue={product?.tagline ?? ""}
              placeholder="Pembukuan sederhana siap pakai di Excel"
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>

          <label className="grid gap-1.5">
            <span className="font-medium text-slate-700">Deskripsi</span>
            <textarea
              name="description"
              defaultValue={product?.description ?? ""}
              rows={3}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>
        </Section>

        <Section title="Harga & kategori">
          <div className="grid gap-3.5 sm:grid-cols-3">
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Harga (Rp)</span>
              <input
                name="price"
                type="number"
                min={0}
                defaultValue={product?.price ?? 0}
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Harga lama (opsional)</span>
              <input
                name="oldPrice"
                type="number"
                min={0}
                defaultValue={product?.oldPrice ?? ""}
                placeholder="Kosongkan"
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Kategori</span>
              <select
                name="category"
                defaultValue={product?.category ?? "template"}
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
          <label className="flex items-center gap-2 font-medium text-slate-700">
            <input
              type="checkbox"
              name="active"
              defaultChecked={product?.active ?? true}
              className="size-4 accent-emerald-600"
            />
            Aktif tampil di toko
          </label>
        </Section>

        <Section
          title="File asli & pratinjau"
          desc="File asli tersimpan privat di Supabase Storage. Calon pembeli melihat pratinjau di halaman produk."
        >
          {product?.fileName ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs text-emerald-900">
              <span className="inline-flex items-center gap-2 font-medium">
                <FileIcon className="size-4" /> {product.fileName} ({formatSize(product.fileSize)})
              </span>
              <button
                type="button"
                onClick={downloadOriginal}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                <DownloadIcon className="size-3.5" /> Unduh file asli
              </button>
            </div>
          ) : null}

          <label className="grid gap-1.5">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <FileIcon className="size-4 text-emerald-700" /> File asli produk
            </span>
            <input
              name="originalFile"
              type="file"
              className="block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />
            <span className="text-xs text-slate-400">Maks 25 MB. Kosongkan jika tidak mengganti file.</span>
          </label>

          <label className="grid gap-1.5">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <ImageIcon className="size-4 text-sky-700" /> File pratinjau (opsional)
            </span>
            <input
              name="previewFile"
              type="file"
              accept="application/pdf,image/*"
              className="block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-sky-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />
            <span className="text-xs text-slate-400">
              PDF atau gambar, maks 15 MB. Jika file asli PDF/gambar, otomatis dipakai sebagai pratinjau. Untuk Excel/ZIP, unggah screenshot atau PDF pratinjau di sini agar calon pembeli bisa melihat isinya.
            </span>
          </label>
        </Section>

        <Section title="Fitur & format file">
          <label className="grid gap-1.5">
            <span className="font-medium text-slate-700">Daftar fitur (satu per baris)</span>
            <textarea
              name="features"
              defaultValue={product?.features.join("\n") ?? ""}
              rows={4}
              placeholder={"Rekap otomatis\nLaporan bulanan\nPanduan penggunaan"}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>
          <label className="grid gap-1.5">
            <span className="font-medium text-slate-700">Format file (teks singkat)</span>
            <input
              name="fileHint"
              defaultValue={product?.fileHint ?? ""}
              placeholder="File Excel (.xlsx) + panduan PDF"
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
            />
          </label>
        </Section>

        <details className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
          <summary className="cursor-pointer font-medium text-slate-600">
            Opsi tampilan lanjutan (badge, emoji, warna kartu)
          </summary>
          <div className="mt-3 grid gap-3.5 sm:grid-cols-3">
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Badge</span>
              <input
                name="badge"
                defaultValue={product?.badge ?? ""}
                placeholder="Terlaris"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Emoji</span>
              <input
                name="emoji"
                defaultValue={product?.emoji ?? "📦"}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Gradient Tailwind</span>
              <input
                name="gradient"
                defaultValue={product?.gradient ?? "from-emerald-500 to-teal-700"}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-emerald-500"
              />
            </label>
          </div>
        </details>
      </form>
    </AdminModal>
  );
}
