/* Datele aplicației: tabelele de bază + coada de modificări netrimise. Merge fără internet. */
(function (root) {
  const CH = { b: 'rev27.baza', o: 'rev27.coada', c: 'rev27.conexiune', v: 'rev27.versiune', p: 'rev27.primite' };
  const TAB = ['Produse', 'Oferte', 'Setari', 'Cheltuieli', 'Dorinte'];
  const citeste = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const scrie = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const gol = () => ({ Produse: {}, Oferte: {}, Setari: {}, Cheltuieli: {}, Dorinte: {} });
  const S = { rev: null, baza: gol(), coada: [], con: null, stare: 'local', eroare: '', ultima: 0, asc: [] };
  let vedere = null, inCurs = false, din = null;

  function samanta(d) { const b = gol(); for (const t of TAB) for (const r of d[t] || []) b[t][r.ID] = Object.assign({}, r); return b; }
  function porneste(date, cfg) {
    din = date; const v = citeste(CH.b, null); S.coada = citeste(CH.o, []);
    if (v && v.baza) { S.baza = Object.assign(gol(), v.baza); S.rev = v.rev; }
    if (!v || !v.baza || (S.rev == null && v.vers !== date.versiune)) { S.baza = samanta(date); S.rev = null; }
    S.con = citeste(CH.c, null) || (cfg.url ? { url: cfg.url, cod: '' } : null);
    S.stare = S.con ? (S.con.cod ? 'asteapta' : 'cod') : 'local'; preia(); salveaza();
    if (root.addEventListener) root.addEventListener('storage', e => { if (e.key === CH.p && e.newValue && preia()) { salveaza(); anunta(); trimite(); } });
  }
  /* răspunsuri scrise pe același telefon înainte de a exista tabelul comun */
  function preia() {
    const L = citeste(CH.p, []); if (!L.length) return false; localStorage.removeItem(CH.p); const d = new Date(), z = n => String(n).padStart(2, '0');
    for (const o of L) { for (const c of ['Nume', 'Bea', 'Mananca', 'Alcool', 'Evita', 'Mesaj']) pune('Dorinte', o.ID, c, o[c]); pune('Dorinte', o.ID, 'Trimis', `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`); pune('Dorinte', o.ID, 'Sters', ''); }
    return vedere = null, true;
  }
  const salveaza = () => { vedere = null; const a = scrie(CH.b, { baza: S.baza, rev: S.rev, vers: din.versiune }), b = scrie(CH.o, S.coada); if (!a || !b) S.eroare = 'Telefonul nu mai are loc pentru salvare.'; };
  const anunta = () => S.asc.forEach(f => f());
  function tabele() {
    if (vedere) return vedere; const v = gol();
    for (const t of TAB) for (const id in S.baza[t]) v[t][id] = S.baza[t][id];
    for (const o of S.coada) { const r = v[o.tab][o.id]; v[o.tab][o.id] = Object.assign({}, r || { ID: o.id }, { [o.col]: o.v }); }
    return vedere = v;
  }
  const rand = t => Object.values(tabele()[t]);
  function setari() { const r = {}; for (const x of rand('Setari')) r[x.ID] = x.Valoare; return r; }
  function pune(tab, id, col, v) {
    const i = S.coada.findIndex(o => o.tab === tab && o.id === id && o.col === col); let t = Date.now();
    if (i >= 0) { t = Math.max(t, S.coada[i].t + 1); S.coada.splice(i, 1); }
    S.coada.push({ tab, id, col, v, t });
  }
  /* modificări: [[tabel, id, coloană, valoare], ...]; întoarce valorile vechi, pentru Anulează */
  function schimba(mods) {
    const v = tabele(), vechi = mods.map(([t, id, c]) => [t, id, c, (v[t][id] || {})[c] == null ? '' : v[t][id][c]]);
    mods.forEach(m => pune(...m)); salveaza(); anunta(); trimite(); return vechi;
  }
  async function cere(corp) {
    const c = new AbortController(), k = setTimeout(() => c.abort(), 25000);
    try {
      const r = await fetch(S.con.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ cod: S.con.cod, acum: Date.now() }, corp)), signal: c.signal, redirect: 'follow' });
      const j = JSON.parse(await r.text()); if (!j.ok) throw Object.assign(new Error(j.eroare || 'Eroare de la tabel'), { cod: j.cod }); return j;
    } finally { clearTimeout(k); }
  }
  function primeste(j) { if (j.tabele) { const b = gol(); for (const t of TAB) for (const r of j.tabele[t] || []) if (r.ID !== '') b[t][r.ID] = r; S.baza = b; } S.rev = j.rev; }
  async function trimite() {
    if (!S.con || S.stare === 'cod' || inCurs) return; if (navigator.onLine === false) { S.stare = 'offline'; anunta(); return; }
    inCurs = true; const lot = S.coada.slice(0, 400); let schimbat = lot.length > 0;
    try {
      let j = await cere({ ce: 'sync', rev: S.rev, ops: lot, versiune: din.versiune });
      if (j.gol || j.oferteVechi) { const d = {}; for (const t of TAB) d[t] = din[t]; j = await cere({ ce: 'umple', tabele: d, versiune: din.versiune, ops: j.gol ? lot : [] }); }
      if (j.tabele) schimbat = true; primeste(j);
      const gata = new Set(lot.map(o => o.tab + '|' + o.id + '|' + o.col + '|' + o.t)); S.coada = S.coada.filter(o => !gata.has(o.tab + '|' + o.id + '|' + o.col + '|' + o.t));
      if (S.stare !== 'ok' || S.eroare) schimbat = true; S.stare = 'ok'; S.eroare = ''; S.ultima = Date.now(); if (schimbat) salveaza();
    } catch (e) {
      const st = e.cod === 'COD' ? 'cod' : (e.name === 'AbortError' || e instanceof TypeError) ? 'offline' : 'eroare'; schimbat = st !== S.stare; S.stare = st; S.eroare = st === 'eroare' ? (e instanceof SyntaxError ? 'Linkul nu răspunde ca un tabel. Verifică implementarea.' : e.message) : '';
    } finally { inCurs = false; }
    if (schimbat) anunta(); if (S.stare === 'ok' && S.coada.length) setTimeout(trimite, 50);
  }
  function conecteaza(url, cod) { S.con = { url: url.trim(), cod: String(cod || '').trim() }; scrie(CH.c, S.con); S.rev = null; S.stare = 'asteapta'; S.eroare = ''; anunta(); return trimite(); }
  function deconecteaza() { S.con = null; localStorage.removeItem(CH.c); S.stare = 'local'; S.rev = null; salveaza(); anunta(); }
  function invitat(url) { S.con = { url, cod: '' }; scrie(CH.c, S.con); S.rev = null; S.stare = 'cod'; }
  root.Store = { S, invitat, TAB, porneste, tabele, rand, setari, schimba, trimite, conecteaza, deconecteaza, asculta: f => S.asc.push(f) };
})(typeof window === 'undefined' ? globalThis : window);
