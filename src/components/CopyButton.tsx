"use client";

import { swalAlert, swalToast } from "@/lib/swal";
import { CopyIcon } from "./icons";

export default function CopyButton({ text }: { text: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      await swalToast("Berhasil disalin", "success");
    } catch {
      await swalAlert({
        title: "Gagal menyalin",
        text: "Salin manual atau izinkan akses clipboard.",
        icon: "error",
      });
    }
  }

  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-1 rounded-full border border-emerald-600/20 px-2.5 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50"
      type="button"
    >
      <CopyIcon className="size-3.5" /> Salin
    </button>
  );
}
