export type Product = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  oldPrice?: number;
  category: "template" | "ebook" | "worksheet" | "aplikasi" | "bundle";
  badge?: string;
  gradient: string;
  emoji: string;
  features: string[];
  fileHint: string;
};

// Katalog bebas: tambah produk baru cukup dengan menambah satu objek di sini.
export const products: Product[] = [
  {
    slug: "template-keuangan-umkm",
    name: "Template Keuangan UMKM",
    tagline: "Pembukuan sederhana siap pakai di Excel",
    description:
      "Template Excel untuk mencatat pemasukan, pengeluaran, laba rugi, dan stok UMKM. Sudah diuji rumusnya, tinggal isi data.",
    price: 49000,
    category: "template",
    badge: "Terlaris",
    gradient: "from-emerald-500 to-teal-700",
    emoji: "📊",
    features: [
      "Rekap pemasukan & pengeluaran otomatis",
      "Laporan laba rugi bulanan",
      "Daftar stok & piutang sederhana",
      "Panduan penggunaan",
    ],
    fileHint: "File Excel (.xlsx) + panduan PDF",
  },
  {
    slug: "paket-konten-jualan-umkm",
    name: "Paket Konten Jualan UMKM",
    tagline: "E-book + 10 template Canva siap posting",
    description:
      "E-book praktis berisi strategi konten jualan untuk UMKM, ditambah 10 template desain Canva yang bisa langsung dipakai.",
    price: 39000,
    category: "ebook",
    gradient: "from-orange-500 to-rose-600",
    emoji: "📱",
    features: [
      "E-book PDF lengkap",
      "10 template Canva",
      "Contoh caption & CTA",
      "Kalender konten mingguan",
    ],
    fileHint: "E-book PDF + template Canva (.pptx)",
  },
  {
    slug: "worksheet-anak-paud-tk",
    name: "Worksheet Anak PAUD/TK",
    tagline: "Lembar latihan seru untuk anak 4-6 tahun",
    description:
      "Worksheet PDF 15 halaman : menulis, berhitung, mengenal warna dan bentuk. Siap dicetak untuk belajar di rumah atau sekolah.",
    price: 25000,
    category: "worksheet",
    gradient: "from-sky-500 to-indigo-600",
    emoji: "🎨",
    features: [
      "15 halaman aktivitas",
      "Siap cetak A4",
      "Untuk usia 4-6 tahun",
      "Ringan, tanpa iklan",
    ],
    fileHint: "PDF siap cetak",
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
