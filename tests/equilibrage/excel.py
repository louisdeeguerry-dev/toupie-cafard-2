import json, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.formatting.rule import ColorScaleRule
from openpyxl.comments import Comment
from openpyxl.utils import get_column_letter as L

import os
S = os.environ.get('SORTIE', os.path.dirname(os.path.abspath(__file__)) + '/sorties') + '/'
M = json.load(open(S + 'matrice-final.json'))
ST = json.load(open(S + 'styles-stats.json'))
noms = list(M['M'].keys())
OUT = sys.argv[1]

F = 'Arial'
bleu = Font(name=F, color='0000FF')
noir = Font(name=F)
gras = Font(name=F, bold=True)
titre = Font(name=F, bold=True, size=14)
vert = Font(name=F, color='008000')
jaune = PatternFill('solid', fgColor='FFFF00')
gris = PatternFill('solid', fgColor='EEEEEE')
fin = Side(style='thin', color='BBBBBB')
cadre = Border(left=fin, right=fin, top=fin, bottom=fin)
centre = Alignment(horizontal='center', vertical='center', wrap_text=True)

wb = Workbook()

# ------------------------------------------------------------------ 1. Lisez-moi
ws = wb.active; ws.title = 'Lisez-moi'
lignes = [
    ('Toupie Cafard 2 — Équilibrage des combats (30/11)', titre),
    ('', noir),
    ('Ce classeur montre comment le jeu calcule un coup entre deux toupies, et ce que donnent 10 styles de toupie les uns contre les autres.', noir),
    ('Seules les stats de COMBAT comptent ici (pas l\'argent, pas le lancer parfait).', noir),
    ('', noir),
    ('Feuilles :', gras),
    ('• Réglages : les constantes du moteur (src/physics.js, objet CHOC). Cellules jaunes = vous pouvez les modifier.', noir),
    ('• Calculateur : une toupie qui frappe, une toupie touchée → dégâts d\'un coup et nombre de coups pour la faire tomber. Cellules bleues = à modifier.', noir),
    ('• Styles : les stats réelles des 10 styles (pièces les plus adaptées au niveau 5 + 24 niveaux achetés dans leurs stats).', noir),
    ('• Coups (calcul) : pour chaque paire de styles, nombre de coups pour faire tomber la cible (formules, recalculées si vous changez les Réglages).', noir),
    ('• Victoires (simu) / Coups reçus (simu) / Durée (simu) : résultats de 4 000 vrais duels joués avec la physique du jeu (40 par case).', noir),
    ('', noir),
    ('Code couleur : texte bleu = valeur saisie ; texte noir = formule ; texte vert = valeur reprise d\'une autre feuille ; fond jaune = réglage clé.', noir),
    ('Les feuilles « (simu) » sont des valeurs mesurées (elles ne se recalculent pas) : relancer tests de matrice pour les mettre à jour.', noir),
]
for i, (t, f) in enumerate(lignes, 1):
    c = ws.cell(row=i, column=1, value=t); c.font = f
ws.column_dimensions['A'].width = 140

# ------------------------------------------------------------------ 2. Réglages
wr = wb.create_sheet('Réglages')
wr['A1'] = 'Réglages du moteur de combat (src/physics.js → CHOC)'; wr['A1'].font = titre
regl = [
    ('Contact de base (part de la rotation)', 0.01, 'CHOC.base : frottement minimal, même sans vitesse'),
    ('Taux d\'impact', 0.26, 'CHOC.parImpact : part de la rotation retirée par unité de force d\'impact (1 = 20 g à 1 m/s)'),
    ('Exposant vitesse au-delà de 1 m/s', 0.5, 'CHOC.vitesseExpo : la vitesse compte en racine au-delà de 1 m/s (sans limite)'),
    ('Exposant des Lames', 1, 'CHOC.lamesMult : les Lames multiplient les dégâts'),
    ('Exposant de l\'Inertie (cible)', 0.8, 'CHOC.inertieDuel'),
    ('Protection par l\'Endurance', 0.25, 'CHOC.enduranceChoc (percée par les Lames)'),
    ('Perçage des Lames', 5, 'CHOC.percage'),
    ('Seuil d\'adoucissement des gros coups', 0.1, 'CHOC.coupDoux : au-delà, le surplus compte en logarithme'),
    ('Vitesse d\'impact = vitesse de lancer ×', 0.5, 'HYPOTHÈSE du classeur : la toupie a ralenti avant le contact (non tirée du code)'),
    ('Part de la rotation de départ à l\'impact', 0.8, 'HYPOTHÈSE du classeur : la cible a déjà un peu tourné (non tirée du code)'),
]
wr['A3'] = 'Réglage'; wr['B3'] = 'Valeur'; wr['C3'] = 'Rôle (source)'
for c in ('A3', 'B3', 'C3'): wr[c].font = gras; wr[c].fill = gris
for i, (n, v, d) in enumerate(regl, 4):
    wr.cell(row=i, column=1, value=n).font = noir
    c = wr.cell(row=i, column=2, value=v); c.font = bleu; c.fill = jaune
    wr.cell(row=i, column=3, value=d).font = noir
