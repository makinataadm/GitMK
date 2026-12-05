create table public.products (
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(trim(name)) between 1 and 140),
 category text not null check(length(trim(category)) between 1 and 80),
 description text not null default '',
 price numeric(12,2) not null check(price >= 0),
 image_url text check(image_url ~ '^https://'),
 published boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.products enable row level security;
revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
create policy storefront on public.products for select to anon, authenticated using (published);
create policy catalog_admin on public.products for all to authenticated using (auth.uid() = '906e2ad1-0645-4a65-b87d-d42caf4a45c8') with check (auth.uid() = '906e2ad1-0645-4a65-b87d-d42caf4a45c8');
