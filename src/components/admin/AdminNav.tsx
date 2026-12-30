"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { label: "Dashboard", href: "/admin", icon: "📊" },
  { label: "Produk", href: "/admin/produk", icon: "📦" },
  { label: "Pesanan", href: "/admin/pesanan", icon: "🧾" },
  { label: "Pengaturan", href: "/admin/pengaturan", icon: "⚙️" },
];

export default function AdminNav({ variant }: { variant: "sidebar" | "bottom" }) {
  const pathname = usePathname();
  const active = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  if (variant === "bottom") {
    return (
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            prefetch={true}
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
              active(item.href) ? "text-emerald-700" : "text-slate-500"
            }`}
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav className="mt-2 grid gap-1">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
            active(item.href)
              ? "bg-emerald-50 text-emerald-700"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span>{item.icon}</span>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
