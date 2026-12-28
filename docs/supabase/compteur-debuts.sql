-- PAS ENCORE INSTALLÉ (28/12/2026) : attend le oui de Louis. À passer après compteur.sql ; rejouable sans risque.
-- Trois débuts de plus dans le compteur anonyme, une fois par appareil (src/compteur.js) : 'nouveau' (jeu ouvert pour la première fois),
-- 'tutoriel' (premier tutoriel fini), 'premiere' (première vraie partie commencée). Des totaux par jour seulement, aucun identifiant.
-- Par AJOUT : les 4 colonnes d'origine gardent leur ordre et leur sens, 'joueur' et 'partie' marchent comme avant.
-- La fonction est remplacée sur place (même signature) : ses droits (anon, authenticated) sont conservés.
-- Retrait : compteur-debuts-retrait.sql (garde les données).
begin;
alter table public.compteur_jour
  add column if not exists nouveaux_avec_compte integer not null default 0,
  add column if not exists nouveaux_sans_compte integer not null default 0,
  add column if not exists tutoriels_avec_compte integer not null default 0,
  add column if not exists tutoriels_sans_compte integer not null default 0,
  add column if not exists premieres_avec_compte integer not null default 0,
  add column if not exists premieres_sans_compte integer not null default 0;

create or replace function public.compter(p_quoi text, p_compte boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare c integer := coalesce(p_compte, false)::int; s integer := 1 - coalesce(p_compte, false)::int;
  j integer := (p_quoi = 'joueur')::int; p integer := (p_quoi = 'partie')::int;
  n integer := (p_quoi = 'nouveau')::int; t integer := (p_quoi = 'tutoriel')::int; d integer := (p_quoi = 'premiere')::int;
begin
  if p_quoi is null or p_quoi not in ('joueur', 'partie', 'nouveau', 'tutoriel', 'premiere') then raise exception 'quoi_inconnu'; end if;
  insert into public.compteur_jour as x (jour, joueurs_avec_compte, joueurs_sans_compte, parties_avec_compte, parties_sans_compte,
    nouveaux_avec_compte, nouveaux_sans_compte, tutoriels_avec_compte, tutoriels_sans_compte, premieres_avec_compte, premieres_sans_compte)
  values ((now() at time zone 'Europe/Paris')::date, j*c, j*s, p*c, p*s, n*c, n*s, t*c, t*s, d*c, d*s)
  on conflict (jour) do update set
    joueurs_avec_compte = x.joueurs_avec_compte + excluded.joueurs_avec_compte,
    joueurs_sans_compte = x.joueurs_sans_compte + excluded.joueurs_sans_compte,
    parties_avec_compte = x.parties_avec_compte + excluded.parties_avec_compte,
    parties_sans_compte = x.parties_sans_compte + excluded.parties_sans_compte,
    nouveaux_avec_compte = x.nouveaux_avec_compte + excluded.nouveaux_avec_compte,
    nouveaux_sans_compte = x.nouveaux_sans_compte + excluded.nouveaux_sans_compte,
    tutoriels_avec_compte = x.tutoriels_avec_compte + excluded.tutoriels_avec_compte,
    tutoriels_sans_compte = x.tutoriels_sans_compte + excluded.tutoriels_sans_compte,
    premieres_avec_compte = x.premieres_avec_compte + excluded.premieres_avec_compte,
    premieres_sans_compte = x.premieres_sans_compte + excluded.premieres_sans_compte;
end $$;
commit;
