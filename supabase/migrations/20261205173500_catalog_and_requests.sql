alter table public.products alter column price drop not null;
alter table public.products add column artwork text not null default 'skills';
insert into public.products(name,category,description,price,artwork,published) values
('Kit de Automação Inteligente','Skills','Transforme tarefas repetitivas em fluxos inteligentes e ganhe tempo no seu dia.',97,'kit',true),
('Motion para Redes Sociais','Vídeos Motion','Vídeos com movimento, estilo e alto impacto para sua marca.',null,'motion',true),
('Animação de Personagens','Vídeos Animados','Histórias animadas que conectam, explicam e engajam.',null,'animacao',true),
('Dashboard Personalizado','Sistemas Web','Desenvolvimento de dashboard sob medida para o seu negócio.',null,'web',true),
('Skills para Conteúdo','Skills','Prompts, automações e recursos para criar conteúdo melhor.',67,'conteudo',true),
('Vinheta Animada','Vídeos Motion','Abertura profissional e marcante para vídeos, cursos e canais.',null,'vinheta',true);
create table public.requests (
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 customer text not null check(length(trim(customer)) between 2 and 100),
 email text not null check(length(email)<=254 and email ~ '^[^ @]+@[^ @]+\.[^ @]+$'),
 message text not null check(length(message)<=2000),
 items jsonb not null, total numeric(14,2) not null,
 kind text not null check(kind in ('Pedido','Orçamento')),
 status text not null default 'Pendente' check(status in ('Pendente','Em atendimento','Concluído','Cancelado'))
);
alter table public.requests enable row level security;
revoke all on public.requests from anon,authenticated;
grant select,update(status) on public.requests to authenticated;
create policy admin_requests on public.requests for all to authenticated using(auth.uid()='906e2ad1-0645-4a65-b87d-d42caf4a45c8') with check(auth.uid()='906e2ad1-0645-4a65-b87d-d42caf4a45c8');
create function public.submit_request(customer_name text,customer_email text,details text,product_ids uuid[]) returns uuid language plpgsql security definer set search_path='' as $$
declare snapshot jsonb; amount numeric; has_quote boolean; request_id uuid;
begin
if product_ids is null or cardinality(product_ids)>30 then raise exception 'Seleção inválida'; end if;
select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name,'price',price,'category',category)),'[]'), coalesce(sum(price),0),coalesce(bool_or(price is null),true) into snapshot,amount,has_quote from public.products where published and id=any(product_ids);
if jsonb_array_length(snapshot)<>cardinality(product_ids) or (cardinality(product_ids)=0 and length(trim(details))<5) then raise exception 'Confira a solicitação'; end if;
insert into public.requests(customer,email,message,items,total,kind) values(trim(customer_name),lower(trim(customer_email)),details,snapshot,amount,case when has_quote then 'Orçamento' else 'Pedido' end) returning id into request_id;
return request_id;
end $$;
revoke all on function public.submit_request(text,text,text,uuid[]) from public;
grant execute on function public.submit_request(text,text,text,uuid[]) to anon,authenticated;
