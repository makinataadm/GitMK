alter table public.menu drop constraint menu_destination_check;
alter table public.menu add constraint menu_destination_check check(destination in ('inicio','busca','categoria','videos','prompts','tutoriais','contato'));
update public.menu set label='Repositórios' where destination='busca' and label='Skills';
update public.menu set label='Prompts',destination='prompts' where destination='videos' and label='Vídeos';
update public.menu set label='Tutoriais',destination='tutoriais',category_id=null where destination='categoria' and label='Sistemas Web';
update public.menu set label='Contato' where destination='contato';
