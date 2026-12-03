/* EDP Reports - SPAQUE Inspection Report
   Opens on a zone choice (Zone 1, 2, 3, 6). Every zone has its own report draft (stored in IndexedDB, room for many photos),
   pre-filled with the zone data, zone map, structure parts and ISO 2859-1 sample sizes from the official SPAQUE report per zone. */
(() => {
  'use strict';
  const { t, esc, today, uid, toast } = EDP;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const OLD_KEY = 'cr22';
  const keyOf = zid => 'spaque-' + zid;

  const FIELDS = [['project', 'sp_project', 'text'], ['address', 'sp_address', 'text'], ['date', 'sp_date', 'date'], ['inspector', 'sp_inspector', 'text'], ['zone', 'sp_zone', 'text'], ['foundation', 'sp_foundation', 'text'], ['power', 'sp_power', 'text'], ['modules', 'sp_modules', 'text'], ['tilt', 'sp_tilt', 'text'], ['azimuth', 'sp_azimuth', 'text']];

  /* ---------- Structure types ---------- */
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const TYPES = {
    /* concrete blocks (zones 1, 2, 3) */
    cb: {
      techRef: 'assets/tech-ref.jpg',
      groups: [
        { id: 'g1', n: 1, parts: [2, 14, 15, 16], image: 'assets/ref-1.jpg' },
        { id: 'g2', n: 2, parts: [7, 8, 9, 11, 12, 13], image: 'assets/ref-2.jpg' },
        { id: 'g3', n: 3, parts: [10, 17, 18], image: 'assets/ref-3.jpg' },
        { id: 'g4', n: 4, parts: [1, 3, 4, 5, 6], image: 'assets/ref-4.jpg' }],
      part: n => t('p' + n),
      checks: [['cs1', range(1, 2).map(i => 'c1_' + i)], ['cs2', range(1, 16).map(i => 'c2_' + i)], ['cs3', range(1, 7).map(i => 'c3_' + i)], ['cs4', range(1, 5).map(i => 'c4_' + i)], ['cs5', ['c5_1', 'c5_2']], ['cs6', ['c6_1']]]
    },
    /* ground screws / helical piles (zone 6) */
    gs: {
      techRef: 'assets/spaque-gs-parts.jpg',
      groups: [{ id: 'g1', n: 1, parts: range(1, 19), image: 'assets/spaque-gs-parts.jpg' }],
      part: n => t('gp' + n),
      checks: [['cs1', ['g1_1', 'g1_2']], ['cs2', [...range(1, 6).map(i => 'c2_' + i), ...range(7, 20).map(i => 'g2_' + i)]], ['cs3', range(1, 7).map(i => 'c3_' + i)], ['cs4', range(1, 5).map(i => 'c4_' + i)], ['cs5', ['c5_1', 'c5_2']], ['cs6', ['c6_1']]]
    }
  };
  const SITE = { project: 'SPAQUE', address: 'Rue-Tout-Faut, 7110 – La Louvière' };
  const ZONES = {
    z1: { label: 'Zone 1', rows: 9, type: 'cb', map: 'assets/spaque-zone1.jpg', fields: { ...SITE, zone: 'Zone 1', foundation: 'Concrete Blocs', power: '736,56 kWp', modules: '1188', tilt: '10°', azimuth: '+90° / -90°' },
      qty: { c2_7: [80, 992], c2_8: [125, 1984], c2_9: [20, 124], c2_10: [80, 992], c2_11: [32, 248], c2_12: [20, 124], c2_13: [32, 248], c2_14: [80, 744], c3_6: [200, 4752], c3_7: [80, 1188] } },
    z2: { label: 'Zone 2', rows: 10, type: 'cb', map: 'assets/spaque-zone2.jpg', fields: { ...SITE, zone: 'Zone 2', foundation: 'Concrete Blocs', power: '3281,04 kWp', modules: '5292', tilt: '10°', azimuth: '+90° / -90°' },
      qty: { c2_7: [200, 4544], c2_8: [200, 9088], c2_9: [80, 568], c2_10: [200, 4544], c2_11: [80, 1136], c2_12: [80, 568], c2_13: [80, 1136], c2_14: [200, 3408], c3_6: [315, 21168], c3_7: [200, 5292] } },
    z3: { label: 'Zone 3', rows: 21, type: 'cb', map: 'assets/spaque-zone3.jpg', fields: { ...SITE, zone: 'Zone 3', foundation: 'Concrete Blocs', power: '3883,68 kWp', modules: '6264', tilt: '10°', azimuth: '+90° / -90°' },
      qty: { c2_7: [125, 2592], c2_8: [200, 5184], c2_9: [50, 324], c2_10: [125, 2592], c2_11: [80, 648], c2_12: [50, 324], c2_13: [80, 648], c2_14: [125, 1944], c3_6: [315, 12528], c3_7: [125, 3132] } },
    z6: { label: 'Zone 6', rows: 2, type: 'gs', map: 'assets/spaque-zone6.jpg', fields: { ...SITE, zone: 'Zone 6', foundation: 'Ground Screws', power: '451,98 kWp', modules: '729', tilt: '12°', azimuth: '+32° / -32°' },
      qty: { g2_7: [32, 156], g2_8: [50, 468], g2_9: [32, 156], g2_10: [50, 468], g2_11: [13, 78], g2_12: [32, 156], g2_13: [32, 156], g2_14: [50, 312], g2_15: [80, 936], g2_16: [8, 48], g2_17: [20, 96], g2_18: [0, 24], g2_19: [0, 12], c3_6: [125, 2916], c3_7: [80, 729] } }
  };

  /* ---------- State of the open zone ---------- */
  let zid = null, state = null, saveTimer = null;
  const Z = () => ZONES[zid], TY = () => TYPES[Z().type], GROUPS = () => TY().groups;
  const save = () => { clearTimeout(saveTimer); const k = keyOf(zid), s = state; saveTimer = setTimeout(() => EDP.bigSave(k, s), 250); };
  const sampleOf = o => (o.key && Z().qty[o.key]) || null;
  const sampleText = o => { const q = sampleOf(o); return !q ? '' : q[0] ? t('spSample', { s: q[0], n: q[1] }) : t('spQty', { n: q[1] }); };
  const groupTitle = g => GROUPS().length > 1 ? t('spRefPhoto', { n: g.n }) : t('spStructure');
  const partName = n => TY().part(n);
  const checkText = o => o.text || t(o.key);
  /* Per inspected row R1…Rn: the number of items checked in that row ('ok' = ✓ done, '-' = not applicable, '' = empty).
     With an ISO 2859-1 sample size the cells stay red until the total checked reaches the sample (e.g. 80 of 992 pcs), then everything turns green. */
  const OLDV = { '0': 'ok', nok: '', na: '-' };
  const needed = o => { const q = sampleOf(o); return q && q[0] ? q[0] : 0; };
  const counted = o => o.rows.reduce((a, v) => a + (/^\d+$/.test(v) ? Number(v) : 0), 0);
  const reached = o => needed(o) > 0 && counted(o) >= needed(o);
  const allFilled = o => o.rows.every(v => v) && o.rows.some(v => v !== '-');
  const isOk = o => needed(o) ? reached(o) || allFilled(o) : allFilled(o);
  /* entry per check: type numbers ('num') or tap ✓ ('tick') */
  const modeOf = o => o.mode || (needed(o) ? 'num' : 'tick');
  const TICK = { '': 'ok', ok: '-', '-': '' };
  const totalText = o => reached(o) || !isOk(o) ? t(reached(o) ? 'spCountReached' : 'spCountProgress', { c: counted(o), s: needed(o) }) : t('spAllRowsOk');
  const cellShow = v => v === 'ok' ? '✓' : v === '-' ? '–' : v;
  const cellClass = (o, v) => v === '' ? '' : v === '-' ? 'na' : v === 'ok' ? 'ok' : needed(o) ? (isOk(o) ? 'ok' : 'nok') : 'ok';
  function autoStatus(o) {
    if (o.manual && (o.status === 'NOK' || o.status === 'N/A')) return o.status;
    if (isOk(o)) return 'OK';
    return o.rows.length && o.rows.every(v => v === '-') ? 'N/A' : '';
  }
  /* ID numbers like the paper report: section.row (2.7, 2.8 …) */
  function numbering() {
    const ids = new Map(); let sec = null, si = 0, ri = 0;
    state.checks.forEach(o => { const s = checkSection(o); if (s !== sec) { sec = s; si++; ri = 0; } ids.set(o, `${si}.${++ri}`); });
    return ids;
  }
  const checkSection = o => o.sectionKey ? t(o.sectionKey) : (o.section || t('spCustom'));
  function seedChecks() {
    let id = 1; const out = [];
    TY().checks.forEach(([sec, keys]) => keys.forEach(k => out.push({ id: id++, key: k, sectionKey: sec, status: '', note: '', photos: [], rows: [] })));
    return out;
  }
  function prepare(s) {
    s = s || {};
    s.groupPhotos ??= {}; s.checks ??= []; s.extra ??= [];
    GROUPS().forEach(g => s.groupPhotos[g.id] ??= []);
    if (!s.checks.length) s.checks = seedChecks();
    Object.entries(Z().fields).forEach(([k, v]) => { if (!(s[k] || '').trim()) s[k] = v; });
    if (!s.date) s.date = today();
    /* older drafts: English text -> translation key, single photo -> photo list */
    s.checks.forEach(o => {
      if (!o.key && o.text) { const k = I18N.keyFor(o.text, /^[cg]\d_\d+$/); if (k) { o.key = k; delete o.text; } }
      if (!o.sectionKey && o.section) { const k = I18N.keyFor(o.section, /^cs\d$/) || (o.section === 'Custom' ? 'spCustom' : null); if (k) { o.sectionKey = k; delete o.section; } }
      o.photos ??= []; if (o.photo) { o.photos.push({ data: o.photo }); delete o.photo; }
      o.rows = Array.from({ length: Z().rows }, (_, i) => { const v = (o.rows || [])[i] || ''; return OLDV[v] ?? v; });
    });
    return s;
  }
  /* The report used to be one draft in localStorage: move it to its zone (once) and free the space */
  async function migrateOld() {
    const old = EDP.load(OLD_KEY); if (!old) return;
    const id = ZONES[old.zoneId] ? old.zoneId : 'z1';
    try { if (!(await EDP.bigLoad(keyOf(id)))) { delete old.zoneId; await EDP.bigSave(keyOf(id), old); } localStorage.removeItem(OLD_KEY); } catch (e) {}
  }

  let logo = null, me = null; const imgs = {};
  const imageOnce = src => imgs[src] || (imgs[src] = EDP.imageData(src));
  const imgSync = {}; const want = src => imageOnce(src).then(d => { imgSync[src] = d; });
  EDP.imageData('assets/edp-logo.jpg').then(d => { logo = d; });

  /* ---------- Zone choice ---------- */
  async function showZones() {
    if (zid && window.EDPCloud) EDPCloud.unwatch(keyOf(zid));
    zid = null; state = null;
    document.body.classList.add('zone-pick');
    $('#zoneView').classList.remove('hidden'); $('#reportView').classList.add('hidden'); $('#actions').classList.add('hidden');
    $('#appTitle').textContent = 'SPAQUE'; $('#saveStatus').textContent = t('tileSpaqueTitle');
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    const drafts = await Promise.all(Object.keys(ZONES).map(id => EDP.bigLoad(keyOf(id)).catch(() => null)));
    $('#zoneTiles').innerHTML = Object.entries(ZONES).map(([id, z], i) => {
      const d = drafts[i], done = d && d.checks ? d.checks.filter(o => o.status).length : 0, total = d && d.checks ? d.checks.length : 0;
      const status = done ? t('spZoneProgress', { n: done, t: total }) : d ? t('spZoneStarted') : t('spZoneNotStarted');
      return `<button type="button" class="zone-tile" data-zone="${id}"><img src="${z.map}" alt=""><span class="zt-body"><strong>${esc(z.label)}</strong>
        <small>${esc(z.fields.foundation)} · ${esc(z.fields.power)} · ${esc(z.fields.modules)} ${esc(t('spModulesShort'))}</small>
        <em class="${done ? 'busy' : ''}">${esc(status)}</em></span></button>`;
    }).join('');
    $$('#zoneTiles [data-zone]').forEach(b => b.onclick = () => openZone(b.dataset.zone));
    window.scrollTo(0, 0);
  }
  async function openZone(id) {
    const loaded = await EDP.bigLoad(keyOf(id)).catch(() => null);
    zid = id; state = prepare(loaded);
    if (window.EDPCloud) EDPCloud.watch(keyOf(id), { get: () => state, apply: d => { state = prepare(d); EDP.bigSave(keyOf(zid), state); renderAll(); } });
    if (me && me.full_name && !state.inspector) state.inspector = me.full_name;
    save();
    GROUPS().forEach(g => want(g.image)); want(Z().map);
    allPhotos().forEach(d => EDP.ensureJpeg(d));
    document.body.classList.remove('zone-pick');
    $('#zoneView').classList.add('hidden'); $('#reportView').classList.remove('hidden'); $('#actions').classList.remove('hidden');
    $('#appTitle').textContent = 'SPAQUE · ' + Z().label;
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
    editMode = false; selectTab('info'); renderAll();
  }
  $('#backLink').onclick = e => { if (zid) { e.preventDefault(); showZones(); } };

  /* ---------- Info ---------- */
  function renderInfo() {
    const z = Z();
    $('#zoneMap').innerHTML = `<img class="sp-zone-map" src="${z.map}" alt="${esc(z.label)}"><p class="muted small">${esc(t('spZoneHint'))}</p>`;
    $('#techRef').src = TY().techRef;
    $('#infoFields').innerHTML = FIELDS.map(([id, key, kind]) => `<label>${esc(t(key))}${id === 'project' ? ' *' : ''}<input type="${kind}" data-save="${id}" ${id === 'project' ? 'id="projectField" required' : ''} value="${esc(state[id] || '')}"></label>`).join('');
    $$('#infoFields [data-save]').forEach(el => el.oninput = el.onchange = () => { state[el.dataset.save] = el.value; el.classList.remove('invalid'); save(); });
    $('#observations').value = state.observations || '';
  }
  $('#observations').oninput = e => { state.observations = e.target.value; save(); };

  /* ---------- Tabs ---------- */
  function selectTab(id) {
    $$('.tab,.panel').forEach(x => x.classList.remove('active'));
    $(`.tab[data-tab="${id}"]`).classList.add('active'); $('#' + id).classList.add('active');
  }
  $$('.tab').forEach(b => b.onclick = () => { selectTab(b.dataset.tab); if (b.dataset.tab === 'photos') renderOverview(); window.scrollTo(0, 0); });

  /* ---------- Parts ---------- */
  function renderParts() {
    $('#partGroups').innerHTML = GROUPS().map(g => {
      const photos = state.groupPhotos[g.id];
      return `<section class="assembly-group" data-group="${g.id}"><h3>${esc(groupTitle(g))}</h3>
        <img class="assembly-ref" src="${g.image}" alt="${esc(groupTitle(g))}">
        <ul class="parts-summary">${g.parts.map(n => `<li><strong>${n}</strong> · ${esc(partName(n))}</li>`).join('')}</ul>
        <div class="group-count">${esc(t('spPhotoCount', { n: photos.length }))}</div>
        ${EDP.photoPicker('', 'group-input')}
        <div class="photos">${photos.map((p, i) => `<div class="photo" data-index="${i}"><img src="${p.photo}" alt="${esc(t('spSitePhoto', { n: i + 1 }))}"><button type="button" class="ed" title="${esc(t('drawEdit'))}">✏️</button><button type="button" class="x" title="${esc(t('removePhoto'))}">×</button><textarea rows="2" placeholder="${esc(t('spPhotoNote', { n: i + 1 }))}">${esc(p.note)}</textarea></div>`).join('')}</div></section>`;
    }).join('');
    $$('#partGroups .assembly-group').forEach(sec => {
      const photos = state.groupPhotos[sec.dataset.group];
      EDP.bindPicker(sec, async added => { photos.push(...added.map(p => ({ photo: p.data, note: '' }))); save(); renderParts(); });
      sec.querySelectorAll('.photo').forEach(card => {
        const i = Number(card.dataset.index);
        card.querySelector('textarea').oninput = e => { photos[i].note = e.target.value; save(); };
        card.querySelector('.x').onclick = () => { photos.splice(i, 1); save(); renderParts(); };
        card.querySelector('.ed').onclick = () => EDP.editPhoto(photos[i].photo, d => { photos[i].photo = d; save(); renderParts(); });
      });
    });
  }

  /* ---------- Checklist ---------- */
  let editMode = false;
  function renderChecks() {
    let cur = null, h = '';
    state.checks.forEach(o => {
      const s = checkSection(o);
      if (s !== cur) { cur = s; h += `<h3>${esc(s)}</h3>`; }
      h += `<div class="check ${o.status === 'NOK' ? 'nok' : ''}" data-id="${o.id}">
        <div class="rowtop"><span class="title editable" contenteditable="${editMode}">${esc(checkText(o))}</span>${editMode ? `<div class="qtools">${o.text && o.key ? `<button type="button" class="reset" title="${esc(t('resetText'))}">↺</button>` : ''}<button type="button" class="del" title="${esc(t('del'))}">×</button></div>` : ''}</div>
        ${sampleOf(o) ? `<div class="sample-badge">🔍 ${esc(sampleText(o))}</div>` : ''}
        <div class="rows"><div class="rows-head"><span>${esc(t(modeOf(o) === 'num' ? 'spRowsCount' : 'spRowsTick'))}</span>
            <span class="rows-mode"><button type="button" class="${modeOf(o) === 'num' ? 'on' : ''}" data-mode="num" title="${esc(t('spModeNum'))}">123</button><button type="button" class="${modeOf(o) === 'tick' ? 'on' : ''}" data-mode="tick" title="${esc(t('spModeTick'))}">✓</button></span>
            <button type="button" class="link allok">${esc(t('spRowsAllOk'))}</button></div>
          <div class="rows-grid">${o.rows.map((v, i) => `<label class="rc ${cellClass(o, v)}"><small>R${i + 1}</small><input type="text" inputmode="numeric" maxlength="4" data-r="${i}" value="${esc(cellShow(v))}" aria-label="R${i + 1}" ${modeOf(o) === 'tick' ? 'readonly' : ''}></label>`).join('')}</div>
          ${needed(o) ? `<div class="rows-total ${isOk(o) ? 'ok' : ''}">${esc(totalText(o))}</div>` : ''}</div>
        <div class="status">${['OK', 'NOK', 'N/A'].map(v => `<button type="button" data-v="${v}" class="${o.status === v ? 'sel ' + (v === 'OK' ? 'ok' : v === 'NOK' ? 'nok' : 'na') : ''}">${esc(t('st_' + v))}</button>`).join('')}</div>
        <textarea rows="2" placeholder="${esc(t('spRemark'))}">${esc(o.note)}</textarea>
        ${EDP.photoPicker()}
        <div class="photos">${o.photos.map((p, i) => `<div class="photo" data-index="${i}"><img src="${p.data}" alt=""><button type="button" class="ed" title="${esc(t('drawEdit'))}">✏️</button><button type="button" class="x" title="${esc(t('removePhoto'))}">×</button></div>`).join('')}</div></div>`;
    });
    $('#checkList').innerHTML = h;
    $$('#checkList .check').forEach(c => {
      const o = state.checks.find(x => String(x.id) === c.dataset.id);
      c.querySelectorAll('.status button').forEach(b => b.onclick = () => { o.status = o.status === b.dataset.v ? '' : b.dataset.v; o.manual = !!o.status; if (!o.status) o.status = autoStatus(o); save(); keep(renderChecks); });
      c.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { o.mode = b.dataset.mode; save(); keep(renderChecks); });
      c.querySelectorAll('.rc input').forEach(inp => {
        const i = Number(inp.dataset.r);
        if (modeOf(o) === 'tick') { inp.onclick = () => { const v = o.rows[i]; o.rows[i] = TICK[v] ?? 'ok'; o.status = autoStatus(o); save(); keep(renderChecks); }; return; }
        inp.onfocus = () => inp.select();
        inp.oninput = () => {
          let v = inp.value.trim().replace('–', '-');
          v = v.startsWith('-') ? '-' : v.includes('✓') ? 'ok' : v.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
          o.rows[i] = v; save();
          /* live colours + total while typing */
          c.querySelectorAll('.rc input').forEach(x => { x.parentElement.className = 'rc ' + cellClass(o, o.rows[Number(x.dataset.r)]); });
          const tot = c.querySelector('.rows-total'); if (tot) { tot.textContent = totalText(o); tot.classList.toggle('ok', isOk(o)); }
        };
        inp.onchange = () => { o.status = autoStatus(o); save(); keep(renderChecks); };
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const nx = c.querySelector(`.rc input[data-r="${i + 1}"]`); if (nx) nx.focus(); else inp.blur(); } };
      });
      const ao = c.querySelector('.allok'); if (ao) ao.onclick = () => { o.rows = o.rows.map(v => v || 'ok'); o.status = autoStatus(o); save(); keep(renderChecks); };
      c.querySelector('textarea').oninput = e => { o.note = e.target.value; save(); };
      const ed = c.querySelector('.editable');
      ed.oninput = () => { const v = ed.innerText.trim(); if (v && v !== t(o.key)) o.text = v; else delete o.text; save(); };
      EDP.bindPicker(c, async added => { o.photos.push(...added.map(p => ({ data: p.data }))); save(); keep(renderChecks); });
      c.querySelectorAll('.photo').forEach(p => { const k = Number(p.dataset.index); p.querySelector('.x').onclick = () => { o.photos.splice(k, 1); save(); keep(renderChecks); }; p.querySelector('.ed').onclick = () => EDP.editPhoto(o.photos[k].data, d => { o.photos[k].data = d; save(); keep(renderChecks); }); });
      const r = c.querySelector('.reset'); if (r) r.onclick = () => { delete o.text; save(); renderChecks(); };
      const d = c.querySelector('.del'); if (d) d.onclick = () => { if (confirm(t('deleteQuestion'))) { state.checks = state.checks.filter(x => x !== o); save(); renderChecks(); } };
    });
  }
  const keep = fn => { const y = window.scrollY; fn(); window.scrollTo(0, y); };
  $('#editToggle').onclick = () => { editMode = !editMode; $('#editToggle').textContent = editMode ? t('done') : t('spEditFields'); renderChecks(); };
  $('#addCheck').onclick = () => {
    const sec = prompt(t('spNewSection'), t('spCustom')); if (sec === null) return;
    const text = prompt(t('spNewRowName'), t('spNewRowDefault'));
    if (text && text.trim()) {
      const known = I18N.keyFor(sec.trim(), /^cs\d$/);
      state.checks.push({ id: Date.now(), text: text.trim(), ...(known ? { sectionKey: known } : sec.trim() && sec.trim() !== t('spCustom') ? { section: sec.trim() } : { sectionKey: 'spCustom' }), status: '', note: '', photos: [] });
      save(); renderChecks();
    }
  };

  /* ---------- Photo overview ---------- */
  const allPhotos = () => [...GROUPS().flatMap(g => state.groupPhotos[g.id].map(p => p.photo)), ...state.checks.flatMap(o => o.photos.map(p => p.data)), ...state.extra.map(p => p.photo)];
  function overviewItems() {
    const arr = [];
    GROUPS().forEach(g => state.groupPhotos[g.id].forEach(o => arr.push({ label: `${groupTitle(g)} · ${g.parts.join(', ')}`, photo: o.photo, obj: o, field: 'note' })));
    state.checks.forEach(o => o.photos.forEach(p => arr.push({ label: checkText(o), photo: p.data, obj: p, field: 'caption' })));
    state.extra.forEach(o => arr.push({ label: t('spExtraLabel'), photo: o.photo, obj: o, field: 'note', extra: true }));
    return arr;
  }
  function renderOverview() {
    const arr = overviewItems();
    $('#photoOverview').innerHTML = arr.length ? arr.map((x, i) => `<div class="photoCard" data-i="${i}"><div class="pc-img"><img src="${x.photo}" alt=""><button type="button" class="ed" title="${esc(t('drawEdit'))}">✏️</button></div><strong>${esc(x.label)}</strong><textarea rows="2" placeholder="${esc(t('spPhotoDesc'))}">${esc(x.obj[x.field])}</textarea>${x.extra ? `<button type="button" class="btn danger compact del">${esc(t('del'))}</button>` : ''}</div>`).join('') : `<p class="muted">${esc(t('spNoPhotos'))}</p>`;
    $$('#photoOverview .photoCard').forEach(c => {
      const x = arr[Number(c.dataset.i)];
      c.querySelector('textarea').oninput = e => { x.obj[x.field] = e.target.value; save(); };
      c.querySelector('.ed').onclick = () => EDP.editPhoto(x.photo, d => { if ('photo' in x.obj) x.obj.photo = d; else x.obj.data = d; save(); renderAll(); });
      const d = c.querySelector('.del'); if (d) d.onclick = () => { state.extra = state.extra.filter(o => o !== x.obj); save(); renderOverview(); };
    });
  }
  function renderExtraPick() { $('#extraPick').innerHTML = EDP.photoPicker('', 'extra-in'); EDP.bindPicker($('#extraPick'), async added => { state.extra.push(...added.map(p => ({ id: uid(), photo: p.data, note: '' }))); save(); renderOverview(); }); }

  /* ---------- PDF ---------- */
  function pdfBlob() {
    const title = t('tileSpaqueTitle') + ' – ' + Z().label, doc = new TinyPDF({ title });
    const C = { n: '#272e3b', a: '#14a9bb', i: '#17212b', g: '#5f6c78', l: '#d9e1e7', r: '#b42318', ok: '#1f7a3d' }, M = 15;
    let y = 0;
    const page = () => { EDP.pdfHeader(doc, title, logo); y = 34; };
    const ensure = h => { if (y + h > 278) { doc.addPage(); page(); } };
    const line = (k, v) => { const lines = doc.wrap(v || '—', 125, 9); ensure(Math.min(lines.length * 4 + 6, 60)); doc.text(k, M, y, 8, 'bold', C.g); lines.forEach(ln => { ensure(5); doc.text(ln, 68, y, 9, 'normal', C.i); y += 4; }); y += 4; };
    const heading = s => { ensure(18); y += 3; doc.text(s, M, y, 11, 'bold', C.n); y += 9; };
    const img = (data, maxH = 62) => { const j = EDP.jpegSync(data); if (!j) return; ensure(maxH + 4); try { y += doc.addJpegFit(j, M, y, 180, maxH) + 4; } catch (e) {} };
    page();
    doc.text('ISO 2859-1 · General Level II sampling', M, y, 8.5, 'normal', C.g); y += 8;
    FIELDS.forEach(([id, key]) => line(t(key), state[id]));
    if (imgSync[Z().map]) img(imgSync[Z().map], 90);
    heading(t('pdfParts'));
    GROUPS().forEach(g => {
      ensure(30); doc.text(groupTitle(g), M, y, 10, 'bold', C.a); y += 6;
      if (imgSync[g.image]) img(imgSync[g.image], GROUPS().length > 1 ? 70 : 120);
      g.parts.forEach(n => line(String(n), partName(n)));
      state.groupPhotos[g.id].forEach((o, i) => { ensure(12); doc.text(t('spSitePhoto', { n: i + 1 }), M, y, 8, 'bold', C.g); y += 5; img(o.photo); if (o.note) line(t('pdfPhotoRemark'), o.note); });
      y += 3;
    });
    heading(t('pdfChecklist'));
    /* Table like the paper report: ID · inspection point · sampling · R1…Rn (✓ / ✗ / –), max 10–11 row columns per table */
    const ids = numbering(), n = Z().rows, chunks = [];
    for (let i = 0; i < n; i += 10) chunks.push([i, Math.min(n, i + 10)]);
    if (chunks.length > 1 && chunks[chunks.length - 1][1] - chunks[chunks.length - 1][0] === 1) { chunks.pop(); chunks[chunks.length - 1][1] = n; }
    const mark = (v, cx, cy, o) => {
      if (v === 'ok') { doc.line(cx - 1.6, cy, cx - .4, cy + 1.3, C.ok, .55); doc.line(cx - .4, cy + 1.3, cx + 1.8, cy - 1.5, C.ok, .55); }
      else if (v === '-') doc.line(cx - 1.3, cy, cx + 1.3, cy, C.g, .5);
      else if (v) doc.text(v, cx, cy + 1.3, 8, 'bold', o && needed(o) && !isOk(o) ? C.r : C.ok, 'center');
    };
    chunks.forEach(([r0, r1]) => {
      const cols = r1 - r0, wId = 10, wSmp = 15, wR = Math.min(9, 80 / cols), wTxt = 180 - wId - wSmp - wR * cols;
      const head = () => {
        ensure(20); doc.rect(M, y, 180, 9, '#173f4a');
        doc.text('ID', M + wId / 2, y + 5.8, 7.5, 'bold', '#ffffff', 'center'); doc.text('Inspection point', M + wId + 2, y + 5.8, 7.5, 'bold', '#ffffff');
        doc.text('ISO 2859-1', M + wId + wTxt + wSmp / 2, y + 5.8, 6.5, 'bold', '#ffffff', 'center');
        for (let k = 0; k < cols; k++) doc.text('R' + (r0 + k + 1), M + wId + wTxt + wSmp + wR * k + wR / 2, y + 5.8, 7, 'bold', '#ffffff', 'center');
        y += 9;
      };
      head(); let sec = null, si = 0;
      state.checks.forEach(o => {
        const s2 = checkSection(o);
        if (s2 !== sec) {
          sec = s2; si++; if (y + 14 > 278) { doc.addPage(); page(); head(); }
          doc.rect(M, y, 180, 6, '#c8e6ec'); doc.text(String(si), M + wId / 2, y + 4.2, 8, 'bold', C.n, 'center'); doc.text(s2, M + wId + 2, y + 4.2, 8, 'bold', C.n); y += 6;
        }
        const q = sampleOf(o), txt = checkText(o) + (q ? ` – ${q[1]} pcs` : ''), lines = doc.wrap(txt, wTxt - 3, 7.5), h = Math.max(6, lines.length * 3.4 + 2.6);
        if (y + h > 278) { doc.addPage(); page(); head(); }
        doc.rect(M, y, 180, h, o.status === 'NOK' ? '#fdecec' : null, C.l, .2);
        doc.text(ids.get(o), M + wId / 2, y + h / 2 + 1.2, 7.5, 'normal', C.i, 'center');
        lines.forEach((ln, k) => doc.text(ln, M + wId + 2, y + 3.9 + k * 3.4, 7.5, 'normal', C.i));
        if (q && q[0]) doc.text(String(q[0]), M + wId + wTxt + wSmp / 2, y + h / 2 + 1.2, 7.5, 'normal', C.i, 'center');
        let x = M + wId; doc.line(x, y, x, y + h, C.l, .2); x += wTxt; doc.line(x, y, x, y + h, C.l, .2); x += wSmp; doc.line(x, y, x, y + h, C.l, .2);
        for (let k = 0; k < cols; k++) { mark(o.rows[r0 + k], x + wR / 2, y + h / 2, o); x += wR; doc.line(x, y, x, y + h, C.l, .2); }
        y += h;
      });
      y += 6;
    });
    ensure(10); mark('ok', M + 2, y); doc.text('OK', M + 5, y + 1.2, 8, 'normal', C.g); mark('-', M + 18, y); doc.text('Not applicable', M + 21, y + 1.2, 8, 'normal', C.g);
    doc.text('80', M + 52, y + 1.3, 8, 'bold', C.ok, 'center'); doc.text(t('spLegendCount'), M + 56, y + 1.2, 8, 'normal', C.g); y += 8;

    /* Details: remarks and photos per check */
    const detail = state.checks.filter(o => o.note || o.photos.length || o.status === 'NOK');
    if (detail.length) {
      heading(t('spDetails'));
      detail.forEach(o => {
        const lbl = doc.wrap(ids.get(o) + '  ' + checkText(o), 140, 9);
        ensure(lbl.length * 4 + 12);
        doc.line(M, y - 4, 195, y - 4, C.l, .25);
        lbl.forEach((ln, k) => doc.text(ln, M, y + k * 4, 9, 'bold', C.i));
        doc.text(o.status ? t('st_' + o.status) : t('notChecked'), 195, y, 9, 'bold', o.status === 'NOK' ? C.r : o.status ? C.ok : C.g, 'right');
        y += Math.max(8, lbl.length * 4 + 4);
        if (sampleOf(o)) { doc.text(sampleText(o), M, y - 2, 8, 'normal', C.g); y += 4; }
        if (needed(o)) { doc.text(totalText(o), M, y - 2, 8, 'bold', isOk(o) ? C.ok : C.r); y += 4; }
        if (o.note) line(t('spRemark'), o.note);
        o.photos.forEach(p => { img(p.data); if (p.caption) line(t('photo'), p.caption); });
      });
    }
    if (state.observations) { heading(t('pdfObservations')); line(t('spObservations'), state.observations); }
    if (state.extra.length) {
      heading(t('pdfPhotoOverview'));
      state.extra.forEach(o => { ensure(12); doc.text(t('spExtraLabel'), M, y, 8, 'bold', C.g); y += 5; img(o.photo); if (o.note) line(t('pdfPhotoRemark'), o.note); });
    }
    EDP.pdfFooter(doc);
    return doc.output();
  }
  const pdfName = () => EDP.safeName(`SPAQUE_Inspection_Report_${Z().label.replace(/\s+/g, '')}_${(state.date || today()).replace(/-/g, '')}.pdf`);
  function makePdf() {
    if (!(state.project || '').trim()) {
      toast(t('projectRequired'), 3500); selectTab('info');
      const f = $('#projectField'); if (f) { f.classList.add('invalid'); f.focus(); }
      return null;
    }
    try { return pdfBlob(); } catch (e) { console.error(e); toast(t('pdfFailed')); return null; }
  }
  $('#pdfBtn').onclick = () => { const b = makePdf(); if (b) EDP.download(b, pdfName()); };
  $('#shareBtn').onclick = () => { const b = makePdf(); if (b) EDP.deliver(b, pdfName(), t('tileSpaqueTitle') + ' – ' + Z().label).catch(e => { if (e && e.name !== 'AbortError') EDP.download(b, pdfName()); else toast(t('sharingCancelled')); }); };
  $('#resetBtn').onclick = () => {
    if (!confirm(t('spConfirmNew'))) return;
    FIELDS.forEach(([id]) => delete state[id]); delete state.observations;
    GROUPS().forEach(g => state.groupPhotos[g.id] = []); state.extra = [];
    state.checks.forEach(o => { o.status = ''; o.note = ''; o.photos = []; o.rows = []; delete o.manual; delete o.mode; });
    prepare(state); if (me && me.full_name) state.inspector = me.full_name;
    save(); renderAll();
  };

  function renderAll() {
    if (!zid) { showZones(); return; }
    renderInfo(); renderParts(); renderChecks(); renderOverview(); renderExtraPick(); $('#editToggle').textContent = editMode ? t('done') : t('spEditFields');
  }
  I18N.onChange(renderAll);
  EDP.initShell();
  (async () => {
    await migrateOld();
    const h = location.hash.slice(1);
    if (ZONES[h]) openZone(h); else showZones();
  })();
  EDPAuth.require().then(p => { me = p; if (zid && p && p.full_name && !state.inspector) { state.inspector = p.full_name; save(); renderInfo(); } });
})();
