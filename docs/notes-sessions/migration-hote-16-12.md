Session « migration d'hôte en ligne » — commit 7454ffa, publié (main + gh-pages).
Fichiers committés : src/multi.js, src/main.js, index.html, ETAT.md, PROMPTS.md.
index.html a été versionné sur une copie propre (HEAD + multi.js/main.js) : les empreintes de augmentes.js, pieces.js,
stats.js, i18n-en.js y sont celles de HEAD. La session d'équilibrage DOIT relancer `node outils/versionner.mjs` avant sa publication.
Fichiers de l'équilibrage non touchés (laissés modifiés, non committés).
Mécanisme : MIGRATION_HOTE dans src/multi.js (archive de l'hôte, successeur = humain en vie au plus petit id, passation 'cede',
reprise après 45 s sans nouvelles, forfait immédiat si l'adversaire humain part). Non testé par le vrai relais MQTT entre 2 appareils.
