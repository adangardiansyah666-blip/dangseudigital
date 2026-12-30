"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatusAction } from "@/lib/admin-actions";
import type { OrderStatus } from "@/lib/orders";
import { swalAlert, swalConfirm, swalToast } from "@/lib/swal";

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
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(initialStatus);
  const [pending, startTransition] = useTransition();

  function onChange(next: OrderStatus) {
    const prev = status;
    startTransition(async () => {
      const ok = await swalConfirm({
        title: "Ubah status pesanan?",
        text: `${orderCode} → ${labels[next]}`,
        icon: "question",
        confirmButtonText: "Ya, ubah",
      });
      if (!ok) {
        setStatus(prev);
        return;
      }
      const res = await updateOrderStatusAction(orderCode, next);
      if (!res.ok) {
        setStatus(prev);
        await swalAlert({ title: "Gagal mengubah status", text: res.error, icon: "error" });
        return;
      }
      setStatus(next);
      await swalToast("Status pesanan diperbarui", "success");
      router.refresh();
    });
  }

  return (
    <select
      value={status}
      disabled={pending}
      onChange={(e) => onChange(e.target.value as OrderStatus)}
      className={`rounded-lg border px-2 py-1.5 text-xs font-semibold outline-none ${colors[status]}`}
    >
      {(Object.keys(labels) as OrderStatus[]).map((s) => (
        <option key={s} value={s}>
          {labels[s]}
        </option>
      ))}
    </select>
  );
}
