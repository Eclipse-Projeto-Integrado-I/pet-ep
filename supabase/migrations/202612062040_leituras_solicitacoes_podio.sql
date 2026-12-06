create or replace function public.minhas_solicitacoes()
returns table (
  id bigint,
  created_at timestamptz,
  lancamento_id bigint,
  atividade text,
  data_execucao date,
  lancado_em timestamptz,
  motivo text,
  pontos_atuais integer,
  pontos_sugeridos integer,
  pontos_aprovados integer,
  status text,
  justificativa text,
  decidido_em timestamptz,
  decidido_por_nome text
)
language sql
stable
security definer
set search_path to 'public'
as $$
  select
    s.id,
    s.created_at,
    s.lancamento_id,
    a.nome,
    l.data_execucao,
    l.created_at,
    s.motivo,
    s.pontos_atuais,
    s.pontos_sugeridos,
    s.pontos_aprovados,
    s.status,
    s.justificativa,
    s.decidido_em,
    coalesce(nullif(trim(p.nome), ''), split_part(p.email, '@', 1))
  from public.solicitacoes_ajuste s
  join public.lancamentos l on l.id = s.lancamento_id
  left join public.atividades a on a.id = l.atividade_id
  left join public.perfis p on p.id = s.decidido_por
  where s.membro_id = auth.uid()
  order by s.created_at desc;
$$;

create or replace function public.classificacao_do_semestre(p_semestre bigint)
returns table (
  posicao integer,
  membro_id uuid,
  nome text,
  pontos integer,
  total_lancamentos integer,
  conquistas integer,
  eh_voce boolean
)
language sql
stable
security definer
set search_path to 'public'
as $$
  select
    c.posicao,
    c.membro_id,
    coalesce(nullif(trim(p.nome), ''), 'Membro sem nome'),
    c.pontos,
    c.total_lancamentos,
    c.conquistas,
    (c.membro_id = auth.uid())
  from public.classificacao_final c
  join public.perfis p on p.id = c.membro_id
  join public.semestres s on s.id = c.semestre_id
  where c.semestre_id = p_semestre
    and (s.publicado_em is not null or public.usuario_e_coordenador())
  order by c.posicao, 3;
$$;

-- down
-- drop function if exists public.classificacao_do_semestre(bigint);
-- drop function if exists public.minhas_solicitacoes();
