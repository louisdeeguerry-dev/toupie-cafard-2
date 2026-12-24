-- Toupie Royale : concours « 100 € au premier du classement » (24/12/2026)
-- À coller dans Supabase : SQL Editor → New query → Run, APRÈS schema.sql et classe.sql. Rejouable, rien n'est effacé.
-- Ne modifie aucune table du classé : deux déclencheurs recopient ce qui se passe dans un journal, et c'est tout.
-- Contrôles : concours-tests.sql (transaction annulée à la fin). Mode d'emploi : docs/CONCOURS.md
--
-- - Le classement final se calcule À L'HEURE DE FIN d'après le journal : il ne bouge plus ensuite, même si les parties continuent.
-- - classe.sql efface les matchs au bout de 7 jours : le journal les garde, pour vérifier le gagnant avant de payer.
-- - Égalité : le premier à avoir atteint le total, puis celui qui l'a atteint en moins de parties.
-- - Le joueur connecté ne voit que rangs, pseudos et points. Journal, exclusions et vérification : Louis seulement (SQL Editor).

create table if not exists public.concours (
  id text primary key,
  fin timestamptz not null            -- premier instant qui ne compte plus
);
insert into public.concours (id, fin) values ('fevrier-2027', timestamp '2027-03-01 00:00' at time zone 'Europe/Paris')
  on conflict (id) do nothing;

-- Chaque changement de points
create table if not exists public.concours_points (
  id bigint generated always as identity primary key,
  joueur uuid not null references auth.users (id) on delete cascade,
  points integer not null,
  parties integer not null,
  le timestamptz not null default now()
);
create index if not exists concours_points_joueur on public.concours_points (joueur, id desc);

-- Chaque match terminé : qui a joué avec qui
create table if not exists public.concours_match (
  match uuid not null,
  joueur uuid not null references auth.users (id) on delete cascade,
  rang smallint,
  points integer,
  parti boolean not null,
  etat text not null,
  humains smallint not null,           -- vrais joueurs au départ ; 1 = partie jouée seulement contre l'ordinateur (elle compte : Louis, 24/12)
  depart_le timestamptz not null,
  fini_le timestamptz not null,
  primary key (match, joueur)
);
create index if not exists concours_match_joueur on public.concours_match (joueur);

-- Joueurs écartés après vérification (Louis) : insert into public.concours_exclu (joueur, motif) values ('…', '…');
create table if not exists public.concours_exclu (
  joueur uuid primary key references auth.users (id) on delete cascade,
  motif text not null,
  le timestamptz not null default now()
);

alter table public.concours enable row level security;
alter table public.concours_points enable row level security;
alter table public.concours_match enable row level security;
alter table public.concours_exclu enable row level security;
revoke all on table public.concours, public.concours_points, public.concours_match, public.concours_exclu from public, anon, authenticated;

create or replace function public.concours_noter_points() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.concours_points (joueur, points, parties, le) values (new.joueur, new.points, new.parties, now());
  return null;
end; $$;
drop trigger if exists concours_points_change on public.classe_rang;
create trigger concours_points_change after update on public.classe_rang
  for each row when (old.points is distinct from new.points) execute function public.concours_noter_points();
-- Points gagnés avant l'installation de ce fichier : une première ligne par joueur
insert into public.concours_points (joueur, points, parties, le)
  select r.joueur, r.points, r.parties, r.maj_le from public.classe_rang r
   where r.points > 0 and not exists (select 1 from public.concours_points c where c.joueur = r.joueur);

-- classe_appliquer et classe_clore écrivent les rangs PUIS l'état du match : ici les rangs sont déjà là
create or replace function public.concours_noter_match() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.concours_match (match, joueur, rang, points, parti, etat, humains, depart_le, fini_le)
    select mj.match, mj.joueur, mj.rang_final, mj.points_gagnes, mj.abandon_le is not null, new.etat,
           (select count(*) from public.classe_match_joueur h where h.match = new.id and not h.bot), new.depart_le, new.fini_le
      from public.classe_match_joueur mj where mj.match = new.id and mj.joueur is not null
    on conflict do nothing;
  return null;
end; $$;
drop trigger if exists concours_match_fini on public.classe_match;
create trigger concours_match_fini after update on public.classe_match
  for each row when (old.fini_le is null and new.fini_le is not null) execute function public.concours_noter_match();

