-- Retrait de recompenses-rang.sql (rejouable). Ne touche ni au classement, ni aux saisons, ni aux sauvegardes.
drop function if exists public.recompense_rang_mois(text);
