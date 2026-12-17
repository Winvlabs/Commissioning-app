/* EDP Reports - Toolbox meeting: briefing + attendance list signed on the phone (finger signature), shared as PDF.
   Only visible for accounts with the "toolbox" feature (profiles.features). */
(() => {
  'use strict';
  const { t, esc, uid, toast } = EDP;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const KEY = 'edp-toolbox';
  const LI = () => ({ en: 0, nl: 1, fr: 2 }[I18N.lang] ?? 0);
  const L = {
    noAccess: ['The toolbox module is not enabled for your account.', 'De toolboxmodule is niet geactiveerd voor jouw account.', 'Le module toolbox n’est pas activé pour votre compte.'],
    toolbox: ['Toolbox', 'Toolbox', 'Toolbox'], newTb: ['+ New toolbox', '+ Nieuwe toolbox', '+ Nouvelle toolbox'], dupTb: ['Copy for a new date', 'Kopie voor nieuwe datum', 'Copier pour une nouvelle date'],
    delTb: ['Delete', 'Verwijderen', 'Supprimer'], confirmDel: ['Delete this toolbox and all its signatures?', 'Deze toolbox en alle handtekeningen verwijderen?', 'Supprimer cette toolbox et toutes les signatures ?'],
    details: ['Details', 'Gegevens', 'Détails'], topic: ['Subject', 'Onderwerp', 'Sujet'], project: ['Project / site', 'Project / werf', 'Projet / chantier'], address: ['Address', 'Adres', 'Adresse'],
    date: ['Date', 'Datum', 'Date'], instructor: ['Toolbox instructor', 'Toolbox gegeven door', 'Animateur toolbox'], points: ['Topics discussed (one per line)', 'Besproken punten (één per lijn)', 'Points abordés (un par ligne)'],
    showPlan: ['Show the SPAQUE site plan (zone 6)', 'SPAQUE-werfplan tonen (zone 6)', 'Afficher le plan SPAQUE (zone 6)'],
    briefing: ['Briefing', 'Briefing', 'Briefing'], registration: ['Mandatory registration', 'Verplichte registratie', 'Enregistrement obligatoire'],
    regIntro: ['Everyone who followed this toolbox signs here with a finger. Hand the phone to each person.', 'Iedereen die deze toolbox volgde tekent hier met de vinger. Geef de gsm door aan elke persoon.', 'Chaque participant signe ici avec le doigt. Passez le téléphone à chacun.'],
    sign: ['✍️ Sign', '✍️ Handtekenen', '✍️ Signer'], company: ['Company', 'Firma', 'Société'], name: ['Name', 'Naam', 'Nom'], signature: ['Signature', 'Handtekening', 'Signature'],
    signHere: ['Sign here with your finger', 'Teken hier met je vinger', 'Signez ici avec le doigt'], clear: ['Clear', 'Wissen', 'Effacer'], cancel: ['Cancel', 'Annuleren', 'Annuler'], save: ['Save', 'Opslaan', 'Enregistrer'],
    confirmText: ['I followed this toolbox and understood the safety instructions.', 'Ik heb deze toolbox gevolgd en de veiligheidsinstructies begrepen.', 'J’ai suivi cette toolbox et compris les consignes de sécurité.'],
    needName: ['Fill in the name.', 'Vul de naam in.', 'Indiquez le nom.'], needSig: ['Sign first.', 'Eerst handtekenen.', 'Signez d’abord.'],
    signed: ['Signature saved ✓', 'Handtekening opgeslagen ✓', 'Signature enregistrée ✓'], nobody: ['Nobody has signed yet.', 'Nog niemand heeft getekend.', 'Personne n’a encore signé.'],
    delSig: ['Remove the signature of {n}?', 'Handtekening van {n} verwijderen?', 'Supprimer la signature de {n} ?'], count: ['{n} signed', '{n} getekend', '{n} signé(s)'],
    pdfTitle: ['TOOLBOX', 'TOOLBOX', 'TOOLBOX'], pdfReg: ['Mandatory registration when following this prevention toolbox', 'Verplichte registratie bij het volgen van deze preventietoolbox', 'Enregistrement obligatoire lors du suivi de cette toolbox de prévention'],
    plan: ['Site plan', 'Werfplan', 'Plan du site'], signedAt: ['signed', 'getekend', 'signé']
  };
  const tx = (k, v) => { let s = (L[k] || [k])[LI()] || L[k][0]; if (v) Object.keys(v).forEach(n => { s = s.replace('{' + n + '}', v[n]); }); return s; };

  const SPAQUE_POINTS = [
    'Personal protective equipment is mandatory (helmet, safety shoes, high-visibility vest).',
    'Trenching with excavators: watch out for overhead HV lines – keep a safe distance (min. 4,5 m) with boom and bucket, lower the boom when driving, use a spotter.',
    'Digging depth max. 40 cm – the geotextile must be protected. Geotextile visible? Stop and inform the project manager.',
    'Only in zone 6 (bottom of the site) deeper digging is allowed: max. 90 cm, BUT there are HV cables in the ground there.',
    'Zone 6: first discuss with the project manager, locate and mark the HV cables – only then start digging.',
    'Nobody in the swing radius of the excavator; mark and close off open trenches.',
    'Before starting always do an LMRA. ED supervision required near HV cables.'
  ].join('\n');
  const preset = date => ({ id: uid(), topic: 'Trenching near HV lines & cables', project: 'SPAQUE – La Louvière', address: 'Rue-Tout-Faut, 7110 La Louvière', date, instructor: 'Bart Willems', points: SPAQUE_POINTS, plan: true, attendees: [] });
  const blank = () => ({ sessions: [preset('2026-11-02'), preset('2026-12-17')], cur: null });

  let state = null, me = null, logo = null, planImg = null, zoneImg = null;
  const cur = () => state.sessions.find(s => s.id === state.cur) || state.sessions[0];
  const save = () => EDP.bigSave(KEY, state);
  const fmtDate = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : (d || ''); };
  const keep = fn => { const y = window.scrollY; fn(); window.scrollTo(0, y); };

  /* ---------- page ---------- */
  function render() {
    const s = cur(); if (!s) return; state.cur = s.id;
    const opts = state.sessions.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(x => `<option value="${x.id}" ${x.id === s.id ? 'selected' : ''}>${esc(fmtDate(x.date))} – ${esc(x.project)} – ${esc(x.topic)}</option>`).join('');
    const pts = (s.points || '').split('\n').map(p => p.trim()).filter(Boolean);
    $('#tbMain').innerHTML = `
      <section class="card"><h2>🧰 ${esc(tx('toolbox'))}</h2>
        <select id="tbSel" class="tb-sel">${opts}</select>
        <div class="tb-row"><button class="secondary compact" id="tbNew">${esc(tx('newTb'))}</button><button class="secondary compact" id="tbDup">${esc(tx('dupTb'))}</button><button class="secondary compact danger" id="tbDel">${esc(tx('delTb'))}</button></div>
      </section>
      <section class="card"><h2>${esc(tx('registration'))} <span class="tb-count">${esc(tx('count', { n: s.attendees.length }))}</span></h2>
        <p class="muted">${esc(tx('regIntro'))}</p>
        <button class="primary full tb-signbtn" id="tbSign">${esc(tx('sign'))}</button>
        <div class="tb-list">${s.attendees.length ? s.attendees.map((a, i) => `<div class="tb-att"><span class="tb-nr">${i + 1}</span><div class="tb-who"><strong>${esc(a.name)}</strong><small>${esc(a.company || '—')}</small></div><img src="${a.sig}" alt=""><button class="link tb-x" data-del="${a.id}" aria-label="×">✕</button></div>`).join('') : `<p class="muted">${esc(tx('nobody'))}</p>`}</div>
      </section>
      <section class="card"><h2>${esc(tx('briefing'))} – ${esc(s.topic)}</h2>
        <ol class="tb-points">${pts.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
        ${s.plan ? `<img class="tb-plan" src="assets/toolbox-spaque-zone6.jpg" alt=""><img class="tb-plan" src="assets/toolbox-spaque-plan.jpg" alt="">` : ''}
      </section>
      <section class="card"><h2>${esc(tx('details'))}</h2>
        <div class="grid">
          ${['topic', 'project', 'address', 'instructor'].map(k => `<label class="field"><span>${esc(tx(k))}</span><input data-k="${k}" value="${esc(s[k] || '')}"></label>`).join('')}
          <label class="field"><span>${esc(tx('date'))}</span><input type="date" data-k="date" value="${esc(s.date || '')}"></label>
          <label class="field tb-check"><input type="checkbox" id="tbPlan" ${s.plan ? 'checked' : ''}> <span>${esc(tx('showPlan'))}</span></label>
        </div>
        <label class="field"><span>${esc(tx('points'))}</span><textarea data-k="points" rows="9">${esc(s.points || '')}</textarea></label>
      </section>`;
    $('#tbSel').onchange = e => { state.cur = e.target.value; save(); render(); window.scrollTo(0, 0); };
    $('#tbNew').onclick = () => { const n = { id: uid(), topic: '', project: '', address: '', date: EDP.today(), instructor: (me && me.full_name) || '', points: '', plan: false, attendees: [] }; state.sessions.push(n); state.cur = n.id; save(); render(); };
    $('#tbDup').onclick = () => { const n = Object.assign(JSON.parse(JSON.stringify(s)), { id: uid(), date: EDP.today(), attendees: [] }); state.sessions.push(n); state.cur = n.id; save(); render(); toast(fmtDate(n.date)); };
    $('#tbDel').onclick = () => { if (!confirm(tx('confirmDel'))) return; state.sessions = state.sessions.filter(x => x.id !== s.id); if (!state.sessions.length) state.sessions.push(preset(EDP.today())); state.cur = state.sessions[0].id; save(); render(); };
    $$('[data-k]').forEach(el => el.oninput = () => { s[el.dataset.k] = el.value; save(); if (el.dataset.k === 'date') keep(render); });
    $$('[data-k="points"], [data-k="topic"]').forEach(el => el.onchange = () => keep(render));
    $('#tbPlan').onchange = e => { s.plan = e.target.checked; save(); keep(render); };
    $('#tbSign').onclick = () => signModal(s);
    $$('[data-del]').forEach(b => b.onclick = () => { const a = s.attendees.find(x => x.id === b.dataset.del); if (a && confirm(tx('delSig', { n: a.name }))) { s.attendees = s.attendees.filter(x => x !== a); save(); keep(render); } });
  }

  /* ---------- signature pad ---------- */
  function signModal(s) {
    const companies = [...new Set(state.sessions.flatMap(x => x.attendees.map(a => a.company)).filter(Boolean))];
    const m = document.createElement('div'); m.className = 'modal tb-modal';
    m.innerHTML = `<div class="modal-card tb-card" role="dialog" aria-modal="true">
      <h2>✍️ ${esc(s.topic)}</h2><p class="muted small">${esc(s.project)} · ${esc(fmtDate(s.date))}</p>
      <label class="field"><span>${esc(tx('name'))}</span><input id="sgName" autocomplete="off"></label>
      <label class="field"><span>${esc(tx('company'))}</span><input id="sgCo" list="sgCos" autocomplete="off" value="${esc(sessionStorage.getItem('tb-co') || '')}"><datalist id="sgCos">${companies.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>
      <p class="small tb-confirm">${esc(tx('confirmText'))}</p>
      <div class="tb-pad"><canvas id="sgPad"></canvas><span>${esc(tx('signHere'))}</span></div>
      <div class="tb-row"><button class="secondary" id="sgClear">${esc(tx('clear'))}</button><button class="secondary" id="sgCancel">${esc(tx('cancel'))}</button><button class="primary" id="sgSave">${esc(tx('save'))}</button></div></div>`;
    document.body.appendChild(m); document.body.style.overflow = 'hidden';
    const cv = m.querySelector('#sgPad'), box = cv.parentElement, ctx = cv.getContext('2d');
    let drawn = false, last = null;
    const size = () => { const r = box.getBoundingClientRect(), d = window.devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.lineWidth = 2.6; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = '#10204a'; drawn = false; box.classList.remove('inked'); };
    size();
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); last = pos(e); ctx.beginPath(); ctx.arc(last[0], last[1], 1.2, 0, 7); ctx.fillStyle = ctx.strokeStyle; ctx.fill(); drawn = true; box.classList.add('inked'); };
    cv.onpointermove = e => { if (!last) return; e.preventDefault(); const p = pos(e); ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); last = p; };
    cv.onpointerup = cv.onpointercancel = () => { last = null; };
    const close = () => { m.remove(); document.body.style.overflow = ''; };
    m.querySelector('#sgClear').onclick = size;
    m.querySelector('#sgCancel').onclick = close;
    m.querySelector('#sgSave').onclick = () => {
      const name = m.querySelector('#sgName').value.trim(), co = m.querySelector('#sgCo').value.trim();
      if (!name) { toast(tx('needName')); m.querySelector('#sgName').focus(); return; }
      if (!drawn) { toast(tx('needSig')); return; }
      /* crop to the ink and store a small JPEG on white */
      const W = cv.width, H = cv.height, px = ctx.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (px[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const pad = 12; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W, x1 + pad); y1 = Math.min(H, y1 + pad);
      const sw = x1 - x0, sh = y1 - y0, k = Math.min(1, 600 / sw, 220 / sh), out = document.createElement('canvas');
      out.width = Math.max(1, Math.round(sw * k)); out.height = Math.max(1, Math.round(sh * k));
      const o = out.getContext('2d'); o.fillStyle = '#fff'; o.fillRect(0, 0, out.width, out.height); o.drawImage(cv, x0, y0, sw, sh, 0, 0, out.width, out.height);
      s.attendees.push({ id: uid(), name, company: co, sig: out.toDataURL('image/jpeg', 0.75), at: new Date().toISOString() });
      try { sessionStorage.setItem('tb-co', co); } catch (e) {}
      save(); close(); keep(render); toast(tx('signed'));
    };
    setTimeout(() => m.querySelector('#sgName').focus(), 50);
  }

  /* ---------- PDF ---------- */
  function pdfBlob() {
    const s = cur(), doc = new TinyPDF({ title: 'Toolbox ' + s.project });
    const C = { navy: '#272e3b', ink: '#17212b', muted: '#5f6c78', line: '#d9e1e7', orange: '#f2a900', rowA: '#fdf1dc', rowB: '#fff8ec' }, M = 15, W = 180;
    let y = 0;
    const page = () => { EDP.pdfHeader(doc, tx('pdfTitle') + ' – ' + (s.project || ''), logo); y = 34; };
    const ensure = h => { if (y + h > 278) { doc.addPage(); page(); return true; } return false; };
    page();
    doc.text(s.topic || '', M, y, 15, 'bold', C.navy); y += 8;
    [['project', s.project], ['address', s.address], ['date', fmtDate(s.date)], ['instructor', s.instructor]].forEach(([k, v]) => { doc.text(tx(k), M, y, 9, 'bold', C.muted); doc.text(v || '—', M + 45, y, 9.5, 'normal', C.ink); y += 5.2; });
    y += 3;
    const pts = (s.points || '').split('\n').map(p => p.trim()).filter(Boolean);
    if (pts.length) {
      doc.rect(M, y - 5, W, 8, '#eef2f5'); doc.text(tx('briefing').toUpperCase(), M + 3, y + .5, 10.5, 'bold', C.navy); y += 9;
      pts.forEach((p, i) => { const ls = doc.wrap(p, W - 8, 9.5); ensure(ls.length * 4.4 + 2); doc.text((i + 1) + '.', M, y, 9.5, 'bold', C.navy); ls.forEach((l, j) => doc.text(l, M + 7, y + j * 4.4, 9.5, 'normal', C.ink)); y += ls.length * 4.4 + 1.8; });
      y += 2;
    }
    if (s.plan && zoneImg) { ensure(80); doc.text(tx('plan'), M, y, 9, 'bold', C.muted); y += 2.5; try { y += doc.addJpegFit(zoneImg, M, y, W, 78) + 4; } catch (e) {} }
    /* registration table */
    const cols = [[M, 50, 'company'], [M + 50, 60, 'name'], [M + 110, 70, 'signature']], RH = 17;
    const head = () => { doc.text(tx('pdfReg'), M, y, 9.5, 'bold', C.ink); y += 3; doc.rect(M, y, W, 7, C.orange); cols.forEach(([x, , k]) => doc.text(tx(k), x + 2, y + 4.8, 9, 'bold', '#ffffff')); y += 7; };
    ensure(30 + RH * Math.min(3, Math.max(1, s.attendees.length))); y += 2; head();
    const rows = s.attendees.length ? s.attendees : [];
    const n = rows.length || 10;
    for (let i = 0; i < n; i++) {
      if (y + RH > 278) { doc.addPage(); page(); head(); }
      const a = rows[i]; doc.rect(M, y, W, RH, i % 2 ? C.rowB : C.rowA);
      cols.slice(1).forEach(([x]) => doc.line(x, y, x, y + RH, '#ffffff', .4));
      if (a) {
        doc.multiline(a.company || '', M + 2, y + 6, 46, 9, 4);
        doc.multiline(a.name || '', M + 52, y + 6, 56, 9.5, 4, 'bold');
        if (a.at) doc.text(new Date(a.at).toLocaleString(I18N.lang, { dateStyle: 'short', timeStyle: 'short' }), M + 52, y + RH - 2.5, 7, 'normal', C.muted);
        try { doc.addJpegFit(a.sig, M + 112, y + 1.2, 66, RH - 2.4); } catch (e) {}
      }
      y += RH;
    }
    EDP.pdfFooter(doc);
    return doc.output();
  }
  const pdfName = () => { const s = cur(); return EDP.safeName(`Toolbox_${(s.project || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')}_${fmtDate(s.date).replace(/\//g, '-')}.pdf`); };
  async function makePdf() { try { return pdfBlob(); } catch (e) { console.error(e); toast(t('pdfFailed')); return null; } }
  $('#pdfBtn').onclick = async () => { const b = await makePdf(); if (b) EDP.download(b, pdfName()); };
  $('#shareBtn').onclick = async () => { const b = await makePdf(); if (b) EDP.deliver(b, pdfName(), 'Toolbox').catch(e => { if (e && e.name !== 'AbortError') EDP.download(b, pdfName()); else toast(t('sharingCancelled')); }); };

  /* ---------- start ---------- */
  I18N.onChange(() => state && me && render());
  EDP.initShell();
  EDP.imageData('assets/edp-logo.jpg').then(d => { logo = d; });
  EDP.imageData('assets/toolbox-spaque-zone6.jpg').then(d => { zoneImg = d; });
  EDPAuth.require().then(async p => {
    me = p;
    const allowed = p && (Array.isArray(p.features) && p.features.includes('toolbox'));
    if (!allowed) { $('#tbMain').innerHTML = `<section class="card"><p>${esc(tx('noAccess'))}</p><a class="btn secondary" href="index.html">←</a></section>`; $('.actions').classList.add('hidden'); return; }
    state = await EDP.bigLoad(KEY);
    if (!state || !Array.isArray(state.sessions)) { state = blank(); state.cur = state.sessions[1].id; save(); }
    else { let ch = false; state.sessions.forEach(x => { if (x.points && x.points.includes('Do NOT dig too deep – the geotextile')) { x.points = SPAQUE_POINTS; ch = true; } }); if (ch) save(); }
    render();
    if (window.EDPCloud) EDPCloud.watch(KEY, { get: () => state, apply: d => { if (d && Array.isArray(d.sessions)) { const c = state && state.cur; state = d; if (c && d.sessions.some(x => x.id === c)) state.cur = c; EDP.bigSave(KEY, state); render(); } } });
  });
})();
