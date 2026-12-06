alter table public.atividades
  add column if not exists categoria text not null default 'Geral'
    check (categoria in ('Ensino', 'Pesquisa', 'Extensão', 'Gestão', 'Geral')),
  add column if not exists atualizado_em timestamptz;

alter table public.conquistas
  add column if not exists categoria text not null default 'Geral'
    check (categoria in ('Ensino', 'Pesquisa', 'Extensão', 'Gestão', 'Geral'));

create or replace function public.marcar_atividade_atualizada()
returns trigger
language plpgsql
set search_path to 'public'
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

create trigger ao_editar_atividade_marcar_data
  before update on public.atividades
  for each row execute function public.marcar_atividade_atualizada();

create table if not exists public.conquistas_membros (
  membro_id uuid not null references public.perfis(id),
  conquista_id bigint not null references public.conquistas(id),
  conquistado_em timestamptz not null default now(),
  primary key (membro_id, conquista_id)
);

alter table public.conquistas_membros enable row level security;

create policy membros_veem_proprias_conquistas
  on public.conquistas_membros for select
  using (membro_id = auth.uid() or public.usuario_e_coordenador());

create or replace function public.pontos_na_categoria(p_membro uuid, p_categoria text)
returns bigint
language sql
stable
security definer
set search_path to 'public'
as $$
  select coalesce(sum(l.pontos), 0)
  from public.lancamentos l
  left join public.atividades a on a.id = l.atividade_id
  where l.membro_id = p_membro
    and l.excluido_em is null
    and (p_categoria = 'Geral' or a.categoria = p_categoria);
$$;

create or replace function public.conceder_conquistas(p_membro uuid)
returns void
language sql
security definer
set search_path to 'public'
as $$
  insert into public.conquistas_membros (membro_id, conquista_id)
  select p_membro, c.id
  from public.conquistas c
  where c.status = 'ativa'
    and public.pontos_na_categoria(p_membro, c.categoria) >= c.pontos_meta
  on conflict do nothing;
$$;

create or replace function public.conceder_ao_mudar_lancamento()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if new.membro_id is not null then
    perform public.conceder_conquistas(new.membro_id);
  end if;
  return null;
end;
$$;

create trigger ao_mudar_lancamento_conceder
  after insert or update on public.lancamentos
  for each row execute function public.conceder_ao_mudar_lancamento();

create or replace function public.conceder_ao_mudar_conquista()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  perform public.conceder_conquistas(p.id)
  from public.perfis p
  where p.papel = 'membro';
  return null;
end;
$$;

create trigger ao_mudar_conquista_conceder
  after insert or update of pontos_meta, categoria, status on public.conquistas
  for each row execute function public.conceder_ao_mudar_conquista();

with acumulado as (
  select
    l.membro_id,
    c.id as conquista_id,
    c.pontos_meta,
    l.data_execucao,
    l.created_at,
    sum(l.pontos) over (
      partition by l.membro_id, c.id
      order by l.data_execucao, l.created_at, l.id
    ) as total
  from public.lancamentos l
  left join public.atividades a on a.id = l.atividade_id
  cross join public.conquistas c
  where l.excluido_em is null
    and l.membro_id is not null
    and c.status = 'ativa'
    and (c.categoria = 'Geral' or a.categoria = c.categoria)
)
insert into public.conquistas_membros (membro_id, conquista_id, conquistado_em)
select distinct on (membro_id, conquista_id)
  membro_id,
  conquista_id,
  (data_execucao::timestamp at time zone 'America/Fortaleza')
from acumulado
where total >= pontos_meta
order by membro_id, conquista_id, data_execucao, created_at
on conflict do nothing;

drop function if exists public.conquistas_do_membro();

create function public.conquistas_do_membro()
returns table (
  id bigint,
  nome text,
  descricao text,
  pontos_meta integer,
  cor text,
  categoria text,
  conquistada boolean,
  conquistado_em timestamptz,
  pontos_atuais bigint
)
language sql
stable
security definer
set search_path to 'public'
as $$
  select
    c.id,
    c.nome,
    c.descricao,
    c.pontos_meta,
    c.cor,
    c.categoria,
    (cm.conquista_id is not null) as conquistada,
    cm.conquistado_em,
    public.pontos_na_categoria(auth.uid(), c.categoria) as pontos_atuais
  from public.conquistas c
  left join public.conquistas_membros cm
    on cm.conquista_id = c.id and cm.membro_id = auth.uid()
  where c.status = 'ativa'
  order by c.pontos_meta, c.nome;
$$;

-- down
-- drop function if exists public.conquistas_do_membro();
-- create function public.conquistas_do_membro() returns table(id bigint, nome text, descricao text, pontos_meta integer, cor text, conquistada boolean, pontos_atuais bigint) language sql stable set search_path to 'public' as $$ with total as (select coalesce(sum(l.pontos), 0) as pontos from public.lancamentos l where l.membro_id = auth.uid() and l.excluido_em is null) select c.id, c.nome, c.descricao, c.pontos_meta, c.cor, (t.pontos >= c.pontos_meta) as conquistada, t.pontos as pontos_atuais from public.conquistas c cross join total t where c.status = 'ativa' order by c.pontos_meta, c.nome; $$;
-- drop trigger if exists ao_mudar_conquista_conceder on public.conquistas;
-- drop function if exists public.conceder_ao_mudar_conquista();
-- drop trigger if exists ao_mudar_lancamento_conceder on public.lancamentos;
-- drop function if exists public.conceder_ao_mudar_lancamento();
-- drop function if exists public.conceder_conquistas(uuid);
-- drop function if exists public.pontos_na_categoria(uuid, text);
-- drop table if exists public.conquistas_membros;
-- drop trigger if exists ao_editar_atividade_marcar_data on public.atividades;
-- drop function if exists public.marcar_atividade_atualizada();
-- alter table public.conquistas drop column if exists categoria;
-- alter table public.atividades drop column if exists atualizado_em;
-- alter table public.atividades drop column if exists categoria;