-- Le classement complet, à l'heure de fin (ou maintenant si le concours n'est pas fini)
create or replace function public.concours_rangs() returns table (rang bigint, joueur uuid, pseudo text, points integer, parties integer, le timestamptz)
language sql security definer set search_path = '' stable as $$
  select rank() over (order by d.points desc, d.le, d.parties), d.joueur, pr.pseudo, d.points, d.parties, d.le
    from (select distinct on (c.joueur) c.joueur, c.points, c.parties, c.le
            from public.concours_points c
           where c.le < (select k.fin from public.concours k where k.id = 'fevrier-2027')
           order by c.joueur, c.id desc) d
    join public.profil pr on pr.id = d.joueur
   where d.points > 0 and not exists (select 1 from public.concours_exclu x where x.joueur = d.joueur);
$$;

-- Ce que le jeu affiche : les 20 premiers, et la place du joueur connecté
create or replace function public.concours_classement() returns jsonb
language plpgsql security definer set search_path = '' stable as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'non_connecte'; end if;
  return (with r as materialized (select * from public.concours_rangs())
    select jsonb_build_object(
      'fin', (select k.fin from public.concours k where k.id = 'fevrier-2027'),
      'fini', (select k.fin <= now() from public.concours k where k.id = 'fevrier-2027'),
      'joueurs', (select count(*) from r),
      'premiers', coalesce((select jsonb_agg(jsonb_build_object('rang', t.rang, 'pseudo', t.pseudo, 'points', t.points, 'moi', t.joueur = v_uid) order by t.rang, t.pseudo)
                              from (select * from r order by r.rang, r.pseudo limit 20) t), '[]'::jsonb),
      'moi', (select jsonb_build_object('rang', r.rang, 'points', r.points) from r where r.joueur = v_uid)));
end; $$;

-- Vérification avant de payer (Louis, SQL Editor) : select * from public.concours_verifier();
-- Suspect si presque tous les matchs gagnés l'ont été contre des comptes tout neufs, ou toujours contre les mêmes.
-- Seul contre l'ordinateur, personne ne confirme le résultat : regarder seul_premier (toujours 1er ?), le nombre de matchs par jour
-- et la durée (des matchs plus courts qu'une vraie partie = résultat envoyé sans jouer).
drop function if exists public.concours_verifier(integer);
create or replace function public.concours_verifier(p_combien integer default 5)
returns table (rang bigint, pseudo text, email text, points integer, compte_cree_le timestamptz, matchs bigint, premieres_places bigint,
               adversaires bigint, adversaires_neufs_pct numeric, adversaire_le_plus_frequent_pct numeric, match_le_plus_court interval,
               seul bigint, seul_premier bigint, seul_duree_mediane interval, max_matchs_par_jour bigint)
language sql security definer set search_path = '' stable as $$
  select r.rang, r.pseudo, u.email::text, r.points, u.created_at,
         (select count(*) from public.concours_match m where m.joueur = r.joueur and m.etat = 'fini'),
         (select count(*) from public.concours_match m where m.joueur = r.joueur and m.etat = 'fini' and m.rang = 1),
         a.nb, a.neufs, a.frequent,
         (select min(m.fini_le - m.depart_le) from public.concours_match m where m.joueur = r.joueur and m.etat = 'fini'),
         s.nb, s.premier, s.mediane,
         (select max(j.n) from (select count(*) as n from public.concours_match m where m.joueur = r.joueur and m.etat = 'fini'
                                 group by (m.fini_le at time zone 'Europe/Paris')::date) j)
    from public.concours_rangs() r
    join auth.users u on u.id = r.joueur
    left join lateral (
      select count(*) as nb,
             round(100.0 * sum(t.neufs) / nullif(sum(t.n), 0)) as neufs,        -- adversaires au compte créé moins de 48 h avant le match
             round(100.0 * max(t.n) / nullif((select count(*) from public.concours_match m where m.joueur = r.joueur and m.etat = 'fini'), 0)) as frequent
        from (select b.joueur, count(*) as n, count(*) filter (where ub.created_at > b.depart_le - interval '48 hours') as neufs
                from public.concours_match m
                join public.concours_match b on b.match = m.match and b.joueur <> m.joueur
                join auth.users ub on ub.id = b.joueur
               where m.joueur = r.joueur and m.etat = 'fini'
               group by b.joueur) t) a on true
    left join lateral (
      select count(*) as nb, count(*) filter (where m.rang = 1) as premier,
             percentile_cont(0.5) within group (order by m.fini_le - m.depart_le) as mediane
        from public.concours_match m where m.joueur = r.joueur and m.etat = 'fini' and m.humains = 1) s on true
   where r.rang <= p_combien order by r.rang, r.pseudo;
$$;

revoke all on function public.concours_noter_points() from public, anon, authenticated;
revoke all on function public.concours_noter_match() from public, anon, authenticated;
revoke all on function public.concours_rangs() from public, anon, authenticated;
revoke all on function public.concours_verifier(integer) from public, anon, authenticated;
revoke all on function public.concours_classement() from public, anon, authenticated;
grant execute on function public.concours_classement() to authenticated;
