"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";
import LogoMark from "./LogoMark";

export default function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (signInError) {
      setError("Login gagal : email atau password salah.");
      return;
    }
    const target = next.startsWith("/admin") ? next : "/admin";
    router.push(target);
    router.refresh();
  }

  return (
    <div className="mx-auto grid min-h-screen max-w-md place-items-center bg-slate-50 px-4">
      <div className="w-full rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex items-center gap-2">
          <LogoMark className="size-9" />
          <div>
            <p className="text-lg font-bold text-slate-900">Dangseu Digital</p>
            <p className="text-xs text-slate-500">Halaman Admin</p>
          </div>
        </div>

        <h1 className="mt-6 text-2xl font-bold tracking-tight">Masuk Admin</h1>
        <p className="mt-1 text-sm text-slate-500">
          Masuk untuk mengelola produk dan melihat pesanan.
        </p>

        <form onSubmit={submit} className="mt-6 grid gap-4">
          <label className="grid gap-1 text-sm">
            <span className="font-medium text-slate-700">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="admin@dangseudigital.com"
              className="rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
            />
          </label>

          <label className="grid gap-1 text-sm">
            <span className="font-medium text-slate-700">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="Password admin"
              className="rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
            />
          </label>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          Kembali ke <a href="/" className="font-semibold text-emerald-700 hover:underline">toko</a>
        </p>
      </div>
    </div>
  );
}
