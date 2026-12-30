"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

export default function LogoutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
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
          ? "text-sm text-slate-500 hover:text-red-600 disabled:opacity-60"
          : "rounded-xl px-3 py-2 text-left text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
      }
    >
      {loading ? "Keluar..." : "Keluar"}
    </button>
  );
}
