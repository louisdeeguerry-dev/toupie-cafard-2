// Faux serveur des amis (28/12) : essais en local seulement, avec le service factice de comptes.js. Mêmes noms, paramètres et réponses
// que docs/supabase/amis.sql. Base dans localStorage 'tc2-factice-amis', partagée par les onglets ; comptes dans 'tc2-factice-base'.
// 'tc2-factice-sans-amis' = '1' : base sans amis.sql (fonctions absentes). 'tc2-factice-amis-appels' : journal des appels.
const CLE = 'tc2-factice-amis';
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const refus = (code, texte = code) => Object.assign(new Error(texte), { code });
const MAX = { amis: 100, envoyees: 20, recues: 50, bloques: 200, demandes: 30, invitations: 100 };
const jour = () => new Date().toLocaleDateString('fr-CA', { timeZone: 'Europe/Paris' });

export function appelerAmis(nom, args, moi) {
  const appels = lire(CLE + '-appels', []); appels.push({ nom, t: Date.now(), qui: moi?.uid || null }); localStorage.setItem(CLE + '-appels', JSON.stringify(appels.slice(-200)));
  if (localStorage.getItem('tc2-factice-sans-amis') === '1') throw refus('PGRST202', 'Could not find the function public.' + nom);
  if (!moi) throw refus('42501', 'permission denied for function ' + nom);
  const comptes = Object.values(lire('tc2-factice-base', {}).comptes || {}), t = Date.now(), m = moi.uid;
  const b = lire(CLE, { liens: [], blocages: [], invitations: [], quota: {} });
  const existe = u => comptes.some(c => c.uid === u); // compte supprimé : tout effacé, comme on delete cascade
  b.liens = b.liens.filter(l => existe(l.de) && existe(l.vers)); b.blocages = b.blocages.filter(x => existe(x.joueur) && existe(x.bloque));
  b.invitations = b.invitations.filter(i => existe(i.de) && existe(i.vers) && t - i.t < 600000);
  const pseudo = u => comptes.find(c => c.uid === u).pseudo, lui = comptes.find(c => c.pseudo.toLowerCase() === String(args.p_pseudo ?? '').trim().toLowerCase())?.uid;
  const fin = r => { localStorage.setItem(CLE, JSON.stringify(b)); return r; };
  const compter = quoi => { if (b.quota[m]?.jour !== jour()) b.quota[m] = { jour: jour(), demandes: 0, invitations: 0 }; return b.quota[m][quoi] < MAX[quoi] && !!++b.quota[m][quoi]; };
  const amis = u => b.liens.filter(l => l.accepte && (l.de === u || l.vers === u)).length;
  const lien = b.liens.find(l => (l.de === m && l.vers === lui) || (l.de === lui && l.vers === m));
  const oter = f => { b.liens = b.liens.filter(l => !f(l)); }, sansInvitations = () => { b.invitations = b.invitations.filter(i => !((i.de === m && i.vers === lui) || (i.de === lui && i.vers === m))); };
  const bloque = (a, c) => b.blocages.some(x => x.joueur === a && x.bloque === c);
  const invitations = b.invitations.filter(i => i.vers === m).sort((x, y) => y.t - x.t).map(i => ({ pseudo: pseudo(i.de), code: i.code, reste: Math.ceil((i.t + 600000 - t) / 1000) }));
  const recues = b.liens.filter(l => l.vers === m && !l.accepte && !l.masque), tri = (x, y) => x.localeCompare(y);
  switch (nom) {
    case 'ami_etat': return { amis: b.liens.filter(l => l.accepte && (l.de === m || l.vers === m)).map(l => pseudo(l.de === m ? l.vers : l.de)).sort(tri), recues: recues.map(l => pseudo(l.de)),
      envoyees: b.liens.filter(l => l.de === m && !l.accepte).map(l => pseudo(l.vers)), bloques: b.blocages.filter(x => x.joueur === m).map(x => pseudo(x.bloque)).sort(tri), invitations };
    case 'ami_nouvelles': return { demandes: recues.length, invitations };
    case 'ami_demander':
      if (lui === m) return 'soi';
      if (!lui) return fin(compter('demandes') ? 'inconnu' : 'limite_jour');
      if (bloque(m, lui)) return 'bloque_par_toi';
      if (lien?.accepte) return 'deja_ami';
      if (lien?.de === m) return 'deja_envoyee';
      if (amis(m) >= MAX.amis) return 'trop_amis';
      if (lien) { if (amis(lui) >= MAX.amis) return 'ami_complet'; lien.accepte = true; return fin('ami'); }
      if (b.liens.filter(l => l.de === m && !l.accepte).length >= MAX.envoyees) return 'trop_envoyees';
      if (!compter('demandes')) return fin('limite_jour');
      if (b.liens.filter(l => l.vers === lui && !l.accepte && !l.masque).length >= MAX.recues) return fin('boite_pleine');
      b.liens.push({ de: m, vers: lui, accepte: false, masque: bloque(lui, m), t }); return fin('envoyee');
    case 'ami_repondre':
      if (!lien || lien.de !== lui || lien.accepte || lien.masque) return 'aucune';
      if (!args.p_accepter) { oter(l => l === lien); return fin('refusee'); }
      if (amis(m) >= MAX.amis) return 'trop_amis'; if (amis(lui) >= MAX.amis) return 'ami_complet';
      lien.accepte = true; return fin('ami');
    case 'ami_retirer': oter(l => l === lien && (l.de === m || l.accepte)); sansInvitations(); return fin('ok');
    case 'ami_bloquer':
      if (!lui) return 'inconnu'; if (lui === m) return 'soi';
      if (args.p_bloquer === false) { b.blocages = b.blocages.filter(x => !(x.joueur === m && x.bloque === lui)); oter(l => l === lien && l.masque); return fin('ok'); }
      if (!bloque(m, lui)) { if (b.blocages.filter(x => x.joueur === m).length >= MAX.bloques) return 'trop_bloques'; b.blocages.push({ joueur: m, bloque: lui }); }
      oter(l => l === lien && (l.de === m || l.accepte)); for (const l of b.liens) if (l === lien) l.masque = true;
      sansInvitations(); return fin('ok');
    case 'ami_inviter': {
      const code = String(args.p_code ?? '').trim().toUpperCase();
      if (!/^[A-Z0-9]{5}$/.test(code)) return 'code_invalide'; if (!lien?.accepte) return 'pas_ami'; if (!compter('invitations')) return fin('limite_jour');
      b.invitations = b.invitations.filter(i => !(i.de === m && i.vers === lui)); b.invitations.push({ de: m, vers: lui, code, t }); return fin('ok');
    }
    case 'ami_invitation_finie': b.invitations = b.invitations.filter(i => args.p_pseudo == null ? i.de !== m : !(i.vers === m && i.de === lui)); return fin('ok');
  }
  throw refus('PGRST202', 'Could not find the function public.' + nom);
}
