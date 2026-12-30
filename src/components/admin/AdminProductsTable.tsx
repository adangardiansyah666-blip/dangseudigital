"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ProductWithFiles } from "@/lib/products";
import { rupiah } from "@/lib/format";
import { deleteProduct } from "@/lib/admin-actions";
import { swalAlert, swalConfirm, swalToast } from "@/lib/swal";
import ProductFormModal from "./ProductFormModal";
import {
  EyeIcon,
  FileIcon,
  ImageIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/icons";

export default function AdminProductsTable({ products }: { products: ProductWithFiles[] }) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState<ProductWithFiles | null>(null);
  const [pending, startTransition] = useTransition();

  function openAdd() {
    setSelected(null);
    setModalOpen(true);
  }

  function openEdit(p: ProductWithFiles) {
    setSelected(p);
    setModalOpen(true);
  }

  function handleDelete(p: ProductWithFiles) {
    startTransition(async () => {
      const ok = await swalConfirm({
        title: "Hapus produk?",
        text: `${p.name} akan dihapus permanen.`,
        icon: "warning",
        confirmButtonText: "Ya, hapus",
      });
      if (!ok) return;
      const res = await deleteProduct(p.slug);
      if (!res.ok) {
        await swalAlert({ title: "Gagal menghapus", text: res.error, icon: "error" });
        return;
      }
      await swalToast("Produk dihapus", "success");
      router.refresh();
    });
  }

  return (
    <>
      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <PlusIcon className="size-4" /> Tambah Produk
        </button>
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">Produk</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Harga</th>
              <th className="px-4 py-3">File</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.slug}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-lg bg-slate-100">{p.emoji}</span>
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-slate-400">{p.tagline}</p>
                      <div className="mt-1 flex flex-wrap gap-2 text-[11px]">
                        {p.fileName ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <FileIcon className="size-3" /> {p.fileName}
                          </span>
                        ) : (
                          <span className="text-slate-400">Belum ada file asli</span>
                        )}
                        {p.previewPath ? (
                          <span className="inline-flex items-center gap-1 text-sky-700">
                            <ImageIcon className="size-3" /> Pratinjau aktif
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 capitalize">{p.category}</td>
                <td className="px-4 py-3 font-semibold text-emerald-700">{rupiah(p.price)}</td>
                <td className="px-4 py-3 text-slate-500">{p.fileHint}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      href={`/produk/${p.slug}`}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                    >
                      <EyeIcon className="size-4" /> Lihat
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-50"
                    >
                      <PencilIcon className="size-4" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      disabled={pending}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                    >
                      <TrashIcon className="size-4" /> Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ProductFormModal
        key={selected?.slug ?? "new"}
        open={modalOpen}
        product={selected}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
