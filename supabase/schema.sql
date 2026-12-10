-- Havana catalog: metadata lives in Postgres; image files live in Supabase Storage.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text,
  category text not null check (category in ('sedas','piteiras','tabaco','charutos','acessorios')),
  description text,
  image_path text not null,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
create policy "Public can read active catalog items"
  on public.products for select using (active = true);
create policy "Catalog admin can insert products"
  on public.products for insert to authenticated
  with check (auth.uid() = 'REPLACE-WITH-ADMIN-USER-UUID'::uuid);
create policy "Catalog admin can update products"
  on public.products for update to authenticated
  using (auth.uid() = 'REPLACE-WITH-ADMIN-USER-UUID'::uuid)
  with check (auth.uid() = 'REPLACE-WITH-ADMIN-USER-UUID'::uuid);
create policy "Catalog admin can delete products"
  on public.products for delete to authenticated
  using (auth.uid() = 'REPLACE-WITH-ADMIN-USER-UUID'::uuid);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('havana-catalogo', 'havana-catalogo', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "Public can view catalog photos"
  on storage.objects for select using (bucket_id = 'havana-catalogo');
create policy "Catalog admin can upload photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'havana-catalogo' and auth.uid() = 'REPLACE-WITH-ADMIN-USER-UUID'::uuid);
create policy "Catalog admin can update photos"
  on storage.objects for update to authenticated
  using (bucket_id = 'havana-catalogo' and auth.uid() = 'REPLACE-WITH-ADMIN-USER-UUID'::uuid)
  with check (bucket_id = 'havana-catalogo' and auth.uid() = 'REPLACE-WITH-ADMIN-USER-UUID'::uuid);
create policy "Catalog admin can delete photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'havana-catalogo' and auth.uid() = 'REPLACE-WITH-ADMIN-USER-UUID'::uuid);
