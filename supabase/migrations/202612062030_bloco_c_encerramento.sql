alter table public.semestres
  add column if not exists zerar_ranking boolean not null default true,
  add column if not exists publicar_podio boolean not null default true,
  add column if not exists lembrar_membros boolean not null default true,
  add column if not exists encerrado_em timestamptz,
  add column if not exists encerrado_por uuid references public.perfis(id),
  add column if not exists publicado_em timestamptz;

create table if not exists public.classificacao_final (
  semestre_id bigint not null references public.semestres(id),
  membro_id uuid not null references public.perfis(id),
  posicao integer not null,
  pontos integer not null,
  total_lancamentos integer not null,
  conquistas integer not null default 0,
  primary key (semestre_id, membro_id)
);

alter table public.classificacao_final enable row level security;

create policy usuarios_veem_classificacao_publicada
  on public.classificacao_final for select
  using (
    public.usuario_e_coordenador()
    or exists (
      select 1 from public.semestres s
      where s.id = classificacao_final.semestre_id and s.publicado_em is not null
    )
  );

drop policy if exists coordenadores_editam_semestres on public.semestres;

create policy coordenadores_editam_semestres
  on public.semestres for update
  using (public.usuario_e_coordenador() and encerrado_em is null)
  with check (public.usuario_e_coordenador());

create or replace function public.encerrar_semestre(p_id bigint)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_semestre public.semestres%rowtype;
  v_hoje date := (now() at time zone 'America/Fortaleza')::date;
begin
  if not public.usuario_e_coordenador() then
    raise exception 'Apenas a coordenação pode encerrar o semestre.';
  end if;

  select * into v_semestre from public.semestres where id = p_id for update;

  if not found then
    raise exception 'Semestre não encontrado.';
  end if;

  if v_semestre.encerrado_em is not null then
    raise exception 'Este semestre já foi encerrado.';
  end if;

  if v_semestre.data_inicio > v_hoje then
    raise exception 'Não é possível encerrar um semestre que ainda não começou.';
  end if;

  insert into public.classificacao_final (semestre_id, membro_id, posicao, pontos, total_lancamentos, conquistas)
  select p_id, r.membro_id, r.posicao, r.pontos, r.total_lancamentos, r.conquistas
  from public.ranking_periodo(v_semestre.data_inicio, least(v_semestre.data_fim, v_hoje)) r;

  update public.semestres
  set encerrado_em = now(),
      encerrado_por = auth.uid(),
      data_fim = least(data_fim, v_hoje),
      publicado_em = case when publicar_podio then now() else null end
  where id = p_id;

  insert into public.auditoria (autor_id, acao, tabela, registro_id, antes, depois)
  values (auth.uid(), 'semestre_encerrado', 'semestres', p_id::text,
          to_jsonb(v_semestre),
          (select to_jsonb(s) from public.semestres s where s.id = p_id));
end;
$$;

-- down
-- drop function if exists public.encerrar_semestre(bigint);
-- drop policy if exists coordenadores_editam_semestres on public.semestres;
-- create policy coordenadores_editam_semestres on public.semestres for update using (usuario_e_coordenador()) with check (usuario_e_coordenador());
-- drop table if exists public.classificacao_final;
-- alter table public.semestres drop column if exists publicado_em, drop column if exists encerrado_por, drop column if exists encerrado_em, drop column if exists lembrar_membros, drop column if exists publicar_podio, drop column if exists zerar_ranking;
