-- Toupie Royale : récompense de fin de mois selon le rang classé, lecture du rang de FIN de mois (29/12/2026). PAS INSTALLÉ.
-- À coller dans Supabase (SQL Editor → New query → Run) APRÈS concours.sql, avant le 31 janvier 2027 à 23 h 59 (heure de Paris).
-- Sans lui, le jeu ne donne pas la récompense de janvier : il réessaie (src/recompensesRang.js), jusqu'à la fin de février.
-- Rejouable (create or replace). Retrait : recompenses-rang-retrait.sql. Contrôles : recompenses-rang-tests.sql, lancés en local par
-- outils/recompenses-rang-pglite.mjs (PGlite).
--
-- Pourquoi : à la fin de janvier, concours_clore enregistre le classement (concours_classement) PUIS divise les points par deux, au
-- même instant. Le jeu ne peut donc plus lire le rang de fin de mois dans classe_rang ; il lit ici SA ligne enregistrée.
-- Une partie commencée avant 23 h 59 et finie après compte pour le mois suivant (concours.sql, point 4) : jamais ici.
-- Rend { clos: false } tant que le mois n'est pas fermé (fermeture faite ici si l'heure est passée, comme au premier appel du classé),
-- puis { clos: true, points } (points : null = pas classé à la fin du mois, aucune partie classée). Rien d'autre (ni pseudo, ni place
-- des autres). Décembre n'a pas de fin de saison au serveur : le jeu lit classe_ladder (voir src/recompensesRang.js).

create or replace function public.recompense_rang_mois(p_mois text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_clos timestamptz; v_points integer;
begin
  if v_uid is null then raise exception 'non_connecte'; end if;
  if p_mois is null or p_mois !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' then raise exception 'mois'; end if;
  perform public.concours_si_fini(); -- heure de fin passée mais pas encore fermée (pg_cron en retard) : fermée maintenant
  select clos_le into v_clos from public.concours_saison where id = p_mois;
  if v_clos is null then return jsonb_build_object('clos', false); end if;
  select c.points into v_points from public.concours_classement c where c.saison = p_mois and c.joueur = v_uid;
  return jsonb_build_object('clos', true, 'points', v_points);
end; $$;
revoke all on function public.recompense_rang_mois(text) from public, anon, authenticated;
grant execute on function public.recompense_rang_mois(text) to authenticated;
