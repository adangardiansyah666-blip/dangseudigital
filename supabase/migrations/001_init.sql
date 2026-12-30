-- Skema awal toko Dangseu Digital
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  price integer not null check (price >= 0),
  old_price integer check (old_price is null or old_price >= 0),
  category text not null default 'template',
  badge text,
  gradient text not null default 'from-emerald-500 to-teal-700',
  emoji text not null default '📦',
  features text[] not null default '{}',
  file_hint text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  created_at timestamptz not null default now(),
  product_slug text not null references public.products(slug) on update cascade,
  product_name text not null,
  qty integer not null check (qty > 0),
  amount integer not null check (amount >= 0),
  customer_name text not null,
  customer_contact text not null,
  payment_method text not null,
  note text,
  status text not null default 'baru' check (status in ('baru', 'dibayar', 'dikirim', 'batal'))
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

-- Seed 3 produk awal (aman dijalankan ulang)
insert into public.products (slug, name, tagline, description, price, old_price, category, badge, gradient, emoji, features, file_hint, active)
values
  (
    'template-keuangan-umkm',
    'Template Keuangan UMKM',
    'Pembukuan sederhana siap pakai di Excel',
    'Template Excel untuk mencatat pemasukan, pengeluaran, laba rugi, dan stok UMKM. Sudah diuji rumusnya, tinggal isi data.',
    49000,
    null,
    'template',
    'Terlaris',
    'from-emerald-500 to-teal-700',
    '📊',
    array['Rekap pemasukan & pengeluaran otomatis','Laporan laba rugi bulanan','Daftar stok & piutang sederhana','Panduan penggunaan'],
    'File Excel (.xlsx) + panduan PDF',
    true
  ),
  (
    'paket-konten-jualan-umkm',
    'Paket Konten Jualan UMKM',
    'E-book + 10 template Canva siap posting',
    'E-book praktis berisi strategi konten jualan untuk UMKM, ditambah 10 template desain Canva yang bisa langsung dipakai.',
    39000,
    null,
    'ebook',
    null,
    'from-orange-500 to-rose-600',
    '📱',
    array['E-book PDF lengkap','10 template Canva','Contoh caption & CTA','Kalender konten mingguan'],
    'E-book PDF + template Canva (.pptx)',
    true
  ),
  (
    'worksheet-anak-paud-tk',
    'Worksheet Anak PAUD/TK',
    'Lembar latihan seru untuk anak 4-6 tahun',
    'Worksheet PDF 15 halaman : menulis, berhitung, mengenal warna dan bentuk. Siap dicetak untuk belajar di rumah atau sekolah.',
    25000,
    null,
    'worksheet',
    null,
    'from-sky-500 to-indigo-600',
    '🎨',
    array['15 halaman aktivitas','Siap cetak A4','Untuk usia 4-6 tahun','Ringan, tanpa iklan'],
    'PDF siap cetak',
    true
  )
on conflict (slug) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  description = excluded.description,
  price = excluded.price,
  old_price = excluded.old_price,
  category = excluded.category,
  badge = excluded.badge,
  gradient = excluded.gradient,
  emoji = excluded.emoji,
  features = excluded.features,
  file_hint = excluded.file_hint,
  active = excluded.active,
  updated_at = now();

-- RLS
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Produk: publik boleh baca produk aktif
drop policy if exists "public read active products" on public.products;
create policy "public read active products"
  on public.products for select
  to anon, authenticated
  using (active = true);

-- Orders: tidak ada policy insert/select untuk anon/authenticated.
-- Penulisan & pembacaan order dilakukan lewat server (service_role) saja.
