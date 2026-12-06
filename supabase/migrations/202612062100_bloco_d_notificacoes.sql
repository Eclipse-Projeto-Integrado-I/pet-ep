create table if not exists public.notificacoes (
  id bigint generated always as identity primary key,
  criado_em timestamptz not null default now(),
  usuario_id uuid not null references public.perfis(id),
  tipo text not null,
  titulo text not null,
  detalhe text,
  link text,
  chave text,
  lida_em timestamptz
);

create index if not exists notificacoes_usuario_idx on public.notificacoes (usuario_id, criado_em desc);
create unique index if not exists notificacoes_chave_unica on public.notificacoes (usuario_id, chave) where chave is not null;

alter table public.notificacoes enable row level security;

create policy usuarios_veem_proprias_notificacoes
  on public.notificacoes for select
  using (usuario_id = auth.uid());

create or replace function public.marcar_notificacoes_lidas()
returns void
language sql
security definer
set search_path to 'public'
as $$
  update public.notificacoes set lida_em = now()
  where usuario_id = auth.uid() and lida_em is null;
$$;

create or replace function public.notificar(p_usuario uuid, p_tipo text, p_titulo text, p_detalhe text, p_link text, p_chave text default null)
returns void
language sql
security definer
set search_path to 'public'
as $$
  insert into public.notificacoes (usuario_id, tipo, titulo, detalhe, link, chave)
  values (p_usuario, p_tipo, p_titulo, p_detalhe, p_link, p_chave)
  on conflict do nothing;
$$;

create or replace function public.notificar_coordenadores(p_tipo text, p_titulo text, p_detalhe text, p_link text)
returns void
language sql
security definer
set search_path to 'public'
as $$
  insert into public.notificacoes (usuario_id, tipo, titulo, detalhe, link)
  select id, p_tipo, p_titulo, p_detalhe, p_link
  from public.perfis
  where papel = 'coordenador' and status = 'ativo';
$$;

create or replace function public.pontos_texto(p_pontos integer)
returns text
language sql
immutable
as $$
  select case when p_pontos > 0 then '+' || p_pontos when p_pontos < 0 then '−' || abs(p_pontos) else '0' end || ' pts';
$$;

create or replace function public.notificar_lancamento()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_atividade text;
begin
  if new.membro_id is null then
    return null;
  end if;
  select nome into v_atividade from public.atividades where id = new.atividade_id;
  perform public.notificar(
    new.membro_id,
    case when coalesce(new.pontos, 0) < 0 then 'penalidade' else 'lancamento' end,
    case when coalesce(new.pontos, 0) < 0 then 'Nova penalidade: ' else 'Novo lançamento: ' end || public.pontos_texto(coalesce(new.pontos, 0)),
    coalesce(v_atividade, 'Atividade'),
    '/extrato'
  );
  return null;
end;
$$;

create trigger ao_lancar_notificar
  after insert on public.lancamentos
  for each row execute function public.notificar_lancamento();

create or replace function public.notificar_solicitacao()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_membro text;
  v_atividade text;
  v_decisor text;
begin
  select coalesce(nullif(trim(nome), ''), split_part(email, '@', 1)) into v_membro from public.perfis where id = new.membro_id;
  select a.nome into v_atividade
  from public.lancamentos l left join public.atividades a on a.id = l.atividade_id
  where l.id = new.lancamento_id;

  if tg_op = 'INSERT' then
    perform public.notificar_coordenadores(
      'solicitacao_nova', 'Nova solicitação de ajuste',
      v_membro || ' · ' || coalesce(v_atividade, 'Lançamento'), '/solicitacoes'
    );
  elsif old.status = 'pendente' and new.status <> 'pendente' then
    select coalesce(nullif(trim(nome), ''), split_part(email, '@', 1)) into v_decisor from public.perfis where id = new.decidido_por;
    perform public.notificar(
      new.membro_id,
      'solicitacao_' || new.status,
      case when new.status = 'aprovada'
        then 'Solicitação aprovada: ' || public.pontos_texto(coalesce(new.pontos_aprovados, new.pontos_atuais) - new.pontos_atuais)
        else 'Solicitação rejeitada' end,
      coalesce(v_atividade, 'Lançamento') || coalesce(' · ' || v_decisor, ''),
      '/extrato/solicitacoes'
    );
  end if;
  return null;
end;
$$;

