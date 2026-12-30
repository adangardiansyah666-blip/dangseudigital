-- Pengaturan toko yang bisa dikelola admin dari Supabase
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  name text not null,
  tagline text not null default '',
  description text not null default '',
  wa_admin text not null,
  wa_admin_display text not null default '',
  email text not null default '',
  socials jsonb not null default '{}'::jsonb,
  payments jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.site_settings
  (id, name, tagline, description, wa_admin, wa_admin_display, email, socials, payments)
values (
  1,
  'Dangseu Digital',
  'Produk digital praktis untuk UMKM, orang tua, dan kreator.',
  'Toko digital Dangseu Digital : template, e-book, worksheet, dan aplikasi siap pakai. File dikirim langsung setelah pembayaran dikonfirmasi.',
  '6285795483278',
  '0857-9548-3278',
  'adangardiansyah666@gmail.com',
  '{"instagram":"https://instagram.com/dangseu.digital","tiktok":"https://tiktok.com/@dangseu.digital","facebook":"https://www.facebook.com/1629073726945447","youtube":"https://youtube.com/@dangseu.digital"}'::jsonb,
  '[{"id":"bca","type":"bank","name":"BCA","number":"2090663464","holder":"ADANG ARDIANSYAH"},{"id":"seabank","type":"bank","name":"SeaBank","number":"901735083434","holder":"AI WINI NURAINI"},{"id":"dana","type":"ewallet","name":"DANA","number":"085795483278","holder":"ADANG ARDIANSYAH"}]'::jsonb
)
on conflict (id) do nothing;

alter table public.site_settings enable row level security;
-- Hanya server (service_role / DATABASE_URL) yang membaca & menulis pengaturan.
