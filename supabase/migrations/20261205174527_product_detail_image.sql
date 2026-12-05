-- Validate the dimensions encoded in the first WebP image header.
create function public.square_webp(image bytea) returns boolean
language plpgsql immutable strict set search_path='' as $$
declare w integer; h integer; tag text;
begin
  if length(image)<25 or substring(image from 1 for 4)<>decode('52494646','hex')
    or substring(image from 9 for 4)<>decode('57454250','hex') then return false; end if;
  tag:=encode(substring(image from 13 for 4),'hex');
  if tag='5650384c' and get_byte(image,20)=47 then
    w:=get_byte(image,21)+((get_byte(image,22)&63)<<8);
    h:=(get_byte(image,22)>>6)+(get_byte(image,23)<<2)+((get_byte(image,24)&15)<<10);
  elsif tag='56503858' and length(image)>=30 then
    w:=get_byte(image,24)+(get_byte(image,25)<<8)+(get_byte(image,26)<<16);
    h:=get_byte(image,27)+(get_byte(image,28)<<8)+(get_byte(image,29)<<16);
  elsif tag='56503820' and length(image)>=30 and substring(image from 24 for 3)=decode('9d012a','hex') then
    w:=get_byte(image,26)+((get_byte(image,27)&63)<<8);
    h:=get_byte(image,28)+((get_byte(image,29)&63)<<8);
  else return false; end if;
  return w=h;
end $$;
alter table public.products
  add column kind text not null default 'Produto' check(kind in ('Produto','Serviço')),
  add column details jsonb not null default '{}' check(jsonb_typeof(details)='object'),
  add column image_base64 text not null check(public.square_webp(decode(image_base64,'base64'))),
  add column revision uuid not null default gen_random_uuid();

