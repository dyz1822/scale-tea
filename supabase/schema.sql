-- Skema Basis Data PostgreSQL (Supabase) untuk SCALE-TEA
-- Memenuhi prinsip isolasi data antar-gerai (Row-Level Security) & UU PDP No. 27/2022
-- Sistem TIDAK menyimpan data pribadi pembeli akhir (konsumen es teh).

create table if not exists public.gerai (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  kode_gerai text not null unique,
  nama_tampilan text not null,
  wilayah text,
  created_at timestamptz not null default now()
);

create table if not exists public.resep_takaran (
  id uuid primary key default gen_random_uuid(),
  gerai_id uuid not null references public.gerai(id) on delete cascade,
  nama text not null,
  ukuran text not null,
  harga integer not null check (harga >= 0),
  teh_ml integer not null check (teh_ml > 0),
  gula_ml integer not null check (gula_ml >= 0),
  es_gram integer not null check (es_gram >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.batch_seduh (
  id uuid primary key default gen_random_uuid(),
  gerai_id uuid not null references public.gerai(id) on delete cascade,
  nomor_batch integer not null,
  tanggal date not null,
  volume_liter numeric(5,2) not null check (volume_liter > 0),
  daun_teh_gram integer not null,
  mulai_at timestamptz not null default now(),
  batas_menit integer not null default 240,
  aktif boolean not null default true
);

create table if not exists public.log_cup (
  id uuid primary key default gen_random_uuid(),
  gerai_id uuid not null references public.gerai(id) on delete cascade,
  batch_id uuid references public.batch_seduh(id) on delete set null,
  resep_id uuid references public.resep_takaran(id) on delete set null,
  tanggal date not null,
  teh_ml integer not null,
  gula_ml integer not null,
  es_gram integer not null,
  harga integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.log_limbah (
  id uuid primary key default gen_random_uuid(),
  gerai_id uuid not null references public.gerai(id) on delete cascade,
  tanggal date not null,
  sisa_teh_liter numeric(5,2) not null check (sisa_teh_liter >= 0),
  es_mencair_level text not null check (es_mencair_level in ('sedikit', 'sedang', 'banyak')),
  estimasi_rugi_rp integer not null check (estimasi_rugi_rp >= 0),
  created_at timestamptz not null default now()
);

-- Aktifkan Row-Level Security (RLS) pada seluruh tabel
alter table public.gerai enable row level security;
alter table public.resep_takaran enable row level security;
alter table public.batch_seduh enable row level security;
alter table public.log_cup enable row level security;
alter table public.log_limbah enable row level security;

-- Kebijakan isolasi: pemilik hanya dapat mengakses data gerainya sendiri
create policy "Owner kelola gerai sendiri" on public.gerai
  for all using (auth.uid() = owner_id);

create policy "Owner kelola resep gerai sendiri" on public.resep_takaran
  for all using (
    gerai_id in (select id from public.gerai where owner_id = auth.uid())
  );

create policy "Owner kelola batch gerai sendiri" on public.batch_seduh
  for all using (
    gerai_id in (select id from public.gerai where owner_id = auth.uid())
  );

create policy "Owner kelola log cup gerai sendiri" on public.log_cup
  for all using (
    gerai_id in (select id from public.gerai where owner_id = auth.uid())
  );

create policy "Owner kelola log limbah gerai sendiri" on public.log_limbah
  for all using (
    gerai_id in (select id from public.gerai where owner_id = auth.uid())
  );
