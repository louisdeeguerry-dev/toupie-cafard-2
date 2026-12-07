// Petits outils communs (7/12, Louis : « reprendre le code, le simplifier sans rien enlever ») : ces fonctions étaient
// recopiées dans plusieurs fichiers (ui, main, inspecteur, presentation, match, multi) ; une seule version maintenant.
export const $ = id => document.getElementById(id);
// Échappe un texte pour l'insérer dans du HTML (null / undefined → '')
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Mélange un tableau sur place (Fisher-Yates) et le renvoie
export const melanger = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
