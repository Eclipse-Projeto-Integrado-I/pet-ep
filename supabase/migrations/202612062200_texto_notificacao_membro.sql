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
      case when new.status = 'inativo' then 'Membro desativado: ' else 'Membro reativado: ' end
        || coalesce(nullif(trim(new.nome), ''), split_part(new.email, '@', 1)),
      'Ação registrada no histórico',
      '/membros'
    );
  end if;
  return null;
end;
$$;

-- down
-- (restaurar notificar_status_membro da migração 202612062100_bloco_d_notificacoes.sql)
