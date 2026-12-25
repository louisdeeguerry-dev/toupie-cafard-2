-- INSTALLÉ dans Supabase le 25/12/2026 (migration compteur_anonyme). Copie pour docs/supabase/.
create table public.compteur_jour (
  jour date primary key,
  joueurs_avec_compte integer not null default 0,
  joueurs_sans_compte integer not null default 0,
  parties_avec_compte integer not null default 0,
  parties_sans_compte integer not null default 0
);
alter table public.compteur_jour enable row level security; -- aucune règle : personne ne lit ni n'écrit directement
revoke all on public.compteur_jour from anon, authenticated;

create function public.compter(p_quoi text, p_compte boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare j integer := (p_quoi = 'joueur')::int; p integer := (p_quoi = 'partie')::int; c integer := coalesce(p_compte, false)::int;
begin
  if p_quoi is null or p_quoi not in ('joueur', 'partie') then raise exception 'quoi_inconnu'; end if;
  insert into public.compteur_jour as t values ((now() at time zone 'Europe/Paris')::date, j*c, j*(1-c), p*c, p*(1-c))
  on conflict (jour) do update set
    joueurs_avec_compte = t.joueurs_avec_compte + excluded.joueurs_avec_compte,
    joueurs_sans_compte = t.joueurs_sans_compte + excluded.joueurs_sans_compte,
    parties_avec_compte = t.parties_avec_compte + excluded.parties_avec_compte,
    parties_sans_compte = t.parties_sans_compte + excluded.parties_sans_compte;
end $$;
revoke all on function public.compter(text, boolean) from public;
grant execute on function public.compter(text, boolean) to anon, authenticated;
