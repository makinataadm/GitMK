-- Contagem de cliques por item e por dia. Guarda só o total: nada que identifique o visitante.
create table public.clicks (
 day date not null,
 item uuid not null,
 opens bigint not null default 0,
 exits bigint not null default 0,
 primary key(day,item)
);
alter table public.clicks enable row level security;
revoke all on public.clicks from anon, authenticated;
grant select on public.clicks to authenticated;
create policy read_clicks on public.clicks for select to authenticated using (auth.uid()='906e2ad1-0645-4a65-b87d-d42caf4a45c8');

-- O visitante só soma 1, e só em item publicado. p_exit: clicou para o site oficial.
create function public.register_click(p_item uuid, p_exit boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.products where id=p_item and published union all select 1 from public.posts where id=p_item and published) then return; end if;
 insert into public.clicks as c(day,item,opens,exits)
 values((now() at time zone 'America/Sao_Paulo')::date,p_item,case when p_exit then 0 else 1 end,case when p_exit then 1 else 0 end)
 on conflict(day,item) do update set opens=c.opens+excluded.opens, exits=c.exits+excluded.exits;
end $$;
revoke all on function public.register_click(uuid,boolean) from public;
grant execute on function public.register_click(uuid,boolean) to anon, authenticated;

-- Ranking dos últimos p_days dias, contando hoje. Item excluído do site não aparece.
create function public.click_ranking(p_days integer) returns table(name text, kind text, opens bigint, exits bigint)
language sql stable security invoker set search_path='' as $$
 select i.name, i.kind, sum(c.opens)::bigint, sum(c.exits)::bigint
 from public.clicks c
 join (select id, name, 'item' as kind from public.products union all select id, title, posts.kind from public.posts) i on i.id=c.item
 where c.day > (now() at time zone 'America/Sao_Paulo')::date - p_days
 group by i.id, i.name, i.kind
 order by 3 desc, 4 desc, 1
$$;
revoke all on function public.click_ranking(integer) from public, anon;
grant execute on function public.click_ranking(integer) to authenticated;
