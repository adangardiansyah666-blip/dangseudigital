import Link from "next/link";
import type { ProductWithFiles } from "@/lib/products";
import { rupiah } from "@/lib/format";
import { EyeIcon, StarIcon } from "./icons";

export default function ProductCard({ product }: { product: ProductWithFiles }) {
  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group overflow-hidden rounded-2xl border border-emerald-950/5 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className={`relative flex h-36 items-center justify-center bg-gradient-to-br ${product.gradient}`}>
        <span className="text-5xl drop-shadow">{product.emoji}</span>
        {product.badge ? (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <StarIcon className="size-3" /> {product.badge}
          </span>
        ) : null}
        {product.previewPath ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-900/70 px-2.5 py-1 text-[11px] font-semibold text-white">
            <EyeIcon className="size-3" /> Pratinjau
          </span>
        ) : null}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-slate-900 group-hover:text-emerald-700">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-500">{product.tagline}</p>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-bold text-emerald-700">{rupiah(product.price)}</span>
          {product.oldPrice ? (
            <span className="text-sm text-slate-400 line-through">{rupiah(product.oldPrice)}</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
