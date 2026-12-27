alter table public.menu drop constraint menu_destination_check;
alter table public.menu add constraint menu_destination_check check(destination in ('inicio','busca','categoria','videos','prompts','tutoriais','contato'));
delete from public.menu where label in ('Skills','Vídeos','Sistemas Web');
insert into public.menu(label,destination,position) values ('Repositórios','busca',20),('Prompts','prompts',30),('Tutoriais','tutoriais',40);
update public.menu set label='Contato' where destination='contato';
