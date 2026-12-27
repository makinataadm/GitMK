create table public.posts (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('tutorial','prompt')),
 slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=100),
 title text not null check(length(trim(title)) between 1 and 140),
 summary text not null check(length(trim(summary)) between 1 and 320),
 body text not null check(length(body)<=40000),
 published boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.posts enable row level security;
revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;
create policy read_posts on public.posts for select using (published);
create policy manage_posts on public.posts for all to authenticated using (auth.uid()='906e2ad1-0645-4a65-b87d-d42caf4a45c8') with check (auth.uid()='906e2ad1-0645-4a65-b87d-d42caf4a45c8');
alter table public.products add column image_hash text generated always as (md5(image_base64)) stored;
