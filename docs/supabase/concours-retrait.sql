-- Retrait de concours.sql (27/12/2026, saisons mensuelles le 28/12) : arrête la fermeture programmée (pg_cron) et enlève les
-- déclencheurs et les fonctions du concours : plus aucune baisse de fin de mois. Le classé redevient exactement
-- celui de classe.sql (effacement des matchs après 7 jours compris). Rejouable.
-- Gardé : concours_anonymiser (un compte supprimé plus tard perd quand même son pseudo dans l'historique).
-- Les tables concours_saison et concours_classement et la colonne classe_rang.points_le sont GARDÉES (historique) :
-- pour tout effacer, enlever les « -- » des trois dernières lignes (à ne faire qu'après le paiement et la vérification).
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    execute $c$select cron.unschedule('concours-fin') where exists (select 1 from cron.job where jobname = 'concours-fin')$c$;
  end if;
end $$;
drop trigger if exists concours_match_joueur on public.classe_match_joueur;
drop trigger if exists concours_file on public.classe_file;
drop trigger if exists concours_rang on public.classe_rang;
drop trigger if exists concours_garder_match on public.classe_match;
drop function if exists public.concours_match_joueur();
drop function if exists public.concours_file();
drop function if exists public.concours_rang();
drop function if exists public.concours_garder_match();
drop function if exists public.concours_si_fini();
drop function if exists public.concours_clore();
drop function if exists public.concours_apres_baisse(integer);
drop function if exists public.concours_fin_de(text);
-- drop table if exists public.concours_classement; drop function if exists public.concours_anonymiser();
-- drop table if exists public.concours_saison;
-- alter table public.classe_rang drop column if exists points_le;