wr.column_dimensions['A'].width = 42; wr.column_dimensions['B'].width = 10; wr.column_dimensions['C'].width = 95
R = {k: f"Réglages!$B${i}" for i, k in enumerate(['base', 'imp', 'vexp', 'lexp', 'iexp', 'endu', 'perc', 'doux', 'vit', 'rot'], 4)}
R = {k: "'" + v.split('!')[0] + "'!" + v.split('!')[1] for k, v in R.items()}

# ------------------------------------------------------------------ 3. Calculateur
wc = wb.create_sheet('Calculateur')
wc['A1'] = 'Calculateur : un coup entre deux toupies'; wc['A1'].font = titre
wc['A2'] = 'Modifiez les cellules bleues (exemple : Attaque lourde contre Défense). Les résultats se recalculent.'; wc['A2'].font = noir
entrees = [
    ('ATTAQUANT : poids (g)', 94.1), ('ATTAQUANT : vitesse au moment du choc (m/s)', 1.43), ('ATTAQUANT : Lames (×)', 7.776),
    ('ATTAQUANT : chance de critique (0 à 1)', 0.684), ('ATTAQUANT : multiplicateur du critique', 2),
    ('CIBLE : Inertie (multiplicateur, 1 = neutre)', 0.24), ('CIBLE : usure (/s, 0,12 = normale)', 0.1024), ('CIBLE : seuil de chute (part de la rotation)', 0.089),
]
for i, (n, v) in enumerate(entrees, 4):
    wc.cell(row=i, column=1, value=n).font = noir
    c = wc.cell(row=i, column=2, value=v); c.font = bleu
wc['A13'] = 'Résultats'; wc['A13'].font = gras
calc = [
    ('Vitesse comptée (racine au-delà de 1 m/s)', f"=IF(B5<=1,B5,B5^{R['vexp']})", '0.00'),
    ('Force d\'impact = vitesse comptée × poids ÷ 20 g', '=B14*B4/20', '0.00'),
    ('Coup brut (part de la rotation)', f"=({R['base']}+{R['imp']}*B15)*B6^{R['lexp']}", '0.0%'),
    ('Coup adouci (au-delà de 10 %, le surplus compte en logarithme)', f"=IF(B16>{R['doux']},{R['doux']}*(1+LN(B16/{R['doux']})),B16)", '0.0%'),
    ('Coup moyen avec les critiques', '=B17*(1+B7*(B8-1))', '0.0%'),
    ('Protection par l\'Endurance de la cible (×)', f"=MIN(1,B10/0.12)^({R['endu']}/(1+{R['perc']}*MAX(0,B6-1)))", '0.00'),
    ('Défense de la cible = Inertie^0,8 × Endurance (×)', f"=B9^{R['iexp']}*B19", '0.00'),
    ('COUP REÇU par la cible', '=B18*B20', '0.0%'),
    ('Rotation à perdre pour tomber', '=1-B11', '0.0%'),
    ('NOMBRE DE COUPS pour faire tomber la cible', '=IF(B21<=0,"—",ROUNDUP(B22/B21,0))', '0'),
]
for i, (n, f, fmt) in enumerate(calc, 14):
    wc.cell(row=i, column=1, value=n).font = gras if i in (21, 23) else noir
    c = wc.cell(row=i, column=2, value=f); c.font = gras if i in (21, 23) else noir; c.number_format = fmt
