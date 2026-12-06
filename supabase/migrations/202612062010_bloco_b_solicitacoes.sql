create table if not exists public.solicitacoes_ajuste (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  lancamento_id bigint not null references public.lancamentos(id),
  membro_id uuid not null references public.perfis(id),
  motivo text not null check (length(trim(motivo)) > 0),
  pontos_atuais integer not null,
  pontos_sugeridos integer,
  status text not null default 'pendente' check (status in ('pendente', 'aprovada', 'rejeitada')),
  pontos_aprovados integer,
  justificativa text,
  decidido_por uuid references public.perfis(id),
  decidido_em timestamptz,
  check (status <> 'rejeitada' or length(trim(coalesce(justificativa, ''))) > 0)
);

create unique index if not exists solicitacoes_uma_pendente_por_lancamento
  on public.solicitacoes_ajuste (lancamento_id) where status = 'pendente';

create index if not exists solicitacoes_membro_idx on public.solicitacoes_ajuste (membro_id);

alter table public.solicitacoes_ajuste enable row level security;

create policy membros_veem_proprias_solicitacoes
  on public.solicitacoes_ajuste for select
  using (membro_id = auth.uid() or public.usuario_e_coordenador());

create or replace function public.solicitar_ajuste(p_lancamento bigint, p_motivo text, p_pontos_sugeridos integer)
returns bigint
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_lancamento public.lancamentos%rowtype;
  v_id bigint;
begin
  select * into v_lancamento
  from public.lancamentos
  where id = p_lancamento and membro_id = auth.uid() and excluido_em is null;

  if not found then
    raise exception 'Lançamento não encontrado.';
  end if;

  if now() > v_lancamento.created_at + interval '7 days' then
    raise exception 'O prazo de 7 dias para solicitar revisão deste lançamento terminou.';
  end if;

  if length(trim(coalesce(p_motivo, ''))) = 0 then
    raise exception 'Informe o motivo da solicitação.';
  end if;

  if exists (
    select 1 from public.solicitacoes_ajuste
    where lancamento_id = p_lancamento and status = 'pendente'
  ) then
    raise exception 'Já existe uma solicitação em análise para este lançamento.';
  end if;

  insert into public.solicitacoes_ajuste (lancamento_id, membro_id, motivo, pontos_atuais, pontos_sugeridos)
  values (p_lancamento, auth.uid(), trim(p_motivo), coalesce(v_lancamento.pontos, 0), p_pontos_sugeridos)
  returning id into v_id;

  return v_id;
end;
$$;

create or replace function public.aprovar_solicitacao(p_id bigint, p_pontos integer, p_comentario text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_solicitacao public.solicitacoes_ajuste%rowtype;
begin
  if not public.usuario_e_coordenador() then
    raise exception 'Apenas a coordenação pode decidir solicitações.';
  end if;

  select * into v_solicitacao
  from public.solicitacoes_ajuste
  where id = p_id and status = 'pendente'
  for update;

  if not found then
    raise exception 'Solicitação não encontrada ou já decidida.';
  end if;

  if p_pontos is null then
    raise exception 'Informe a nova pontuação.';
  end if;

  perform set_config('pet.acao', 'ajuste_aprovado', true);
  perform set_config('pet.motivo', coalesce(nullif(trim(p_comentario), ''), v_solicitacao.motivo), true);

  update public.lancamentos
  set pontos = p_pontos
  where id = v_solicitacao.lancamento_id and excluido_em is null;

  if not found then
    raise exception 'O lançamento desta solicitação foi excluído.';
  end if;

  perform set_config('pet.acao', '', true);
  perform set_config('pet.motivo', '', true);

  update public.solicitacoes_ajuste
  set status = 'aprovada',
      pontos_aprovados = p_pontos,
      justificativa = nullif(trim(p_comentario), ''),
      decidido_por = auth.uid(),
      decidido_em = now()
  where id = p_id;
end;
$$;

create or replace function public.rejeitar_solicitacao(p_id bigint, p_justificativa text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if not public.usuario_e_coordenador() then
    raise exception 'Apenas a coordenação pode decidir solicitações.';
  end if;

  if length(trim(coalesce(p_justificativa, ''))) = 0 then
    raise exception 'A justificativa é obrigatória para rejeitar.';
  end if;

  update public.solicitacoes_ajuste
  set status = 'rejeitada',
      justificativa = trim(p_justificativa),
      decidido_por = auth.uid(),
      decidido_em = now()
  where id = p_id and status = 'pendente';

  if not found then
    raise exception 'Solicitação não encontrada ou já decidida.';
  end if;
end;
$$;

create or replace function public.auditar_lancamento()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_acao text := coalesce(nullif(current_setting('pet.acao', true), ''), 'lancamento_editado');
  v_motivo text := nullif(current_setting('pet.motivo', true), '');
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
    insert into public.auditoria (autor_id, acao, tabela, registro_id, antes, depois, motivo)
    values (auth.uid(), v_acao, 'lancamentos', old.id::text,
            to_jsonb(old), to_jsonb(new), v_motivo);
  end if;
  return new;
end;
$$;

-- down
-- (restaurar auditar_lancamento da migração 202612061900_auditoria.sql)
-- drop function if exists public.rejeitar_solicitacao(bigint, text);
-- drop function if exists public.aprovar_solicitacao(bigint, integer, text);
-- drop function if exists public.solicitar_ajuste(bigint, text, integer);
-- drop table if exists public.solicitacoes_ajuste;
