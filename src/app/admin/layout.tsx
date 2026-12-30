import type { ReactNode } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import AdminNav from "@/components/admin/AdminNav";
import LogoutButton from "@/components/admin/LogoutButton";
import LogoMark from "@/components/LogoMark";
import { HomeIcon } from "@/components/icons";
import { getAdminSession } from "@/lib/supabase/session";

export const instant = false;

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await connection();
  const user = await getAdminSession();
  if (!user) redirect("/login");

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 md:hidden">
        <Link href="/admin" className="flex items-center gap-2 font-bold">
          <LogoMark className="size-7" />
          Admin
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/" className="inline-flex items-center gap-1 text-sm text-emerald-700">
            <HomeIcon className="size-4" /> Lihat toko
          </Link>
          <LogoutButton compact />
        </div>
      </header>

      <div className="flex">
        <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white md:block">
          <div className="sticky top-0 flex h-screen flex-col p-4">
            <Link href="/admin" className="flex items-center gap-2 px-2 py-3 text-lg font-bold">
              <LogoMark />
              Dangseu Admin
            </Link>
            <AdminNav variant="sidebar" />
            <div className="mt-auto">
              <p className="truncate rounded-xl px-3 py-2 text-xs text-slate-400" title={user.email ?? ""}>
                {user.email ?? "Admin"}
              </p>
              <LogoutButton />
              <Link href="/" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-500 hover:bg-slate-100">
                <HomeIcon className="size-4" /> Kembali ke toko
              </Link>
            </div>
          </div>
        </aside>

        <main className="min-h-screen w-full flex-1 px-4 py-6 pb-24 md:px-8 md:pb-8">{children}</main>
      </div>

      <AdminNav variant="bottom" />
    </div>
  );
}
