// Service worker de Toupie Royale (27/12/2026) : RÉSERVÉ AUX NOTIFICATIONS. Exprès, il n'a AUCUN gestionnaire « fetch » et
// n'utilise AUCUN cache : le navigateur charge le jeu exactement comme avant (index.html, empreintes ?v=, actualisation
// automatique de src/actualisation.js). Il ne fait que deux choses : afficher une notification reçue (push), et ouvrir le jeu
// quand on la touche (notificationclick). Inscrit par src/notifications.js, seulement si le joueur active les notifications.
// Contrôlé par outils/notifications-navigateur.mjs (aucun « fetch » ici, nouvelle version toujours vue tout de suite).

self.addEventListener('install', () => self.skipWaiting()); // une nouvelle version de ce fichier remplace l'ancienne sans attendre

const TEXTE_DE_SECOURS = { titre: 'Toupie Royale', corps: '🎯 Tes missions du jour sont prêtes !' };

self.addEventListener('push', e => {
  let m = TEXTE_DE_SECOURS;
  try { const d = e.data && e.data.json(); if (d && typeof d.corps === 'string') m = d; } catch { /* message illisible : texte de secours */ }
  e.waitUntil(self.registration.showNotification(m.titre || 'Toupie Royale', {
    body: m.corps, lang: m.langue === 'en' ? 'en' : 'fr', tag: m.type || 'missions', // tag : une nouvelle remplace l'ancienne, jamais d'empilement
    icon: 'assets/app/icone-192.png', badge: 'assets/app/favicon-32.png', data: { url: self.registration.scope },
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil((async () => {
    const ouverts = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const jeu = ouverts.find(c => c.url.startsWith(self.registration.scope));
    if (jeu) return jeu.focus();
    return self.clients.openWindow(url);
  })());
});