wc['B23'].fill = jaune
wc['A25'] = 'Formule du jeu : coup = (base + taux × vitesse × poids ÷ 20 g) × Lames → adouci au-delà de 10 % → × critique → × défense de la cible (Inertie^0,8 × Endurance).'
wc['A25'].font = noir
wc.column_dimensions['A'].width = 55; wc.column_dimensions['B'].width = 14

# ------------------------------------------------------------------ 4. Styles
wsx = wb.create_sheet('Styles')
wsx['A1'] = 'Les 10 styles (stats réelles calculées par le jeu, src/stats.js)'; wsx['A1'].font = titre
cols = [('seuil', 'Seuil de chute', '0%'), ('usure', 'Usure (/s)', '0.000'), ('lames', 'Lames (×)', '0.00'), ('masse', 'Poids (g)', '0.0'),
        ('vitesse', 'Vitesse au lancer (m/s)', '0.00'), ('inertie', 'Inertie (×)', '0.00'), ('crit', 'Critique (chance)', '0%'),
        ('critMult', 'Critique (×)', '0.0'), ('rotation', 'Rotation de départ (tours/s)', '0'), ('arc', 'Tesla (force)', '0.00'),
        ('toile', 'Toile (force)', '0.00'), ('laser', 'Laser (force)', '0.00'), ('feu', 'Feu (force)', '0.00')]
wsx['A3'] = 'Style'; wsx['A3'].font = gras; wsx['A3'].fill = gris
for j, (k, n, fmt) in enumerate(cols, 2):
    c = wsx.cell(row=3, column=j, value=n); c.font = gras; c.fill = gris; c.alignment = centre
for i, nom in enumerate(noms, 4):
    wsx.cell(row=i, column=1, value=nom).font = gras
    for j, (k, n, fmt) in enumerate(cols, 2):
        c = wsx.cell(row=i, column=j, value=ST[nom][k]); c.font = bleu; c.number_format = fmt
wsx.cell(row=15, column=1, value='Source : stats calculées par src/stats.js pour chaque style (meilleures pièces au niveau 5 + 24 niveaux achetés), le 30/11.').font = noir
wsx.column_dimensions['A'].width = 18
for j in range(2, 15): wsx.column_dimensions[L(j)].width = 13
wsx.row_dimensions[3].height = 32
ci = {k: L(j) for j, (k, n, f) in enumerate(cols, 2)}

# ------------------------------------------------------------------ 5. Coups (calcul) : formules
wk = wb.create_sheet('Coups (calcul)')
wk['A1'] = 'Nombre de coups pour faire tomber la COLONNE quand la LIGNE frappe (calculé, se met à jour avec les Réglages)'; wk['A1'].font = titre
wk['A2'] = 'Hypothèses : vitesse au choc = vitesse au lancer × réglage ; critiques en moyenne. Plus le nombre est bas, plus la ligne fait mal à la colonne.'; wk['A2'].font = noir
wk['A4'] = 'Frappe ↓ / Touchée →'; wk['A4'].font = gras; wk['A4'].fill = gris
for j, nom in enumerate(noms, 2):
    c = wk.cell(row=4, column=j, value=nom); c.font = gras; c.fill = gris; c.alignment = centre
for i, a in enumerate(noms, 5):
    wk.cell(row=i, column=1, value=a).font = gras
    ra = i - 1  # ligne du style attaquant dans Styles
    for j, b in enumerate(noms, 2):
        rb = j + 2  # ligne du style cible dans Styles
        sa = lambda k: f"Styles!${ci[k]}${ra}"
        sb = lambda k: f"Styles!${ci[k]}${rb}"
        v = f"({sa('vitesse')}*{R['vit']})"
        vc = f"IF({v}<=1,{v},{v}^{R['vexp']})"
        brut = f"({R['base']}+{R['imp']}*{vc}*{sa('masse')}/20)*{sa('lames')}^{R['lexp']}"
        prot = f"MIN(1,{sb('usure')}/0.12)^({R['endu']}/(1+{R['perc']}*MAX(0,{sa('lames')}-1)))"
        reel = f"IF({brut}>{R['doux']},{R['doux']}*(1+LN(({brut})/{R['doux']})),{brut})"
        moyen = f"({reel})*(1+{sa('crit')}*({sa('critMult')}-1))*{sb('inertie')}^{R['iexp']}*{prot}"
        c = wk.cell(row=i, column=j, value=f"=ROUNDUP((1-{sb('seuil')})/({moyen}),0)")
        c.number_format = '0'; c.alignment = centre; c.border = cadre
