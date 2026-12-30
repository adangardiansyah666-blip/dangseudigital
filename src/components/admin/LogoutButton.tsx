"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";
import { swalConfirm, swalToast } from "@/lib/swal";
import { LogoutIcon } from "@/components/icons";

export default function LogoutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    const ok = await swalConfirm({
      title: "Keluar dari admin?",
      text: "Sesi admin akan diakhiri.",
      icon: "question",
      confirmButtonText: "Ya, keluar",
      cancelButtonText: "Batal",
    });
    if (!ok) return;

    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    await swalToast("Berhasil keluar", "success");
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={loading}
      className={
        compact
          ? "inline-flex items-center gap-1 text-sm text-slate-500 hover:text-red-600 disabled:opacity-60"
          : "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
      }
    >
      <LogoutIcon className="size-4" /> {loading ? "Keluar..." : "Keluar"}
    </button>
  );
}