create trigger ao_mudar_solicitacao_notificar
  after insert or update of status on public.solicitacoes_ajuste
  for each row execute function public.notificar_solicitacao();

create or replace function public.notificar_conquista()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_conquista public.conquistas%rowtype;
begin
  select * into v_conquista from public.conquistas where id = new.conquista_id;
  perform public.notificar(
    new.membro_id, 'conquista',
    'Você conquistou “' || v_conquista.nome || '”!',
    'Meta de ' || v_conquista.pontos_meta || ' pts' || case when v_conquista.categoria = 'Geral' then '' else ' em ' || v_conquista.categoria end,
    '/minhas-conquistas'
  );
  return null;
end;
$$;

create trigger ao_conquistar_notificar
  after insert on public.conquistas_membros
  for each row execute function public.notificar_conquista();

create or replace function public.notificar_status_membro()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if old.status is distinct from new.status and new.papel = 'membro' then
    perform public.notificar_coordenadores(
      'membro_status',
      coalesce(nullif(trim(new.nome), ''), split_part(new.email, '@', 1))
        || case when new.status = 'inativo' then ' foi desativado' else ' foi reativado' end,
      'Ação registrada no histórico',
      '/membros'
    );
  end if;
  return null;
end;
$$;

create trigger ao_mudar_status_notificar
  after update of status on public.perfis
  for each row execute function public.notificar_status_membro();

create or replace function public.gerar_lembretes()
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_hoje date := (now() at time zone 'America/Fortaleza')::date;
  v_perfil public.perfis%rowtype;
  v_semestre public.semestres%rowtype;
  v_dias integer;
  v_lancamento record;
begin
  select * into v_perfil from public.perfis where id = auth.uid();
  if not found or v_perfil.status <> 'ativo' then
    return;
  end if;

  select * into v_semestre from public.semestres
  where encerrado_em is null and v_hoje between data_inicio and data_fim
  limit 1;

  if found then
    v_dias := v_semestre.data_fim - v_hoje;
    if v_dias <= 7 and (v_semestre.lembrar_membros or v_perfil.papel = 'coordenador') then
      perform public.notificar(
        v_perfil.id, 'semestre_fim',
        case when v_dias = 0 then 'O semestre termina hoje'
             when v_dias = 1 then 'O semestre termina amanhã'
             else 'Semestre termina em ' || v_dias || ' dias' end,
        case when v_perfil.papel = 'coordenador'
             then 'Revise as pendências antes do encerramento'
             else 'Confira sua posição no ranking' end,
        case when v_perfil.papel = 'coordenador' then '/semestres' else '/ranking' end,
        'semestre_fim:' || v_semestre.id
      );
    end if;
  end if;

  if v_perfil.papel = 'membro' then
    for v_lancamento in
      select l.id, a.nome
      from public.lancamentos l
      left join public.atividades a on a.id = l.atividade_id
      where l.membro_id = v_perfil.id
        and l.excluido_em is null
        and ((l.created_at at time zone 'America/Fortaleza')::date + 7) = v_hoje + 1
        and not exists (select 1 from public.solicitacoes_ajuste s where s.lancamento_id = l.id)
    loop
      perform public.notificar(
        v_perfil.id, 'prazo_revisao', 'Prazo de revisão termina amanhã',
        coalesce(v_lancamento.nome, 'Lançamento'), '/extrato',
        'prazo:' || v_lancamento.id
      );
    end loop;
  end if;
end;
$$;

-- down
-- drop function if exists public.gerar_lembretes();
-- drop trigger if exists ao_mudar_status_notificar on public.perfis;
-- drop function if exists public.notificar_status_membro();
-- drop trigger if exists ao_conquistar_notificar on public.conquistas_membros;
-- drop function if exists public.notificar_conquista();
-- drop trigger if exists ao_mudar_solicitacao_notificar on public.solicitacoes_ajuste;
-- drop function if exists public.notificar_solicitacao();
-- drop trigger if exists ao_lancar_notificar on public.lancamentos;
-- drop function if exists public.notificar_lancamento();
-- drop function if exists public.pontos_texto(integer);
-- drop function if exists public.notificar_coordenadores(text, text, text, text);
-- drop function if exists public.notificar(uuid, text, text, text, text, text);
-- drop function if exists public.marcar_notificacoes_lidas();
-- drop table if exists public.notificacoes;