wk.conditional_formatting.add(f"B5:{L(len(noms)+1)}{len(noms)+4}", ColorScaleRule(start_type='num', start_value=1, start_color='F8696B', mid_type='num', mid_value=6, mid_color='FFEB84', end_type='num', end_value=20, end_color='63BE7B'))
wk.column_dimensions['A'].width = 18
for j in range(2, len(noms) + 2): wk.column_dimensions[L(j)].width = 11
wk.row_dimensions[4].height = 32
wk.cell(row=len(noms) + 6, column=1, value='Rouge = 1 ou 2 coups suffisent (brutal) ; vert = il faut beaucoup de coups (la cible encaisse). Ce calcul ne tient pas compte des effets à distance (Tesla, Laser, Feu, Toile) ni de l\'usure : voir les feuilles (simu).').font = noir

# ------------------------------------------------------------------ 6-8. Résultats de simulation
def matrice(nom_feuille, titre_txt, cle, fmt, couleurs, note):
    w = wb.create_sheet(nom_feuille)
    w['A1'] = titre_txt; w['A1'].font = titre
    w['A2'] = note; w['A2'].font = noir
    w['A4'] = 'Ligne ↓ / Colonne →'; w['A4'].font = gras; w['A4'].fill = gris
    for j, nom in enumerate(noms, 2):
        c = w.cell(row=4, column=j, value=nom); c.font = gras; c.fill = gris; c.alignment = centre
    n = len(noms)
    c = w.cell(row=4, column=n + 2, value='Moyenne'); c.font = gras; c.fill = gris; c.alignment = centre
    for i, a in enumerate(noms, 5):
        w.cell(row=i, column=1, value=a).font = gras
        for j, b in enumerate(noms, 2):
            c = w.cell(row=i, column=j, value=M['M'][a][b][cle]); c.font = bleu; c.number_format = fmt; c.alignment = centre; c.border = cadre
        c = w.cell(row=i, column=n + 2, value=f"=AVERAGE(B{i}:{L(n+1)}{i})"); c.font = gras; c.number_format = fmt; c.alignment = centre
    w.conditional_formatting.add(f"B5:{L(n+1)}{n+4}", ColorScaleRule(**couleurs))
    w.column_dimensions['A'].width = 18
    for j in range(2, n + 3): w.column_dimensions[L(j)].width = 11
    w.row_dimensions[4].height = 32
    w.cell(row=n + 6, column=1, value=f"Source : {M['N']} duels par case joués avec la physique du jeu (tests de matrice, 30/11). Chaque style lance comme il joue : tank, endurance, Tesla et toile doucement au centre ; les autres à pleine puissance.").font = noir
    return w

matrice('Victoires (simu)', 'Part des duels GAGNÉS par la ligne contre la colonne', 'v', '0%',
        dict(start_type='num', start_value=0, start_color='F8696B', mid_type='num', mid_value=0.5, mid_color='FFFFFF', end_type='num', end_value=1, end_color='63BE7B'),
        'Lecture : 70 % = la ligne gagne 7 duels sur 10 contre la colonne. Moyenne idéale de chaque style : autour de 50 %.')
matrice('Coups reçus (simu)', 'Nombre moyen de coups REÇUS par la ligne (contacts qui lui ont fait perdre de la rotation)', 'coupsRecus', '0.0',
        dict(start_type='num', start_value=0, start_color='FFFFFF', end_type='num', end_value=4, end_color='5B9BD5'),
        'Lecture : combien de fois la ligne a été touchée en moyenne pendant un duel contre la colonne.')
matrice('Durée (simu)', 'Durée moyenne des duels (secondes)', 'duree', '0.0',
        dict(start_type='num', start_value=3, start_color='F8696B', mid_type='num', mid_value=12, mid_color='FFFFFF', end_type='num', end_value=25, end_color='5B9BD5'),
        'Objectif : 10 à 15 s. Au-delà de 25 s, le chrono tranche.')

for w in wb.worksheets:
    w.sheet_view.zoomScale = 100
wb.save(OUT)
print('écrit', OUT)
