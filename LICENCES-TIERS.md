# Code et assets tiers embarqués

| Fichier(s) | Origine | Licence |
|---|---|---|
| `vendor/three.module.js` | [Three.js](https://github.com/mrdoob/three.js) r160 (copié depuis le jeu 1 ; une ligne corrigée le 29/12 dans compileAsync) | MIT |
| `vendor/mqtt.min.js` | [MQTT.js](https://github.com/mqttjs/MQTT.js) 5.10.1 (relais du défi entre amis via des serveurs MQTT publics : EMQX, HiveMQ, Mosquitto) | MIT |
| `vendor/peerjs.min.js` | [PeerJS](https://github.com/peers/peerjs) 1.5.4 (connexion directe entre deux navigateurs, défi entre amis) ; serveur public de mise en relation 0.peerjs.com | MIT |
| `vendor/supabase.min.js` | [supabase-js](https://github.com/supabase/supabase-js) 2.121.0, client officiel Supabase (paquet npm `@supabase/supabase-js`, fichier `dist/umd/supabase.js`) ; licence copiée dans `vendor/supabase-LICENCE.txt` ; chargé seulement si `src/comptes-config.js` est rempli | MIT |
| `vendor/jsm/` | Post-traitement de Three.js r160 (EffectComposer, UnrealBloomPass, OutputPass…), paquet npm `three@0.160.0` | MIT |
| `sons/*.wav`, `sons/*.mp3` | Packs [Kenney](https://kenney.nl) (Impact, Interface, RPG Audio, Digital Audio), copiés depuis le jeu 1 — voir `sons/LICENCE.txt` | CC0 (domaine public) |
| `sons/musique/acoustique-menu.mp3` | J. S. Bach, Prélude en do majeur BWV 846, [Kimiko Ishizaka](https://commons.wikimedia.org/wiki/File:Kimiko_Ishizaka_-_Bach_-_Well-Tempered_Clavier,_Book_1_-_01_Prelude_No._1_in_C_major,_BWV_846.ogg) | CC0 1.0 |
| `sons/musique/acoustique-atelier.mp3` | J. S. Bach, Prélude de la Suite pour violoncelle BWV 1007, [Chris / Fopseh](https://commons.wikimedia.org/wiki/File:Bach_Cello_Suite_1_Prelude_(BWV_1007)_Played_by_Chris.ogg) | CC0 1.0 |
| `sons/musique/acoustique-partie.mp3` | J. S. Bach, Concerto italien BWV 971, Presto, [Radek Materka](https://commons.wikimedia.org/wiki/File:J._S._Bach_-_Italian_Concerto,_BWV._971_-_3._Presto.ogg) | CC0 1.0 |
| `sons/musique/acoustique-duel.mp3` | J. S. Bach, Prélude en do mineur BWV 847, [Kimiko Ishizaka](https://commons.wikimedia.org/wiki/File:Kimiko_Ishizaka_-_Bach_-_Well-Tempered_Clavier,_Book_1_-_03_Prelude_No._2_in_C_minor,_BWV_847.ogg) | CC0 1.0 |

Tout le reste (code, modèles 3D construits en code, textures dessinées en code) est original.
| `vendor/jsm/loaders/GLTFLoader.js`, `BufferGeometryUtils.js` | [Three.js](https://github.com/mrdoob/three.js) r160 (copiés depuis le jeu 1) | MIT |
| `assets/modeles/*.glb` | Modèles créés pour le jeu avec Blender (`outils/blender/toupies.py`) ; Blender ([bpy](https://pypi.org/project/bpy/)) est un outil GPL, les modèles produits nous appartiennent | — |
| `vendor/jsm/loaders/RGBELoader.js` | [Three.js](https://github.com/mrdoob/three.js) r160 (paquet npm `three@0.160.0`) | MIT |
| `assets/hdri/studio_small_09_1k.hdr` | HDRI « Studio Small 09 », [Poly Haven](https://polyhaven.com/a/studio_small_09) | CC0 |
| `assets/modeles/gobelin-voleur.glb` (ancien, __GOBELIN_V1), `gobelin-voleur-v3.glb`, `gobelin-gros.glb`, `gobelin-blinde.glb`, `gobelin-coureur.glb`, `gobelin-piegeur.glb` (ancien, __PIEGEUR_ANNEAU_AVANT), `gobelin-piegeur-dos.glb` (26/12, piège refait dans Blender), `piege-sol.glb` (24/12/2026, en jeu) | Image, modèle, texture et mouvements générés par [Meshy](https://www.meshy.ai/terms-of-use) avec le compte de Louis (plan payant Premium, 23-24/12/2026 ; modèle 01a2a535-0d40-74e3-b9ee-cee41dfa154f) ; squelette et poids refaits dans Blender. Conditions Meshy § 3.2 : le client payant possède ses résultats ; les mouvements (§ 2.3, 3.1) seulement intégrés à ce GLB, ne pas publier les animations seules | Propriété de Louis (conditions Meshy) |

`sons/musique/calme-*.mp3` (24/12/2026) : créations maison (`outils/musique/composer.mjs`), aucune licence tierce.
