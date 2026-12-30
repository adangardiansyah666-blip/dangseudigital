"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";
import { swalAlert, swalToast } from "@/lib/swal";
import LogoMark from "./LogoMark";
import { HomeIcon, LoginIcon, LockIcon, MailIcon } from "./icons";

export default function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (signInError) {
      await swalAlert({
        title: "Login gagal",
        text: "Email atau password salah. Silakan coba lagi.",
        icon: "error",
        confirmButtonText: "Coba lagi",
      });
      return;
    }
    await swalToast("Berhasil masuk ke halaman admin", "success");
    const target = next.startsWith("/admin") ? next : "/admin";
    router.push(target);
    router.refresh();
  }

  return (
    <div className="mx-auto grid min-h-screen max-w-md place-items-center bg-slate-50 px-4 py-8">
      <div className="w-full rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm">
        <div className="flex flex-col items-center gap-2">
          <LogoMark className="size-11" />
          <p className="text-lg font-bold text-slate-900">Dangseu Digital</p>
          <p className="text-xs text-slate-500">Halaman Admin</p>
        </div>

        <h1 className="mt-6 text-2xl font-bold tracking-tight">Masuk Admin</h1>
        <p className="mt-1 text-sm text-slate-500">
          Masuk untuk mengelola katalog & pesanan toko di Supabase.
        </p>

        <form onSubmit={submit} className="mt-6 grid gap-4 text-left">
          <label className="grid gap-1 text-sm">
            <span className="font-medium text-slate-700">Email</span>
            <span className="relative block">
              <MailIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="admin@dangseudigital.com"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 outline-none focus:border-emerald-500"
              />
            </span>
          </label>

          <label className="grid gap-1 text-sm">
            <span className="font-medium text-slate-700">Password</span>
            <span className="relative block">
              <LockIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="Password admin"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 outline-none focus:border-emerald-500"
              />
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            <LoginIcon className="size-4" /> {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          <a
            href="/"
            className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
          >
            <HomeIcon className="size-3.5" /> Kembali ke toko
          </a>
        </p>
      </div>
    </div>
  );
}
