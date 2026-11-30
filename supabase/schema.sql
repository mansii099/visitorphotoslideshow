-- Classroom/demo schema. Review the security notes in README.md before public deployment.
create extension if not exists pgcrypto;

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null,
  visitor_name text not null check (char_length(visitor_name) between 1 and 80),
  file_name text not null,
  storage_path text not null unique,
  approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists photos_visitor_id_idx on public.photos(visitor_id);
create index if not exists photos_created_at_idx on public.photos(created_at);

alter table public.photos enable row level security;

-- Demo policies only: visitors can add metadata; public can see approved rows.
create policy "Public can read approved photos"
on public.photos for select to anon, authenticated
using (approved = true);

create policy "Visitors can add photo metadata"
on public.photos for insert to anon, authenticated
with check (approved = true and char_length(visitor_name) between 1 and 80);

-- WARNING: this broad delete policy exists only to make the assignment demo's
-- manager work. Replace with authenticated-admin-only policy before production.
create policy "Demo manager can delete photos"
on public.photos for delete to anon, authenticated
using (true);

-- Create a PUBLIC Storage bucket named visitor-photos in the Supabase dashboard.
-- Demo policies: allow visitor uploads and public reads. Tighten for production.
create policy "Public can view visitor photos"
on storage.objects for select to anon, authenticated
using (bucket_id = 'visitor-photos');

create policy "Visitors can upload visitor photos"
on storage.objects for insert to anon, authenticated
with check (bucket_id = 'visitor-photos');
create policy "Demo manager can delete visitor photos"
on storage.objects for delete to anon, authenticated
using (bucket_id = 'visitor-photos');

-- Enable Realtime for this table in Supabase Dashboard > Database > Publications.
