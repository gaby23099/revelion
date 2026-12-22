/* Scrie un .xlsx adevărat, fără biblioteci: foi = [{nume, col:[{t,l,f}], rand:[[...]]}] */
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.Xlsx = m; })(this, function () {
  const X = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const L = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
  const enc = new TextEncoder(), T = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = 0xFFFFFFFF; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(F) {
    const P = [], C = []; let of = 0; const u = (n, v) => { const a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = (v / 2 ** (8 * i)) & 255; return a; };
    const cat = a => { const r = new Uint8Array(a.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of a) { r.set(x, o); o += x.length; } return r; };
    for (const [n, t] of F) { const nm = enc.encode(n), d = enc.encode(t), h = [u(2, 20), u(2, 0x800), u(2, 0), u(2, 0), u(2, 0x5D96), u(4, crc(d)), u(4, d.length), u(4, d.length), u(2, nm.length), u(2, 0)]; const l = cat([u(4, 0x04034b50), ...h, nm, d]); P.push(l); C.push(cat([u(4, 0x02014b50), u(2, 20), ...h, u(2, 0), u(2, 0), u(2, 0), u(4, 0), u(4, of), nm])); of += l.length; }
    const c = cat(C); return cat([...P, c, u(4, 0x06054b50), u(2, 0), u(2, 0), u(2, F.length), u(2, F.length), u(4, c.length), u(4, of), u(2, 0)]);
  }
  /* f: 'lei' | 'link' | 'nr' */
  function scrie(foi) {
    const F = [], H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', M = NS + 'spreadsheetml/2006/main', R = NS + 'officeDocument/2006/relationships';
    F.push(['[Content_Types].xml', H + `<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${foi.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`]);
    F.push(['_rels/.rels', H + `<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`]);
    F.push(['xl/workbook.xml', H + `<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${foi.map((f, i) => `<sheet name="${X(f.nume)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`]);
    F.push(['xl/_rels/workbook.xml.rels', H + `<Relationships xmlns="${NS}package/2006/relationships">${foi.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${foi.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`]);
    F.push(['xl/styles.xml', H + `<styleSheet xmlns="${M}"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00&quot; lei&quot;"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font><font><u/><color rgb="FF8C1238"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF8C1238"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" numFmtId="164" applyNumberFormat="1"/><xf xfId="0" fontId="2" applyFont="1"/></cellXfs></styleSheet>`]);
    foi.forEach((f, k) => {
      const leg = [], cel = (v, r, c, s) => { if (v === '' || v == null) return ''; const a = L(c) + r; if (f.col[c].f === 'link' && r > 1 && /^https:/.test(v)) { leg.push([a, v]); s = 3; } return typeof v === 'number' && isFinite(v) ? `<c r="${a}" s="${s}"><v>${v}</v></c>` : `<c r="${a}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`; };
      const cap = `<row r="1">${f.col.map((c, i) => cel(c.t, 1, i, 1)).join('')}</row>`, corp = f.rand.map((r, i) => `<row r="${i + 2}">${r.map((v, c) => cel(v, i + 2, c, f.col[c].f === 'lei' ? 2 : 0)).join('')}</row>`).join('');
      F.push([`xl/worksheets/sheet${k + 1}.xml`, H + `<worksheet xmlns="${M}" xmlns:r="${R}"><sheetViews><sheetView workbookViewId="0"${k ? '' : ' tabSelected="1"'}><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${f.col.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.l || 14}" customWidth="1"/>`).join('')}</cols><sheetData>${cap}${corp}</sheetData><autoFilter ref="A1:${L(f.col.length - 1)}${f.rand.length + 1}"/>${leg.length ? `<hyperlinks>${leg.map((x, i) => `<hyperlink ref="${x[0]}" r:id="rId${i + 1}"/>`).join('')}</hyperlinks>` : ''}</worksheet>`]);
      if (leg.length) F.push([`xl/worksheets/_rels/sheet${k + 1}.xml.rels`, H + `<Relationships xmlns="${NS}package/2006/relationships">${leg.map((x, i) => `<Relationship Id="rId${i + 1}" Type="${R}/hyperlink" Target="${X(x[1])}" TargetMode="External"/>`).join('')}</Relationships>`]);
    });
    return zip(F);
  }
  return { scrie };
});
