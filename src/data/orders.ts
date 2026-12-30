// Catatan pesanan sederhana. Sementara pesanan masuk lewat WhatsApp,
// admin bisa mencatatnya manual di sini (atau nanti otomatis dari Supabase).
export type Order = {
  id: string;
  date: string; // YYYY-MM-DD
  productSlug: string;
  qty: number;
  amount: number;
  status: "baru" | "dibayar" | "dikirim";
};

export const orders: Order[] = [
  // Contoh format:
  // { id: "INV-001", date: "2026-12-21", productSlug: "template-keuangan-umkm", qty: 1, amount: 49000, status: "dibayar" },
];
