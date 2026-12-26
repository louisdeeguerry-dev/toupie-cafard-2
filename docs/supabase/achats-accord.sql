-- Accord « pas de remboursement » gardé avec chaque paiement (26/12/2026, MODE TEST) : INSTALLÉ le 26/12/2026 sur Supabase, en mode test.
-- À coller dans le SQL Editor de Supabase APRÈS achats.sql (déjà installé le 26/12 en mode test), et à rejouer après lui
-- si achats.sql est rejoué. Rejouable sans danger ; ne touche à aucune ligne existante.
-- Pourquoi : Code de la consommation, L221-28 13° — le joueur ne perd son droit de rétractation de 14 jours que s'il a demandé à
-- recevoir tout de suite et reconnu perdre ce droit. On garde donc la PREUVE : version du texte accepté et date (celle du serveur).
-- Les textes eux-mêmes sont dans supabase/functions/_partage/achats.js (ACCORD, ACCORD_VERSION) et src/paiement.js.

alter table public.paiements add column if not exists accord_version text;  -- version du texte accepté (ex. 2026-12-26)
alter table public.paiements add column if not exists accord_le timestamptz; -- moment de l'accord (création de la page de paiement)

-- achat_noter exige désormais l'accord : l'ancienne version sans accord (6 paramètres) est retirée, la nouvelle refuse un accord vide.
drop function if exists public.achat_noter(text, uuid, text, integer, integer, integer);
create or replace function public.achat_noter(p_session text, p_joueur uuid, p_produit text, p_centimes integer,
  p_jours integer, p_boites integer, p_accord_version text, p_accord_le timestamptz) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(p_accord_version, '') = '' or p_accord_le is null then
    raise exception 'accord_manquant' using errcode = '22023';
  end if;
  insert into public.paiements (session, joueur, produit, centimes, jours, boites, accord_version, accord_le)
  values (p_session, (select id from auth.users where id = p_joueur), p_produit, p_centimes, p_jours, p_boites,
    p_accord_version, p_accord_le)
  on conflict (session) do nothing;
  return 'note';
end; $$;

revoke all on function public.achat_noter(text, uuid, text, integer, integer, integer, text, timestamptz) from public, anon, authenticated;
grant execute on function public.achat_noter(text, uuid, text, integer, integer, integer, text, timestamptz) to service_role;
