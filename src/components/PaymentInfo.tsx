import { payments as defaultPayments, type PaymentAccount } from "@/data/site";
import BrandIcon from "./BrandIcon";
import CopyButton from "./CopyButton";

export default function PaymentInfo({ payments = defaultPayments }: { payments?: PaymentAccount[] }) {
  return (
    <div className="rounded-2xl border border-emerald-950/5 bg-white p-5">
      <h3 className="font-semibold text-slate-900">Pembayaran</h3>
      <p className="mt-1 text-sm text-slate-500">
        Transfer ke salah satu rekening berikut, lalu konfirmasi via WhatsApp.
      </p>
      <ul className="mt-4 space-y-3">
        {payments.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-3">
              <BrandIcon id={p.id} name={p.name} size={28} />
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  {p.type === "bank" ? "Bank" : "E-wallet"} : {p.name}
                </p>
                <p className="font-mono text-sm font-semibold text-slate-900">{p.number}</p>
                <p className="text-xs text-slate-500">a.n. {p.holder}</p>
              </div>
            </div>
            <CopyButton text={p.number} />
          </li>
        ))}
      </ul>
    </div>
  );
}
