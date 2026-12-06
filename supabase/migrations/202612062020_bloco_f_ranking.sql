drop function if exists public.ranking_periodo(date, date);

create function public.ranking_periodo(p_inicio date, p_fim date)
returns table (
  posicao bigint,
  membro_id uuid,
  nome text,
  pontos bigint,
  total_lancamentos bigint,
  conquistas bigint,
  eh_voce boolean
)
language sql
stable
security definer
set search_path to 'public'
as $$
  with totais as (
    select
      p.id,
      coalesce(nullif(trim(p.nome), ''), 'Membro sem nome') as nome,
      coalesce(sum(l.pontos), 0) as pontos,
      count(l.id) as total_lancamentos
    from public.perfis p
    left join public.lancamentos l
      on l.membro_id = p.id
     and l.excluido_em is null
     and l.data_execucao between p_inicio and p_fim
    where p.papel = 'membro'
      and p.status = 'ativo'
    group by p.id, p.nome
  )
  select
    rank() over (order by t.pontos desc, t.total_lancamentos desc) as posicao,
    t.id as membro_id,
    t.nome,
    t.pontos,
    t.total_lancamentos,
    (
      select count(*)
      from public.conquistas_membros cm
      where cm.membro_id = t.id
        and (cm.conquistado_em at time zone 'America/Fortaleza')::date between p_inicio and p_fim
    ) as conquistas,
    (t.id = auth.uid()) as eh_voce
  from totais t
  order by posicao, t.nome, t.id;
$$;

-- down
-- drop function if exists public.ranking_periodo(date, date);
-- create function public.ranking_periodo(p_inicio date, p_fim date) returns table(posicao bigint, nome text, pontos bigint, total_lancamentos bigint, eh_voce boolean) language sql stable security definer set search_path to 'public' as $$ with totais as (select p.id, coalesce(nullif(trim(p.nome), ''), 'Membro sem nome') as nome, coalesce(sum(l.pontos), 0) as pontos, count(l.id) as total_lancamentos from public.perfis p left join public.lancamentos l on l.membro_id = p.id and l.excluido_em is null and l.data_execucao between p_inicio and p_fim where p.papel = 'membro' and p.status = 'ativo' group by p.id, p.nome) select rank() over (order by pontos desc, total_lancamentos desc) as posicao, nome, pontos, total_lancamentos, (id = auth.uid()) as eh_voce from totais order by posicao, nome, id; $$;
