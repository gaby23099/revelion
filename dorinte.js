/* Pagina pentru invitați: fiecare scrie ce vrea, fără cod și fără să vadă răspunsurile celorlalți. */
{
  const $ = s => document.querySelector(s), H = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ia = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, tine = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const EXEC = /^https:\/\/script\.google\.com\/macros\/.+\/exec$/, K = 'rev27.raspuns';
  const tema = ia('rev27.ui', {}); document.documentElement.dataset.tema = tema.tema || ''; document.documentElement.dataset.mod = tema.mod || '';
  const h = location.hash.match(/db=([^&]+)/), dinLink = h ? decodeURIComponent(h[1]) : '', url = CONFIG.url || (EXEC.test(dinLink) ? dinLink : '') || ia('rev27.conexiune', {}).url || '';
  const altul = /altul/.test(location.hash), idNou = () => 'd' + [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join('');
  const gol = () => ({ ID: idNou(), Nume: '', L: {}, alt: '', Evita: '', trimis: false }), TOATE = [...DORINTE.bea, ...DORINTE.mananca];
  let r = altul ? gol() : Object.assign(gol(), ia(K, {})), salveaza = !altul, ocupat = false; if (!r.L || Array.isArray(r.L)) r.L = {};
  const pastreaza = () => { if (salveaza) tine(K, r); };

  const UNU = { doze: 'doză', sticle: 'sticlă', pahare: 'pahar', litri: 'litru', 'porții': 'porție', 'bucăți': 'bucată', pungi: 'pungă', buc: 'buc' }, cat = (n, um) => `${n} ${n === 1 ? UNU[um] : (n >= 20 ? 'de ' : '') + um}`;
  const cipuri = L => `<div class="rand">${L.map(([t, , um]) => r.L[t] ? `<span class="cate"><button type="button" data-m="${H(t)}" aria-label="${H(t)}: mai puțin">−</button><span><b>${H(t)}</b><br>${cat(r.L[t], um)}</span><button type="button" data-p="${H(t)}" aria-label="${H(t)}: mai mult">+</button></span>` : `<button type="button" class="cip" data-p="${H(t)}">${H(t)}</button>`).join('')}</div>`;
  function formular() {
    $('#loc').innerHTML = `<h2>Ce vrei la Revelion?</h2><p>Atinge ce vrei, apoi pune cât.</p>
    <form novalidate><label class="camp mareq">Cum te cheamă?<input name="Nume" autocomplete="name" maxlength="60" value="${H(r.Nume)}"></label>
    <h2>De băut</h2><div id="bea">${cipuri(DORINTE.bea)}</div><h2>De mâncat</h2><div id="man">${cipuri(DORINTE.mananca)}</div>
    <label class="camp mareq">Altceva?<input name="alt" maxlength="300" placeholder="De ex.: 2 limonade, tiramisu" value="${H(r.alt)}"></label>
    <label class="camp mareq">Alergii sau ce nu mănânci<input name="Evita" maxlength="300" placeholder="De ex.: alergie la nuci" value="${H(r.Evita)}"></label>
    <button class="btn plin lat" style="margin-top:18px">${r.trimis ? 'Trimite modificarea' : 'Trimite'}</button><p class="mic" style="margin-top:10px">Răspunsul apare în tabelul comun, pe care îl vede tot grupul.</p></form>`;
  }
  const lista = () => [...TOATE.filter(v => r.L[v[0]]).map(v => ({ c: v[0], n: r.L[v[0]], um: v[2] })), ...r.alt.split(/[,;\n]+/).map(x => x.trim()).filter(Boolean).map(x => { const m = x.match(/^(\d{1,3})\s*(?:x\s*)?(\D.*)$/i); return { c: m ? m[2].trim() : x, n: m ? +m[1] || 1 : 1, um: 'buc' }; })];
  function gata() {
    $('#loc').innerHTML = `<section class="card tare"><h2 style="margin:0">Mulțumim, ${H(r.Nume)}!</h2><p style="margin-top:6px">Am trecut în tabel ce vrei.</p></section><div class="card">${lista().map(x => `<p>${H(x.c)}: <b>${cat(x.n, x.um)}</b></p>`).join('')}${r.Evita ? `<p class="mic" style="margin-top:8px">${H(r.Evita)}</p>` : ''}</div>${CONFIG.tabel ? `<a class="btn plin lat" style="margin-top:14px" href="${H(CONFIG.tabel)}" target="_blank" rel="noopener">Vezi tabelul cu tot</a>` : ''}<button class="btn lat" data-x="modifica" style="margin-top:8px">Modifică</button><button class="btn lat" data-x="altul" style="margin-top:8px">Scrie pentru altcineva</button>`;
    scrollTo(0, 0);
  }
  function spune(t) { const e = $('#toast'); e.innerHTML = `<span style="padding:12px 0">${H(t)}</span>`; e.classList.add('on'); clearTimeout(spune.t); spune.t = setTimeout(() => e.classList.remove('on'), 7000); }

  document.addEventListener('input', e => { if (e.target.name) { r[e.target.name] = e.target.value; pastreaza(); } });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    const t = d.p || d.m; if (t) { r.L[t] = Math.max(0, Math.min(200, (r.L[t] || 0) + (d.p ? 1 : -1))); if (!r.L[t]) delete r.L[t]; pastreaza(); $('#bea').innerHTML = cipuri(DORINTE.bea); $('#man').innerHTML = cipuri(DORINTE.mananca); const e = [...document.querySelectorAll('[data-p]')].find(x => x.dataset.p === t); if (e) e.focus({ preventScroll: true }); }
    if (d.x === 'modifica') formular(); if (d.x === 'altul') { salveaza = false; r = gol(); formular(); scrollTo(0, 0); }
  });
  document.addEventListener('submit', async e => {
    e.preventDefault(); if (ocupat) return; r.Nume = r.Nume.trim(); if (!r.Nume) { spune('Scrie-ți numele, ca să știm cine a cerut'); return $('[name=Nume]').focus(); }
    const o = { ID: r.ID, Nume: r.Nume, L: lista().map(x => ({ c: x.c, n: x.n })), Evita: r.Evita.trim() };
    if (!o.L.length && !o.Evita) return spune('Alege sau scrie măcar un lucru'); if (!url) return spune('Formularul nu e legat de tabel');
    const b = e.target.querySelector('.btn.plin'), scris = b.textContent; ocupat = true; b.disabled = true; b.textContent = 'Se trimite…'; const c = new AbortController(), k = setTimeout(() => c.abort(), 25000);
    try {
      const j = JSON.parse(await (await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ce: 'dorinta', dorinta: o }), signal: c.signal })).text()); if (!j.ok) throw Object.assign(Error(j.eroare), { srv: 1 });
      r.trimis = true; pastreaza(); gata();
    } catch (x) { b.disabled = false; b.textContent = scris; spune(x.srv ? x.message : 'Nu s-a trimis. Ce ai scris rămâne aici; încearcă din nou când ai internet.'); } finally { clearTimeout(k); ocupat = false; }
  });
  r.trimis ? gata() : formular();
}
