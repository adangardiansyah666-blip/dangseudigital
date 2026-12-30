-- Kolom file asli & pratinjau produk
alter table public.products
  add column if not exists file_path text,
  add column if not exists file_name text,
  add column if not exists file_size integer,
  add column if not exists file_type text,
  add column if not exists preview_path text,
  add column if not exists preview_name text,
  add column if not exists preview_type text;

-- Bucket privat untuk file asli (hanya admin/server yang bisa akses)
insert into storage.buckets (id, name, public)
values ('produk-file', 'produk-file', false)
on conflict (id) do nothing;

-- Bucket publik untuk pratinjau yang boleh dilihat calon pembeli
insert into storage.buckets (id, name, public)
values ('produk-preview', 'produk-preview', true)
on conflict (id) do nothing;

-- Publik hanya boleh membaca pratinjau
drop policy if exists "public read produk preview" on storage.objects;
create policy "public read produk preview"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'produk-preview');

-- File asli tidak dibuka ke publik; akses lewat server (service_role)
