/* Pagina pentru invitați: fiecare scrie ce vrea, fără cod și fără să vadă răspunsurile celorlalți. */
{
  const $ = s => document.querySelector(s), H = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ia = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, tine = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const EXEC = /^https:\/\/script\.google\.com\/macros\/.+\/exec$/, K = 'rev27.raspuns';
  const tema = ia('rev27.ui', {}); document.documentElement.dataset.tema = tema.tema || ''; document.documentElement.dataset.mod = tema.mod || '';
  const h = location.hash.match(/db=([^&]+)/), dinLink = h ? decodeURIComponent(h[1]) : '', url = CONFIG.url || (EXEC.test(dinLink) ? dinLink : '') || ia('rev27.conexiune', {}).url || '';
  const altul = /altul/.test(location.hash), idNou = () => 'd' + [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join('');
  const gol = () => ({ ID: idNou(), Nume: '', Bea: [], Mananca: [], bea2: '', mananca2: '', Alcool: '', Evita: '', Mesaj: '', trimis: false });
  let r = altul ? gol() : Object.assign(gol(), ia(K, {})), salveaza = !altul, ocupat = false;
  const pastreaza = () => { if (salveaza) tine(K, r); };

  const cipuri = (camp, L) => `<div class="rand">${L.map(([t]) => `<button type="button" class="cip" data-c="${camp}" data-v="${H(t)}" aria-pressed="${r[camp].includes(t)}">${H(t)}</button>`).join('')}</div>`;
  function formular() {
    $('#loc').innerHTML = `<h2>Ce vrei la Revelion?</h2><p>Alege din listă sau scrie tu. Pe baza răspunsurilor facem cumpărăturile.</p>
    ${url ? '' : '<p class="et av" style="white-space:normal;margin-top:12px">Formular de probă: răspunsul se salvează doar pe acest calculator.</p>'}
    <form novalidate><label class="camp mareq">Cum te cheamă?<input name="Nume" autocomplete="name" maxlength="60" value="${H(r.Nume)}"></label>
    <h2>Ce vrei să bei?</h2>${cipuri('Bea', DORINTE.bea)}<label class="camp">Altceva de băut<input name="bea2" maxlength="300" placeholder="De ex.: vin de Cotnari, limonadă" value="${H(r.bea2)}"></label>
    <h2>Ce vrei să mănânci?</h2>${cipuri('Mananca', DORINTE.mananca)}<label class="camp">Altceva de mâncat<input name="mananca2" maxlength="300" placeholder="De ex.: ruladă de șpec, tiramisu" value="${H(r.mananca2)}"></label>
    <h2>Bei alcool?</h2><div class="seg" role="group" aria-label="Bei alcool?">${[['da', 'Da'], ['nu', 'Nu']].map(([k, t]) => `<button type="button" data-al="${k}" aria-pressed="${r.Alcool === k}">${t}</button>`).join('')}</div>
    <label class="camp mareq">Ce nu mănânci sau la ce ai alergie?<input name="Evita" maxlength="300" placeholder="De ex.: nu mănânc porc, alergie la nuci" value="${H(r.Evita)}"></label>
    <label class="camp mareq">Mai vrei să ne spui ceva?<textarea name="Mesaj" maxlength="500">${H(r.Mesaj)}</textarea></label>
    <button class="btn plin lat" style="margin-top:18px">${r.trimis ? 'Trimite modificarea' : 'Trimite'}</button><p class="mic" style="margin-top:10px">Răspunsul îl văd doar cei care fac cumpărăturile. Desparte dorințele prin virgulă.</p></form>`;
  }
  function gata() {
    const l = (t, v) => v ? `<p style="margin-top:8px"><span class="mic">${t}</span><br>${H(v)}</p>` : '';
    $('#loc').innerHTML = `<section class="card tare"><h2 style="margin:0">Mulțumim, ${H(r.Nume)}!</h2><p style="margin-top:6px">${url ? 'Am primit răspunsul tău.' : 'Răspunsul de probă e salvat pe acest calculator.'}</p></section><div class="card">${l('Bei', lista('Bea', 'bea2'))}${l('Mănânci', lista('Mananca', 'mananca2'))}${l('Eviți', r.Evita)}${l('Mesaj', r.Mesaj)}</div><button class="btn lat" data-x="modifica" style="margin-top:14px">Modifică răspunsul</button><button class="btn lat" data-x="altul" style="margin-top:8px">Scrie pentru altcineva</button>`;
    scrollTo(0, 0);
  }
  const lista = (c, c2) => [...r[c], ...r[c2].split(/[,;\n]+/).map(x => x.trim()).filter(Boolean)].join(', ');
  function spune(t) { const e = $('#toast'); e.innerHTML = `<span style="padding:12px 0">${H(t)}</span>`; e.classList.add('on'); clearTimeout(spune.t); spune.t = setTimeout(() => e.classList.remove('on'), 7000); }

  document.addEventListener('input', e => { if (e.target.name) { r[e.target.name] = e.target.value; pastreaza(); } });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.c) { const a = r[d.c], i = a.indexOf(d.v); i < 0 ? a.push(d.v) : a.splice(i, 1); b.setAttribute('aria-pressed', i < 0); pastreaza(); }
    if (d.al) { r.Alcool = r.Alcool === d.al ? '' : d.al; document.querySelectorAll('[data-al]').forEach(x => x.setAttribute('aria-pressed', x.dataset.al === r.Alcool)); pastreaza(); }
    if (d.x === 'modifica') formular(); if (d.x === 'altul') { salveaza = false; r = gol(); formular(); scrollTo(0, 0); }
  });
  document.addEventListener('submit', async e => {
    e.preventDefault(); if (ocupat) return; r.Nume = r.Nume.trim(); if (!r.Nume) { spune('Scrie-ți numele, ca să știm cine a cerut'); return $('[name=Nume]').focus(); }
    const o = { ID: r.ID, Nume: r.Nume, Bea: lista('Bea', 'bea2'), Mananca: lista('Mananca', 'mananca2'), Alcool: r.Alcool, Evita: r.Evita.trim(), Mesaj: r.Mesaj.trim() };
    if (!o.Bea && !o.Mananca && !o.Evita && !o.Mesaj) return spune('Alege sau scrie măcar un lucru');
    const b = e.target.querySelector('.btn.plin'), scris = b.textContent; ocupat = true; b.disabled = true; b.textContent = 'Se trimite…'; const c = new AbortController(), k = setTimeout(() => c.abort(), 25000);
    try {
      if (url) { const j = JSON.parse(await (await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ce: 'dorinta', dorinta: o }), signal: c.signal })).text()); if (!j.ok) throw Object.assign(Error(j.eroare), { srv: 1 }); }
      else if (!tine('rev27.primite', [...ia('rev27.primite', []), o])) throw Error('loc');
      r.trimis = true; pastreaza(); gata();
    } catch (x) { b.disabled = false; b.textContent = scris; spune(x.srv ? x.message : 'Nu s-a trimis. Ce ai scris rămâne aici; încearcă din nou când ai internet.'); } finally { clearTimeout(k); ocupat = false; }
  });
  r.trimis ? gata() : formular();
}
