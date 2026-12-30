"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/data/site";
import type { SiteSettings } from "@/lib/settings";
import { WaIcon } from "./icons";
import LogoMark from "./LogoMark";

const menu = [
  { label: "Beranda", href: "/", id: "beranda" },
  { label: "Katalog", href: "/#katalog", id: "katalog" },
  { label: "Tentang", href: "/#tentang", id: "tentang" },
  { label: "Kontak", href: "/#kontak", id: "kontak" },
];

const sectionIds = ["katalog", "tentang", "kontak"];

export default function TopBar({ settings = site }: { settings?: Pick<SiteSettings, "name" | "waAdmin"> }) {
  const pathname = usePathname();
  const [active, setActive] = useState("beranda");

  useEffect(() => {
    if (pathname !== "/") {
      setActive("");
      return;
    }

    function onScroll() {
      const offset = 140;
      let current = "beranda";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) current = id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = "kontak";
      setActive(current);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-950/5 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <LogoMark />
          <span className="text-lg font-bold tracking-tight">{settings.name}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {menu.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              aria-current={active === item.id ? "true" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                active === item.id
                  ? "bg-emerald-100 font-semibold text-emerald-800"
                  : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <a
            href={`https://wa.me/${settings.waAdmin}`}
            target="_blank"
            rel="noreferrer"
            className="ml-2 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <WaIcon /> Chat Admin
          </a>
        </nav>

        <a
          href={`https://wa.me/${settings.waAdmin}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white md:hidden"
        >
          <WaIcon className="size-4" /> WA Admin
        </a>
      </div>
    </header>
  );
}
