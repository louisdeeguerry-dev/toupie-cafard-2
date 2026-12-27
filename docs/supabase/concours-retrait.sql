-- Retrait de concours.sql (27/12/2026) : enlève les déclencheurs et les fonctions du concours. Le classé redevient exactement
-- celui de classe.sql (effacement des matchs après 7 jours compris). Rejouable.
-- Gardé : concours_anonymiser (un compte supprimé plus tard perd quand même son pseudo dans l'historique).
-- Les tables concours_saison et concours_classement et la colonne classe_rang.points_le sont GARDÉES (historique) :
-- pour tout effacer, enlever les « -- » des trois dernières lignes (à ne faire qu'après le paiement et la vérification).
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
-- drop table if exists public.concours_classement; drop function if exists public.concours_anonymiser();
-- drop table if exists public.concours_saison;
-- alter table public.classe_rang drop column if exists points_le;
