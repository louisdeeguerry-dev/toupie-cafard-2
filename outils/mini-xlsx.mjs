// 25/12 : petit écrivain .xlsx sans dépendance, pour outils/excel-stats.mjs (seulement ce que ce script utilise de la bibliothèque exceljs :
// valeurs, formules avec résultat, polices, fonds, formats, largeurs, volets figés, noms définis).
import fs from 'node:fs'; import zlib from 'node:zlib';
const X = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lettre = n => { let s = ''; for (; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
const numero = l => [...l].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0);
class Feuille {
  constructor(nom, opt = {}) { this.nom = nom; this.vue = opt.views?.[0]; this.lignes = []; this.cols = {}; }
  get rowCount() { return this.lignes.length; }
  addRow(v) { this.lignes.push(v.map(x => (x == null || x === '' ? null : { value: x }))); return this.getRow(this.lignes.length); }
  getRow(r) { const f = this; return { eachCell(cb) { (f.lignes[r - 1] || []).forEach((c, i) => c && cb(c, i + 1)); } }; }
  eachRow(cb) { this.lignes.forEach((_, i) => cb(this.getRow(i + 1), i + 1)); }
  getCell(a) { const [, l, r] = a.match(/^([A-Z]+)(\d+)$/), L = (this.lignes[r - 1] ||= []); return (L[numero(l) - 1] ||= { value: null }); }
  getColumn(k) { return (this.cols[k] ||= { letter: lettre(k) }); }
}
export class Workbook {
  constructor() {
    this.feuilles = []; this.noms = []; this.calcProperties = {};
    this.definedNames = { add: (ref, nom) => this.noms.push([nom, ref]) }; this.xlsx = { writeFile: async f => fs.writeFileSync(f, this.octets()) };
  }
  addWorksheet(nom, opt) { const f = new Feuille(nom, opt); this.feuilles.push(f); return f; }
  octets() {
    const index = l => { const m = new Map(); l.forEach((x, i) => m.set(x, i)); return x => { if (!m.has(x)) { m.set(x, l.length); l.push(x); } return m.get(x); }; };
    const polices = ['<font><sz val="10"/><name val="Arial"/></font>'], fonds = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'], formats = [], xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];
    const iP = index(polices), iF = index(fonds), iN = index(formats), iX = index(xfs);
    const style = c => {
      const p = c.font ? iP(`<font>${c.font.bold ? '<b/>' : ''}<sz val="${c.font.size || 10}"/>${c.font.color ? `<color rgb="${c.font.color.argb}"/>` : ''}<name val="${c.font.name || 'Arial'}"/></font>`) : 0;
      const f = c.fill ? iF(`<fill><patternFill patternType="solid"><fgColor rgb="${c.fill.fgColor.argb}"/></patternFill></fill>`) : 0, n = c.numFmt ? 164 + iN(c.numFmt) : 0, a = c.alignment;
      return iX(`<xf numFmtId="${n}" fontId="${p}" fillId="${f}" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1"${a ? ` applyAlignment="1"><alignment${a.vertical === 'middle' ? ' vertical="center"' : ''}${a.wrapText ? ' wrapText="1"' : ''}/></xf>` : '/>'}`);
    };
    const cellule = (c, ref) => {
      const s = ` s="${style(c)}"`, v = c.value;
      if (v == null) return `<c r="${ref}"${s}/>`;
      if (typeof v === 'object') return `<c r="${ref}"${s}><f>${X(v.formula)}</f>${Number.isFinite(v.result) ? `<v>${v.result}</v>` : ''}</c>`;
      return typeof v === 'number' ? `<c r="${ref}"${s}><v>${v}</v></c>` : `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`;
    };
    const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', RS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PR = 'http://schemas.openxmlformats.org/package/2006/relationships', T = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', CT = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
    const pages = this.feuilles.map(f => {
      const v = f.vue, x = v?.xSplit || 0, y = v?.ySplit || 0, coin = lettre(x + 1) + (y + 1), zone = x && y ? 'bottomRight' : y ? 'bottomLeft' : 'topRight';
      const larg = Object.entries(f.cols).filter(([, c]) => c.width).sort((a, b) => a[0] - b[0]).map(([k, c]) => `<col min="${k}" max="${k}" width="${c.width}" customWidth="1"/>`).join('');
      const lignes = f.lignes.map((l, i) => { let t = ''; for (let k = 0; k < l.length; k++) if (l[k]) t += cellule(l[k], lettre(k + 1) + (i + 1)); return `<row r="${i + 1}">${t}</row>`; }).join('');
      return `${T}<worksheet xmlns="${NS}"><sheetViews><sheetView workbookViewId="0">${v ? `<pane${x ? ` xSplit="${x}"` : ''}${y ? ` ySplit="${y}"` : ''} topLeftCell="${coin}" activePane="${zone}" state="frozen"/>` : ''}</sheetView></sheetViews>${larg ? `<cols>${larg}</cols>` : ''}<sheetData>${lignes}</sheetData></worksheet>`;
    });
    const N = pages.length, liste = (nom, l) => `<${nom} count="${l.length}">${l.join('')}</${nom}>`;
    const z = {
      '[Content_Types].xml': `${T}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CT}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${CT}styles+xml"/>${pages.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${CT}worksheet+xml"/>`).join('')}</Types>`,
      '_rels/.rels': `${T}<Relationships xmlns="${PR}"><Relationship Id="rId1" Type="${RS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      'xl/workbook.xml': `${T}<workbook xmlns="${NS}" xmlns:r="${RS}"><sheets>${this.feuilles.map((f, i) => `<sheet name="${X(f.nom)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${this.noms.length ? `<definedNames>${[...this.noms].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([n, r]) => `<definedName name="${n}">${X(r)}</definedName>`).join('')}</definedNames>` : ''}<calcPr${this.calcProperties.fullCalcOnLoad ? ' fullCalcOnLoad="1"' : ''}/></workbook>`,
      'xl/_rels/workbook.xml.rels': `${T}<Relationships xmlns="${PR}">${pages.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${RS}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${N + 1}" Type="${RS}/styles" Target="styles.xml"/></Relationships>`,
      'xl/styles.xml': `${T}<styleSheet xmlns="${NS}">${formats.length ? liste('numFmts', formats.map((f, i) => `<numFmt numFmtId="${164 + i}" formatCode="${X(f)}"/>`)) : ''}${liste('fonts', polices)}${liste('fills', fonds)}<borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>${liste('cellXfs', xfs)}</styleSheet>`,
    };
    pages.forEach((p, i) => (z[`xl/worksheets/sheet${i + 1}.xml`] = p));
    return zip(z);
  }
}
function zip(z) {
  const corps = [], table = []; let pos = 0;
  for (const [nom, texte] of Object.entries(z)) {
    const d = Buffer.from(texte), c = zlib.deflateRawSync(d), nb = Buffer.from(nom), h = Buffer.alloc(26);
    h.writeUInt16LE(20, 0); h.writeUInt16LE(0x800, 2); h.writeUInt16LE(8, 4); h.writeUInt16LE(0, 6); h.writeUInt16LE(0x21, 8); h.writeUInt32LE(zlib.crc32(d), 10); h.writeUInt32LE(c.length, 14); h.writeUInt32LE(d.length, 18); h.writeUInt16LE(nb.length, 22);
    corps.push(Buffer.from('PK\x03\x04', 'latin1'), h, nb, c);
    const fin = Buffer.alloc(14); fin.writeUInt32LE(pos, 10); table.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), h, fin, nb); pos += 30 + nb.length + c.length;
  }
  const t = Buffer.concat(table), e = Buffer.alloc(18), n = Object.keys(z).length; e.writeUInt16LE(n, 4); e.writeUInt16LE(n, 6); e.writeUInt32LE(t.length, 8); e.writeUInt32LE(pos, 12);
  return Buffer.concat([...corps, t, Buffer.from('PK\x05\x06', 'latin1'), e]);
}
