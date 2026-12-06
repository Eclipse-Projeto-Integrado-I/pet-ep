alter table public.lancamentos
  add column if not exists motivo_exclusao text;

create table if not exists public.auditoria (
  id bigint generated always as identity primary key,
  criado_em timestamptz not null default now(),
  autor_id uuid references public.perfis(id) default auth.uid(),
  acao text not null check (acao in (
    'lancamento_editado', 'lancamento_excluido',
    'membro_desativado', 'membro_reativado',
    'ajuste_aprovado', 'semestre_encerrado'
  )),
  tabela text not null,
  registro_id text not null,
  antes jsonb,
  depois jsonb,
  motivo text
);

create index if not exists auditoria_registro_idx on public.auditoria (tabela, registro_id);
create index if not exists auditoria_criado_em_idx on public.auditoria (criado_em desc);

alter table public.auditoria enable row level security;

create policy coordenadores_veem_auditoria
  on public.auditoria for select
  using (public.usuario_e_coordenador());

create or replace function public.auditar_lancamento()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if old.excluido_em is null and new.excluido_em is not null then
    insert into public.auditoria (autor_id, acao, tabela, registro_id, antes, depois, motivo)
    values (auth.uid(), 'lancamento_excluido', 'lancamentos', old.id::text,
            to_jsonb(old), to_jsonb(new), new.motivo_exclusao);
  elsif old.excluido_em is null and (
        old.membro_id is distinct from new.membro_id
     or old.atividade_id is distinct from new.atividade_id
     or old.pontos is distinct from new.pontos
     or old.data_execucao is distinct from new.data_execucao) then
    insert into public.auditoria (autor_id, acao, tabela, registro_id, antes, depois)
    values (auth.uid(), 'lancamento_editado', 'lancamentos', old.id::text,
            to_jsonb(old), to_jsonb(new));
  end if;
  return new;
end;
$$;

create trigger ao_alterar_lancamento_auditar
  after update on public.lancamentos
  for each row execute function public.auditar_lancamento();

create or replace function public.auditar_status_membro()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if old.status is distinct from new.status then
    insert into public.auditoria (autor_id, acao, tabela, registro_id, antes, depois)
    values (auth.uid(),
            case when new.status = 'inativo' then 'membro_desativado' else 'membro_reativado' end,
            'perfis', old.id::text,
            jsonb_build_object('status', old.status),
            jsonb_build_object('status', new.status));
  end if;
  return new;
end;
$$;

create trigger ao_mudar_status_membro_auditar
  after update of status on public.perfis
  for each row execute function public.auditar_status_membro();

-- down
-- drop trigger if exists ao_mudar_status_membro_auditar on public.perfis;
-- drop function if exists public.auditar_status_membro();
-- drop trigger if exists ao_alterar_lancamento_auditar on public.lancamentos;
-- drop function if exists public.auditar_lancamento();
-- drop table if exists public.auditoria;
-- alter table public.lancamentos drop column if exists motivo_exclusao;
