import Link from "next/link";
import { site } from "@/data/site";

function IconHome() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
      <path d="M3 10.5 12 3l9 7.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 9.5V21h14V9.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconGrid() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function IconChat() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
      <path d="M21 12a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function makeItems(waAdmin: string) {
  return [
    { label: "Beranda", href: "/", Icon: IconHome },
    { label: "Katalog", href: "/#katalog", Icon: IconGrid },
    { label: "WhatsApp", href: `https://wa.me/${waAdmin}`, Icon: IconChat },
  ];
}

export default function BottomNav({ waAdmin = site.waAdmin }: { waAdmin?: string }) {
  const items = makeItems(waAdmin);
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-emerald-950/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-3">
        {items.map(({ label, href, Icon }) =>
          href.startsWith("http") ? (
            <a key={label} href={href} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-1 py-2.5 text-xs font-medium text-slate-500">
              <Icon />
              {label}
            </a>
          ) : (
            <Link key={label} href={href} className="flex flex-col items-center gap-1 py-2.5 text-xs font-medium text-slate-500">
              <Icon />
              {label}
            </Link>
          ),
        )}
      </div>
    </nav>
  );
}
