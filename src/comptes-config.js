// 23/12 (Louis, sortie publique : « il faut qu'on crée un compte pour pouvoir, quand on revient, rester connecté et garder notre
// progression ») : comptes joueurs avec Supabase. À REMPLIR quand le projet Supabase existe (Réglages du projet → API) :
// - URL : l'adresse du projet, par exemple 'https://abcdefghijkl.supabase.co' ;
// - CLE_PUBLIQUE : la clé « publishable » (elle commence par sb_publishable_). Elle peut être dans le code public.
// JAMAIS la clé « secret » (sb_secret_…) ici ni ailleurs dans le dépôt.
// Les deux vides = comptes DÉSACTIVÉS : le jeu marche comme avant (sauvegarde dans le navigateur seulement).
// Mode d'emploi complet : docs/supabase/LISEZ-MOI.md
export const SUPABASE_URL = 'https://cvnlvhjzbcvlxeohwdhr.supabase.co';
export const SUPABASE_CLE_PUBLIQUE = 'sb_publishable_AAz6DSBVYD93IXHFLRlCzQ_LbpW1gC1';

export const comptesConfigures = () => !!(SUPABASE_URL && SUPABASE_CLE_PUBLIQUE);
