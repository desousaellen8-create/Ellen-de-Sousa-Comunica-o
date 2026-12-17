begin;
create table public.briefings (
 cliente uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 respostas jsonb not null check(jsonb_typeof(respostas)='object' and octet_length(respostas::text)<80000),
 enviado boolean not null default false);
create table public.aprovacoes (
 id uuid primary key default gen_random_uuid(), cliente uuid not null references auth.users(id) on delete cascade,
 titulo text not null, descricao text not null default '', link text check(link like 'https://%'),
 decisao text check(decisao in ('Aprovado','Ajustes solicitados')), comentario text check(length(comentario)<=2000));
alter table public.briefings enable row level security;
alter table public.aprovacoes enable row level security;
revoke all on public.briefings,public.aprovacoes from public,anon,authenticated;
grant select,insert on public.briefings to authenticated;
grant update(respostas,enviado) on public.briefings to authenticated;
grant select on public.aprovacoes to authenticated;
grant update(decisao,comentario) on public.aprovacoes to authenticated;
create policy ler on public.briefings for select to authenticated using (cliente=auth.uid());
create policy criar on public.briefings for insert to authenticated with check (cliente=auth.uid());
create policy editar on public.briefings for update to authenticated using (cliente=auth.uid() and not enviado) with check (cliente=auth.uid());
create policy ler on public.aprovacoes for select to authenticated using (cliente=auth.uid());
create policy decidir on public.aprovacoes for update to authenticated using (cliente=auth.uid() and decisao is null) with check (cliente=auth.uid() and decisao is not null);
commit;
