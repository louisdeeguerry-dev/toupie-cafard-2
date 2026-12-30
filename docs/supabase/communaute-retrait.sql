-- Retrait de communaute.sql (30/12/2026), rejouable. Le jeu cache alors la Communauté tout seul ; les amis restent.
-- Pour seulement FERMER (urgence) sans rien retirer : select public.commu_admin_regler('ouvert_general', 0);  (ou 'ouvert_prive')
-- Les tables sont GARDÉES, illisibles depuis le jeu : la purge ne tourne plus, donc pour tenir la durée de conservation annoncée aux
-- joueurs, tout effacer en enlevant les « -- » de la dernière ligne.
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    execute $c$select cron.unschedule('commu-purge') where exists (select 1 from cron.job where jobname = 'commu-purge')$c$;
  end if;
end $$;
create or replace function public.ami_nouvelles() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi();
begin
  return jsonb_build_object('demandes', (select count(*) from public.ami_lien where vers = v_moi and not accepte and not masque),
                            'invitations', public.ami_invitations_de(v_moi));
end; $$;
drop view if exists public.commu_a_moderer;
do $$ declare f record; begin
  for f in select p.oid::regprocedure as s from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'commu\_%' loop
    execute format('drop function %s', f.s);
  end loop;
end $$;
-- drop table if exists public.commu_signalement, public.commu_message, public.commu_prive, public.commu_muet, public.commu_mot, public.commu_reglage;
