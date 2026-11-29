-- Testimoni pengguna. Jalankan di Supabase Dashboard > SQL Editor > New query > Run

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade, -- satu pengguna = satu testimoni
  name text not null check (char_length(name) between 2 and 40),
  biz text check (char_length(biz) <= 60),
  message text not null check (char_length(message) between 10 and 240),
  approved boolean not null default true, -- ubah ke false di Table Editor untuk menyembunyikan
  created_at timestamptz not null default now()
);

alter table public.testimonials enable row level security;

-- Publik hanya boleh MEMBACA testimoni yang approved = true.
drop policy if exists "testimonials_read" on public.testimonials;
create policy "testimonials_read" on public.testimonials
  for select to anon, authenticated using (approved = true);

-- Tulis/ubah/hapus hanya lewat API server (service role), bukan dari browser.
revoke all on public.testimonials from anon, authenticated;
grant select (id, name, biz, message, created_at, approved)
  on public.testimonials to anon, authenticated; -- user_id sengaja tidak dibuka