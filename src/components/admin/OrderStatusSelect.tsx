"use client";

import { useState, useTransition } from "react";
import { updateOrderStatus, type OrderStatus } from "@/lib/orders";

const labels: Record<OrderStatus, string> = {
  baru: "Baru",
  dibayar: "Dibayar",
  dikirim: "Dikirim",
  batal: "Batal",
};

const colors: Record<OrderStatus, string> = {
  baru: "bg-amber-50 text-amber-700 border-amber-200",
  dibayar: "bg-emerald-50 text-emerald-700 border-emerald-200",
  dikirim: "bg-sky-50 text-sky-700 border-sky-200",
  batal: "bg-slate-100 text-slate-500 border-slate-200",
};

export default function OrderStatusSelect({
  orderCode,
  initialStatus,
}: {
  orderCode: string;
  initialStatus: OrderStatus;
}) {
  const [status, setStatus] = useState<OrderStatus>(initialStatus);
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  function onChange(next: OrderStatus) {
    const prev = status;
    setStatus(next);
    setMsg(null);
    startTransition(async () => {
      const res = await updateOrderStatus(orderCode, next);
      if (!res.ok) {
        setStatus(prev);
        setMsg("Gagal simpan");
      } else {
        setMsg("Tersimpan");
        setTimeout(() => setMsg(null), 1500);
      }
    });
  }

  return (
    <div>
      <select
        value={status}
        disabled={isPending}
        onChange={(e) => onChange(e.target.value as OrderStatus)}
        className={`rounded-lg border px-2 py-1.5 text-xs font-semibold outline-none ${colors[status]}`}
      >
        {(Object.keys(labels) as OrderStatus[]).map((s) => (
          <option key={s} value={s}>
            {labels[s]}
          </option>
        ))}
      </select>
      {msg ? <p className="mt-1 text-[11px] text-slate-400">{msg}</p> : null}
    </div>
  );
}
