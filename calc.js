/* Toate calculele aplicației. Fără DOM, ca să poată fi testate cu node. */
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.Calc = m; })(this, function () {
  const NIVEL = { cumpatat: 0.8, normal: 1, mare: 1.25 };
  const SGR = 0.5;
  const num = v => { if (typeof v === 'number') return isFinite(v) ? v : 0; const n = parseFloat(String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
  const has = v => v !== '' && v != null;
  const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const on = v => v === 1 || v === true || v === '1' || v === 'da';

  function grup(s) {
    const adulti = Math.max(0, Math.round(num(s.adulti))), copii = Math.max(0, Math.round(num(s.copii)));
    const nebautori = Math.min(adulti, Math.max(0, Math.round(num(s.nebautori)))), toti = adulti + copii;
    const veg = Math.min(toti, Math.max(0, Math.round(num(s.vegetarieni))));
    return { toti, adulti, copii, nebautori, bautori: adulti - nebautori, veg, carnivori: toti - veg };
  }
  const BAZA = { all: ['toti', 'persoane'], adult: ['adulti', 'adulți'], drink: ['bautori', 'băutori'], nodrink: ['nebautori', 'care nu beau alcool'], child: ['copii', 'copii'], meat: ['carnivori', 'care mănâncă carne'], veg: ['veg', 'vegetarieni'] };
  function reguli(txt) {
    return String(txt || '').split('+').map(x => { const m = x.trim().match(/^([a-z]+)\s*([\d.,]+)$/); return m && { b: m[1], q: num(m[2]) }; }).filter(x => x && (x.b === 'fix' || BAZA[x.b]));
  }
  const fmtN = n => String(r2(n)).replace('.', ',');
  const UM = { kg: 'kg', l: 'l', buc: 'buc' };

  /* cât trebuie dintr-un produs, plus explicația */
  function necesar(p, s) {
    if (has(p.CantitateManuala)) return { q: num(p.CantitateManuala), manual: true, text: `Cantitate pusă de voi: ${fmtN(num(p.CantitateManuala))} ${UM[p.Unitate] || p.Unitate}` };
    const g = grup(s), f = on(p.Scalabil) ? (NIVEL[s.nivel] || 1) : 1, t = []; let q = 0;
    for (const r of reguli(p.Regula)) {
      if (r.b === 'fix') { q += r.q; t.push(`${fmtN(r.q)} ${p.Unitate} pe toată petrecerea`); continue; }
      const [k, nume] = BAZA[r.b]; if (!g[k]) continue;
      q += g[k] * r.q; t.push(`${g[k]} ${nume} × ${fmtN(r.q * 1)} ${p.Unitate}`);
    }
    q *= f; if (p.Unitate === 'buc') q = Math.ceil(q - 1e-9); q = Math.round(q * 1000) / 1000;
    if (num(p._cerut) > q) { q = num(p._cerut); return { q, text: `Cerut de ${p._cine.join(', ')} = ${fmtN(q)} ${p.Unitate}` }; }
    return { q, text: t.join(' + ') + (f !== 1 ? ` × ${fmtN(f)} (${s.nivel === 'mare' ? 'petrecere mare' : 'cumpătat'})` : '') + ` = ${fmtN(q)} ${p.Unitate}` };
  }
  const pachete = (q, marime) => q <= 0 ? 0 : Math.max(1, Math.ceil(q / marime - 1e-6));

  const zi = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  /* oferta se poate folosi la data la care trebuie cumpărat produsul? */
  function valabila(o, p, azi) {
    if (o.PanaLa && o.PanaLa < azi) return false;
    const c = num(p.Cumpara) || 26, tinta = `2026-12-${c}`;
    if (o.PanaLa && c >= 29 && tinta >= azi && o.PanaLa < tinta) return false; // proaspete: prea devreme
    return true;
  }
  const cardOk = (o, s) => (o.Magazin === 'Penny' && on(s.cardPenny)) || (o.Magazin === 'Kaufland' && on(s.cardKaufland)) || (o.Magazin === 'Lidl' && on(s.cardLidl));
  function pretul(o, s) {
    const n = num(o.Pret), c = num(o.PretCard);
    if (c > 0 && cardOk(o, s) && (!n || c < n)) return { pret: c, card: true };
    return n > 0 ? { pret: n, card: false } : null;
  }
  function evalueaza(p, o, s, q, azi) {
    const pr = pretul(o, s), marime = num(o.Marime); if (!marime) return null;
    const ok = !!pr && valabila(o, p, azi), pret = pr ? pr.pret : num(o.PretCard), n = pachete(q, marime);
    return { o, pret, card: pr ? pr.card : true, cereCard: !pr, ok, n, total: r2(n * pret), unitar: pret / marime, sgr: r2(n * num(o.SGR) * SGR), are: r2(n * marime) };
  }
  /* cea mai bună = cel mai mic cost pentru cantitatea de care avem nevoie; la egalitate, prețul pe unitate */
  const maiBun = (a, b) => (a.total - b.total) || (a.unitar - b.unitar);

  const magazineActive = s => String(s.magazine || '').split(',').map(x => x.trim()).filter(Boolean);
  function indexOferte(oferte) { const m = {}; for (const o of oferte) (m[o.ProdusID] = m[o.ProdusID] || []).push(o); return m; }

  function produs(p, idx, s, azi, doar) {
    const nec = necesar(p, s), L = (idx[p.ID] || []).slice();
    if (num(p.PretManual) > 0) L.push({ ID: 'm-' + p.ID, ProdusID: p.ID, Magazin: p.MagazinManual || 'Altundeva', Denumire: p.Produs, Marime: num(p.MarimeManuala) || 1, Pret: num(p.PretManual), Confirmat: 'manual', SGR: 0 });
    const ev = L.map(o => evalueaza(p, o, s, nec.q, azi)).filter(Boolean).sort((a, b) => (b.ok - a.ok) || (a.unitar - b.unitar));
    const act = doar || magazineActive(s), bune = ev.filter(e => e.ok);
    const fizice = bune.filter(e => act.includes(e.o.Magazin) || e.o.Confirmat === 'manual' || p.Categorie === 'farmacie');
    let ales = p.OfertaAleasa && !doar ? bune.find(e => e.o.ID === p.OfertaAleasa) : null, fix = !!ales, inAfara = false;
    const alege = l => { l = l.slice().sort(maiBun); return l[s.calitate === 'mediu' ? Math.floor(l.length / 2) : 0]; }; let vechi = false;
    if (!ales) { ales = alege(fizice); if (!ales && bune.length) { ales = alege(bune); inAfara = true; } }
    if (!ales && ev.length) { ales = ev.slice().sort(maiBun)[0]; vechi = true; inAfara = !act.includes(ales.o.Magazin); } // nicio ofertă valabilă: preț de reper
    return { p, nec, oferte: ev, ales: nec.q > 0 ? ales || null : null, fix, inAfara, vechi, cost: nec.q > 0 && ales ? ales.total : 0, sgr: nec.q > 0 && ales ? ales.sgr : 0 };
  }

  const stare = p => ['luat', 'acasa'].includes(p.Stare) ? p.Stare : 'de luat';
  function lista(produse, oferte, s, azi) {
    const idx = indexOferte(oferte);
    return produse.filter(p => !on(p.Sters)).map(p => { const x = produs(p, idx, s, azi); x.stare = stare(p); x.platit = has(p.PretPlatit) ? num(p.PretPlatit) : null; x.bani = x.stare === 'acasa' ? 0 : x.stare === 'luat' && x.platit != null ? x.platit : x.cost; return x; });
  }
  function totaluri(L, chelt, s) {
    const t = { total: 0, cheltuit: 0, ramas: 0, sgr: 0, sgrLuat: 0, n: 0, luate: 0, acasa: 0, faraPret: 0, estimat: 0, alte: 0, cat: {} };
    for (const x of L) {
      if (x.nec.q <= 0 && x.stare === 'de luat') continue;
      t.n++; if (x.stare === 'acasa') { t.acasa++; continue; }
      t.total += x.bani; t.sgr += x.sgr; t.cat[x.p.Categorie] = (t.cat[x.p.Categorie] || 0) + x.bani;
      if (x.stare === 'luat') { t.luate++; t.cheltuit += x.bani; t.sgrLuat += x.sgr; } else { t.ramas += x.bani; if (!x.ales) t.faraPret++; else if (x.vechi || x.ales.o.Confirmat === 'estimat') t.estimat++; }
    }
    for (const c of chelt) if (!on(c.Sters)) t.alte += num(c.Suma);
    for (const k of ['total', 'cheltuit', 'ramas', 'sgr', 'sgrLuat', 'alte']) t[k] = r2(t[k]);
    t.facut = t.n ? (t.luate + t.acasa) / t.n : 0; t.buget = num(s.buget); t.depasire = t.buget > 0 ? r2(Math.max(0, t.total + t.sgr + t.alte - t.buget)) : 0;
    return t;
  }

  /* cât vine de om */
  function peOm(L, chelt, s) {
    const g = grup(s), kf = has(s.copiiPlatesc) ? num(s.copiiPlatesc) : 0.5, t = totaluri(L, chelt, s);
    let alcool = 0; for (const x of L) if (x.p.Categorie === 'alcool' && x.stare !== 'acasa') alcool += x.bani + x.sgr;
    const tot = r2(t.total + t.sgr + t.alte), separat = s.impartire === 'consum' && g.bautori > 0, comun = separat ? tot - alcool : tot;
    const w = g.adulti + kf * g.copii, baza = w ? comun / w : 0, bautor = baza + (separat ? alcool / g.bautori : 0);
    const rez = 1 + num(s.rezerva) / 100, sus = n => Math.ceil(n * rez / 10 - 1e-9) * 10;
    return { t, g, tot, alcool: r2(alcool), separat, bautor: r2(bautor), nebautor: r2(baza), copil: r2(baza * kf), mediu: g.toti ? r2(tot / g.toti) : 0, strange: { bautor: sus(bautor), nebautor: sus(baza), copil: sus(baza * kf) }, kf };
  }
  function cuPersoane(produse, oferte, chelt, s, azi, n, nivel) {
    const g = grup(s), k = g.toti ? n / g.toti : 1, copii = Math.round(g.copii * k), adulti = n - copii;
    const s2 = Object.assign({}, s, { adulti, copii, nebautori: Math.round(g.nebautori * k), vegetarieni: Math.round(g.veg * k), nivel: nivel || s.nivel });
    const curat = produse.map(p => Object.assign({}, p, { Stare: p.Stare === 'acasa' ? 'acasa' : '', PretPlatit: '' }));
    const r = peOm(lista(curat, oferte, s2, azi), chelt, s2); return { n, tot: r.tot, om: r.mediu };
  }

  /* planul de cumpărături */
  function plan(produse, oferte, s, azi) {
    const idx = indexOferte(oferte), P = produse.filter(p => !on(p.Sters) && stare(p) === 'de luat' && p.Categorie !== 'farmacie' && necesar(p, s).q > 0);
    const mag = String(s.magazinePosibile || 'Carrefour,Auchan,Kaufland,Lidl,Penny').split(',').map(x => x.trim()).filter(Boolean), drum = num(s.costDrum);
    const calc = set => {
      let cost = 0, sgr = 0; const lipsa = [], pe = {};
      for (const p of P) {
        const x = produs(p, idx, Object.assign({}, s), azi, set); if (!x.ales) { lipsa.push(p.Produs); continue; }
        if (x.inAfara) { lipsa.push(p.Produs); }
        cost += x.cost; sgr += x.sgr; if (!x.inAfara) pe[x.ales.o.Magazin] = (pe[x.ales.o.Magazin] || 0) + 1;
      }
      const opriri = set.filter(m => pe[m]).length; return { magazine: set.filter(m => pe[m]), cost: r2(cost), sgr: r2(sgr), lipsa, pe, opriri, scor: r2(cost + drum * opriri + 12 * lipsa.length) };
    };
    const toate = calc(mag), unul = mag.map(m => calc([m])).filter(x => x.opriri).sort((a, b) => a.scor - b.scor), doua = [];
    for (let i = 0; i < mag.length; i++) for (let j = i + 1; j < mag.length; j++) doua.push(calc([mag[i], mag[j]]));
    doua.sort((a, b) => a.scor - b.scor);
    // orice combinație de magazine; o oprire în plus trebuie să-și scoată drumul
    let rec = null; for (let m = 1; m < 1 << mag.length; m++) { const x = calc(mag.filter((_, i) => m >> i & 1)); if (x.opriri && (!rec || x.scor < rec.scor - 0.005)) rec = x; }
    return { toate, unul, doua, rec, n: P.length };
  }

  /* cine cui datorează */
  function deconturi(L, chelt, oameni, s) {
    const kf = has(s.copiiPlatesc) ? num(s.copiiPlatesc) : 0.5, consum = s.impartire === 'consum';
    const B = {}; let wb = 0, wt = 0;
    for (const o of oameni) { const b = num(o.bautori), n = num(o.nebautori), c = num(o.copii), w = b + n + kf * c; B[o.nume] = { nume: o.nume, platit: 0, b, w, datoreaza: 0 }; wb += b; wt += w; }
    let com = 0, alc = 0; const necunoscut = [];
    const pune = (cine, suma, alcool, ce) => { if (!suma) return; if (!B[cine]) { necunoscut.push({ ce, suma: r2(suma) }); return; } B[cine].platit += suma; if (alcool && consum && wb > 0) alc += suma; else com += suma; };
    for (const x of L) if (x.stare === 'luat') pune(x.p.Platitor, x.platit != null ? x.platit : x.cost, x.p.Categorie === 'alcool', x.p.Produs);
    for (const c of chelt) if (!on(c.Sters)) pune(c.Platitor, num(c.Suma), false, c.Descriere);
    const R = Object.values(B); for (const x of R) { x.parte = (wt ? com * x.w / wt : 0) + (wb ? alc * x.b / wb : 0); x.sold = Math.round((x.platit - x.parte) * 100); x.platit = r2(x.platit); x.parte = r2(x.parte); }
    const plus = R.filter(x => x.sold > 0).map(x => ({ n: x.nume, v: x.sold })).sort((a, b) => b.v - a.v), minus = R.filter(x => x.sold < 0).map(x => ({ n: x.nume, v: -x.sold })).sort((a, b) => b.v - a.v), T = [];
    let i = 0, j = 0; while (i < minus.length && j < plus.length) { const v = Math.min(minus[i].v, plus[j].v); if (v >= 1) T.push({ de: minus[i].n, la: plus[j].n, suma: v / 100 }); minus[i].v -= v; plus[j].v -= v; if (minus[i].v < 1) i++; if (plus[j].v < 1) j++; }
    return { oameni: R, transferuri: T, necunoscut, total: r2(com + alc) };
  }
  /* dorințele invitaților: adunate pe produs, cu cine a cerut și ce produs din listă le acoperă */
  const cheie = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  /* dorințele adunate pe produs: cine cere și cât; varianta = [text, produs, măsura, cât înseamnă una în unitatea produsului] */
  function cereri(rs, produse, variante) {
    const al = new Map([...variante.bea, ...variante.mananca].map(v => [cheie(v[0]), v])), nume = new Map(produse.filter(p => !on(p.Sters) && !/^v-/.test(p.ID)).map(p => [cheie(String(p.Produs).split('(')[0]), p.ID])), G = new Map();
    for (const r of rs) {
      const k = cheie(r.Ce); if (!k) continue; const v = al.get(k), id = v ? v[1] : nume.get(k) || 'v-' + k.replace(/ /g, '-').slice(0, 40);
      const g = G.get(k) || { k, t: v ? v[0] : String(r.Ce).trim(), id, um: v ? v[2] : 'buc', f: v ? v[3] : 0, n: 0, cine: [], pret: 0, nou: /^v-/.test(id) };
      g.n += num(r.Cat) > 0 ? num(r.Cat) : 1; g.pret = Math.max(g.pret, num(r.Pret)); if (!g.cine.includes(r.Nume)) g.cine.push(r.Nume); G.set(k, g);
    }
    return [...G.values()].sort((a, b) => b.cine.length - a.cine.length || a.t.localeCompare(b.t, 'ro'));
  }
  /* lista de produse cu dorințele puse în ea: ce există crește dacă se cere mai mult, ce lipsește se adaugă */
  function cuDorinte(produse, rs, variante) {
    const L = cereri(rs, produse, variante), pe = {}, dupa = {}; for (const p of produse) dupa[p.ID] = p; for (const g of L) (pe[g.id] = pe[g.id] || []).push(g);
    const P = produse.filter(p => !/^v-/.test(p.ID)).map(p => pe[p.ID] ? Object.assign({}, p, { _cerut: r2(pe[p.ID].reduce((a, g) => a + g.n * g.f, 0)), _cine: [...new Set(pe[p.ID].flatMap(g => g.cine))] }) : p);
    for (const id in pe) if (/^v-/.test(id)) { const g = pe[id][0], o = { ID: id, Produs: g.t, Categorie: 'gustari', Unitate: 'buc', Regula: 'fix' + g.n, Cumpara: 28, Scalabil: '', PretManual: g.pret || '', MarimeManuala: 1, _cine: g.cine }; for (const k in dupa[id] || {}) if (has(dupa[id][k])) o[k] = dupa[id][k]; P.push(o); }
    return { P, L };
  }
  const SECT = { alcool: 'Băutură', bauturi: 'Băutură', consumabile: 'Altele', atmosfera: 'Altele', uitate: 'Altele', farmacie: 'Altele' };
  function grupe(lista, GR) {
    const dupa = {}, G = GR.map(g => { const o = { id: g.p[0], s: g.s, t: g.t, L: [] }; g.p.forEach(id => { dupa[id] = o; }); return o; });
    for (const x of lista) { if (x.nec.q <= 0 && x.stare === 'de luat') continue; const g = dupa[x.p.ID]; if (g) g.L.push(x); else G.push({ id: x.p.ID, s: /^v-/.test(x.p.ID) ? 'Cerute în plus' : SECT[x.p.Categorie] || 'Mâncare', t: x.p.Produs, L: [x], al: 1 }); }
    return G.filter(g => g.L.length).map(g => { const de = g.L.filter(x => x.stare === 'de luat'), luate = g.L.filter(x => x.stare === 'luat'); return Object.assign(g, { de, luate, bani: r2(g.L.reduce((a, x) => a + x.bani, 0)), stare: de.length ? '' : luate.length ? 'luat' : 'acasa' }); });
  }
  return { cereri, cuDorinte, grupe, cheie, num, has, on, r2, zi, fmtN, grup, reguli, necesar, pachete, valabila, pretul, evalueaza, produs, lista, totaluri, peOm, cuPersoane, plan, deconturi, magazineActive, stare, NIVEL };
});
