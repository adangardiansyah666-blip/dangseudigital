import Link from "next/link";
import { payments, site } from "@/data/site";
import BrandIcon from "./BrandIcon";
import LogoMark from "./LogoMark";
import { FbIcon, GearIcon, IgIcon, MailIcon, TiktokIcon, WaIcon, YoutubeIcon } from "./icons";

const socials = [
  { label: "Instagram", href: site.socials.instagram, Icon: IgIcon },
  { label: "TikTok", href: site.socials.tiktok, Icon: TiktokIcon },
  { label: "YouTube", href: site.socials.youtube, Icon: YoutubeIcon },
  { label: "Facebook", href: site.socials.facebook, Icon: FbIcon },
];

export default function Footer() {
  return (
    <footer id="kontak" className="mt-16 border-t border-emerald-950/5 bg-white pb-24 md:pb-10">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <LogoMark />
            <span className="text-lg font-bold">{site.name}</span>
          </div>
          <p className="mt-3 max-w-xs text-justify text-sm text-slate-600">{site.tagline}</p>
          <div className="mt-4 flex items-center gap-2">
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                title={label}
                aria-label={label}
                className="grid size-9 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-emerald-600 hover:text-white"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">Jelajahi</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>
              <Link className="hover:text-emerald-700" href="/">
                Beranda
              </Link>
            </li>
            <li>
              <Link className="hover:text-emerald-700" href="/#katalog">
                Katalog
              </Link>
            </li>
            <li>
              <Link className="hover:text-emerald-700" href="/#tentang">
                Tentang
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">Kontak</h3>
          <ul className="mt-3 space-y-3 text-sm text-slate-600">
            <li>
              <a
                className="inline-flex items-center gap-2 hover:text-emerald-700"
                href={`https://wa.me/${site.waAdmin}`}
                target="_blank"
                rel="noreferrer"
              >
                <WaIcon /> {site.waAdminDisplay}
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-2 hover:text-emerald-700" href={`mailto:${site.email}`}>
                <MailIcon /> {site.email}
              </a>
            </li>
            <li>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-600/30 px-4 py-1.5 font-medium text-emerald-700 transition hover:bg-emerald-50"
              >
                <GearIcon /> Halaman admin
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">Pembayaran</h3>
          <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
            {payments.map((p) => (
              <li key={p.id} className="flex items-center gap-2">
                <BrandIcon id={p.id} name={p.name} size={18} />
                {p.number}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-emerald-950/5 py-4 text-center text-xs text-slate-500">
        © {site.name}. Produk digital, tanpa stok.
      </div>
    </footer>
  );
}
