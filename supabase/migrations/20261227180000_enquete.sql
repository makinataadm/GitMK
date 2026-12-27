-- Enquete em popup: uma pergunta editável no painel; só o administrador vê os números.
create table public.poll (
 id smallint primary key default 1 check(id=1),
 question text not null check(length(trim(question)) between 1 and 140),
 note text not null default '' check(length(note)<=240),
 options jsonb not null check(jsonb_typeof(options)='array' and jsonb_array_length(options) between 2 and 8),
 active boolean not null default false,
 round uuid not null default gen_random_uuid()
);
create table public.poll_votes (
 round uuid not null,
 voter uuid not null,
 option_id text not null,
 created_at timestamptz not null default now(),
 primary key(round,voter)
);
alter table public.poll enable row level security;
alter table public.poll_votes enable row level security;
revoke all on public.poll, public.poll_votes from anon, authenticated;
grant select on public.poll to anon, authenticated;
grant insert, update on public.poll to authenticated;
grant select, delete on public.poll_votes to authenticated;
create policy read_poll on public.poll for select using (active);
create policy manage_poll on public.poll for all to authenticated using (auth.uid()='906e2ad1-0645-4a65-b87d-d42caf4a45c8') with check (auth.uid()='906e2ad1-0645-4a65-b87d-d42caf4a45c8');
create policy manage_poll_votes on public.poll_votes for all to authenticated using (auth.uid()='906e2ad1-0645-4a65-b87d-d42caf4a45c8') with check (auth.uid()='906e2ad1-0645-4a65-b87d-d42caf4a45c8');

-- O visitante vota só por aqui: a enquete precisa estar ativa e a opção precisa existir.
create function public.submit_vote(p_round uuid, p_option text, p_voter uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.poll p, jsonb_array_elements(p.options) o where p.active and p.round=p_round and o->>'id'=p_option) then
  raise exception 'Enquete indisponível';
 end if;
 insert into public.poll_votes(round,voter,option_id) values(p_round,p_voter,p_option) on conflict do nothing;
end $$;
revoke all on function public.submit_vote(uuid,text,uuid) from public;
grant execute on function public.submit_vote(uuid,text,uuid) to anon, authenticated;

-- Contagem feita no banco: a leitura direta dos votos pararia no limite de 1000 linhas da API.
create function public.poll_results() returns table(option_id text, votes bigint)
language sql stable security invoker set search_path='' as $$
 select v.option_id, count(*) from public.poll_votes v join public.poll p on p.round=v.round group by v.option_id
$$;
revoke all on function public.poll_results() from public, anon;
grant execute on function public.poll_results() to authenticated;

insert into public.poll(question,note,options,active) values(
 'O que você procura hoje?',
 'Sua votação é importante para construirmos uma plataforma melhor.',
 '[{"id":"seguranca","label":"Segurança"},{"id":"design","label":"Design"},{"id":"motion","label":"Técnicas de Motion"},{"id":"seo","label":"Técnicas de SEO/GEO"}]',
 true);
