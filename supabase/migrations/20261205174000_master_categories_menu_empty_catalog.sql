delete from public.products where (name,artwork) in (('Kit de Automação Inteligente','kit'),('Motion para Redes Sociais','motion'),('Animação de Personagens','animacao'),('Dashboard Personalizado','web'),('Skills para Conteúdo','conteudo'),('Vinheta Animada','vinheta'));
create table public.categories(id uuid primary key default gen_random_uuid(), name text unique not null check(length(trim(name)) between 1 and 80), description text not null default '', badge text not null default '', artwork text not null default 'skills', position integer not null default 10);
create table public.menu(id uuid primary key default gen_random_uuid(), label text not null check(length(trim(label)) between 1 and 80), destination text not null check(destination in ('inicio','busca','categoria','videos','contato')),category_id uuid references public.categories on delete cascade,position integer not null default 10,check((destination='categoria')=(category_id is not null)));
alter table public.products drop column category;
alter table public.products add column category_id uuid not null references public.categories on delete restrict;
insert into public.categories(name,description,badge,artwork,position) values ('Skills','Automatize tarefas e potencialize sua IA.','Produto digital','skills',10),('Vídeos Motion','Movimento e impacto para sua marca.','Serviço criativo','motion',20),('Vídeos Animados','Histórias que conectam e surpreendem.','Serviço criativo','animacao',30),('Sistemas Web','Soluções sob medida para o seu negócio.','Desenvolvimento','web',40);
insert into public.menu(label,destination,position) values ('Início','inicio',10),('Vídeos','videos',30),('Fale com a gente','contato',50);
insert into public.menu(label,destination,category_id,position) select name,'categoria',id,position+case when name='Skills' then 10 else 0 end from public.categories where name in ('Skills','Sistemas Web');
alter table public.categories enable row level security;
alter table public.menu enable row level security;
revoke all on public.categories,public.menu from anon,authenticated;
grant select on public.categories,public.menu to anon,authenticated;
grant insert,update,delete on public.categories,public.menu to authenticated;
create policy read_categories on public.categories for select using(true);
create policy read_menu on public.menu for select using(true);
create policy manage_categories on public.categories for all to authenticated using(auth.uid()='906e2ad1-0645-4a65-b87d-d42caf4a45c8') with check(auth.uid()='906e2ad1-0645-4a65-b87d-d42caf4a45c8');
create policy manage_menu on public.menu for all to authenticated using(auth.uid()='906e2ad1-0645-4a65-b87d-d42caf4a45c8') with check(auth.uid()='906e2ad1-0645-4a65-b87d-d42caf4a45c8');
create or replace function public.submit_request(customer_name text,customer_email text,details text,product_ids uuid[]) returns uuid language plpgsql security definer set search_path='' as $$
declare snapshot jsonb; amount numeric; has_quote boolean; request_id uuid;
begin
if product_ids is null or cardinality(product_ids)>30 then raise exception 'Seleção inválida'; end if;
select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name,'price',price,'category_id',category_id)),'[]'), coalesce(sum(price),0),coalesce(bool_or(price is null),true) into snapshot,amount,has_quote from public.products where published and id=any(product_ids);
if jsonb_array_length(snapshot)<>cardinality(product_ids) or (cardinality(product_ids)=0 and length(trim(details))<5) then raise exception 'Confira a solicitação'; end if;
insert into public.requests(customer,email,message,items,total,kind) values(trim(customer_name),lower(trim(customer_email)),details,snapshot,amount,case when has_quote then 'Orçamento' else 'Pedido' end) returning id into request_id;
return request_id;
end $$;
revoke all on function public.submit_request(text,text,text,uuid[]) from public;
grant execute on function public.submit_request(text,text,text,uuid[]) to anon,authenticated;
