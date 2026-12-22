/* Pagina pentru toată lumea: numele, o notă scrisă liber și, dedesubt, lista adunată din notele tuturor. */
{
  const $ = s => document.querySelector(s), H = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ia = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, tine = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const K = 'rev27.nota', idNou = () => 'd' + [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join(''), gol = () => ({ ID: idNou(), Nume: '', Nota: '', Aduce: '', trimis: '' });
  const deDinainte = () => { const v = ia('rev27.raspuns', null); return v && v.trimis && v.ID && v.L ? { ID: v.ID, Nume: v.Nume || '', Nota: [...Object.keys(v.L).map(k => v.L[k] + ' ' + k), v.alt, v.Evita].filter(Boolean).join(', '), trimis: 'da' } : {}; };
  let r = Object.assign(gol(), ia(K, null) || deDinainte()), ocupat = false; const tema = ia('rev27.ui', {}); document.documentElement.dataset.tema = tema.tema || ''; document.documentElement.dataset.mod = tema.mod || '';
  const f = $('#f'), b = f.querySelector('button'), semn = () => JSON.stringify([r.Nume.trim(), r.Nota.trim(), r.Aduce.trim()]);
  const arata = () => { f.Nume.value = r.Nume; f.Nota.value = r.Nota; f.Aduce.value = r.Aduce; b.textContent = r.trimis ? 'Trimite modificarea' : 'Trimite'; };
  const spune = (t, rau) => { $('#stare').className = 'stare' + (t ? rau ? ' rau' : ' bun' : ''); $('#stare').innerHTML = t; };
  async function cere(o) { const c = new AbortController(), k = setTimeout(() => c.abort(), 50000); try { const j = JSON.parse(await (await fetch(CONFIG.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o), signal: c.signal })).text()); if (!j.ok) throw Object.assign(Error(j.eroare), { srv: 1 }); return j; } finally { clearTimeout(k); } }

  function total(t) {
    if (!t) return; const U = t.uitam || t.R.filter(x => /uit/.test(x.s)).map(x => ({ t: x.t, cat: '' })); t.R = t.R.filter(x => !/uit/.test(x.s)); let s = '', h = '<h2>Lista noastră</h2>'; const buton = CONFIG.tabel ? `<a class="btn lat" style="margin-top:14px" href="${H(CONFIG.tabel)}" target="_blank" rel="noopener">Deschide tabelul</a>` : '';
    const nu = U.length ? `<h3 class="sect">Să nu uităm</h3><ul class="adun">${U.map(x => `<li><span><b>${H(x.t)}</b>${x.cine ? `<small>${H(x.cine)}</small>` : ''}${x.luat ? '<small>luat</small>' : ''}</span><span class="cat">${H(x.cat)}</span></li>`).join('')}</ul>` : '';
    if (!t.R.length && !(t.acasa || []).length) { $('#tot').innerHTML = h + '<p>Nu a scris nimeni încă. Fii primul.</p>' + nu + buton; return; }
    h += `<p>${t.scris === 1 ? 'A scris o persoană' : 'Au scris ' + t.scris + (t.scris % 100 >= 20 || t.scris % 100 === 0 ? ' de' : '') + ' persoane'}. Se adună singură din ce scrie fiecare.</p>`;
    for (const x of t.R) { if (x.s !== s) { h += (s ? '</ul>' : '') + `<h3 class="sect">${H(x.s)}</h3><ul class="adun">`; s = x.s; } h += `<li><span><b>${H(x.t)}</b>${x.cine ? `<small>${H(x.cine)}</small>` : ''}</span><span class="cat">${H(x.cat)}</span></li>`; }
    h += (s ? '</ul>' : '') + (t.R.some(x => x.cat[0] === '≈') ? '<p class="mic" style="margin-top:12px">≈ înseamnă că cineva nu a scris cât vrea și am socotit o porție obișnuită.</p>' : '');
    if ((t.acasa || []).length) h += `<h3 class="sect">Vine de acasă</h3><ul class="adun">${t.acasa.map(x => `<li><span><b>${H(x.t)}</b><small>${H(x.cine)}</small></span><span class="cat">${H(x.cat)}</span></li>`).join('')}</ul>`;
    $('#tot').innerHTML = h + nu + buton;
  }
  async function incarca() { if (ocupat || document.hidden) return; try { const j = await cere({ ce: 'total' }); tine('rev27.total', j.total); total(j.total); } catch (e) { if (!$('#tot').innerHTML) $('#tot').innerHTML = '<p class="mic">Lista se vede când ai internet.</p>'; } }

  f.addEventListener('input', e => { r[e.target.name] = e.target.value; tine(K, r); });
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (ocupat) return; if (!r.Nume.trim()) { spune('Scrie-ți numele.', 1); return f.Nume.focus(); } if (!r.Nota.trim() && !r.Aduce.trim()) { spune('Scrie ce vrei sau ce aduci.', 1); return f.Nota.focus(); }
    ocupat = true; b.disabled = true; b.textContent = 'Se trimite…'; spune('');
    try { const j = await cere({ ce: 'dorinta', dorinta: { ID: r.ID, Nume: r.Nume.trim(), Nota: r.Nota.trim(), Aduce: r.Aduce.trim() } }); r.trimis = semn(); tine(K, r); tine('rev27.total', j.total); total(j.total); document.activeElement.blur(); spune(`Gata, ${H(r.Nume.trim())}. Am trecut în listă. Poți schimba oricând ce ai scris. <button type="button" class="leg" id="altul">Scrie pentru altcineva</button>`); }
    catch (x) { spune(x.srv ? H(x.message) : 'Nu s-a trimis. Ce ai scris rămâne aici; încearcă din nou când ai internet.', 1); }
    finally { ocupat = false; b.disabled = false; b.textContent = r.trimis ? 'Trimite modificarea' : 'Trimite'; }
  });
  document.addEventListener('click', e => { if (e.target.id === 'altul') { r = gol(); tine(K, r); arata(); spune(''); f.Nume.focus(); } });
  document.addEventListener('visibilitychange', incarca); arata(); total(ia('rev27.total', null)); incarca(); setInterval(incarca, 30000);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
}
