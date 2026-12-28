-- Retrait de compteur-debuts.sql : la fonction d'origine revient ('joueur' et 'partie' seulement, colonnes nommées).
-- Les 6 colonnes et leurs totaux sont GARDÉS. Le jeu continue sans rien voir : ses envois des trois débuts sont refusés en silence.
begin;
create or replace function public.compter(p_quoi text, p_compte boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare j integer := (p_quoi = 'joueur')::int; p integer := (p_quoi = 'partie')::int; c integer := coalesce(p_compte, false)::int;
begin
  if p_quoi is null or p_quoi not in ('joueur', 'partie') then raise exception 'quoi_inconnu'; end if;
  insert into public.compteur_jour as t (jour, joueurs_avec_compte, joueurs_sans_compte, parties_avec_compte, parties_sans_compte)
  values ((now() at time zone 'Europe/Paris')::date, j*c, j*(1-c), p*c, p*(1-c))
  on conflict (jour) do update set
    joueurs_avec_compte = t.joueurs_avec_compte + excluded.joueurs_avec_compte,
    joueurs_sans_compte = t.joueurs_sans_compte + excluded.joueurs_sans_compte,
    parties_avec_compte = t.parties_avec_compte + excluded.parties_avec_compte,
    parties_sans_compte = t.parties_sans_compte + excluded.parties_sans_compte;
end $$;
commit;
