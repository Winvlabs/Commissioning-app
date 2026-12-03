/* EDP Reports - online draft sync (Supabase).
   A report in progress is saved per account, so it can be prepared on the computer and finished on the phone (or the other way round).
   Photos go to the private storage bucket "draft-photos" (one file per photo, uploaded once); the report data to the table "drafts".
   Only the owner can read or write their own drafts (RLS). */
(function (global) {
  'use strict';
  const EDP = global.EDP, A = global.EDPAuth, t = (k, v) => global.I18N.t(k, v);
  const BUCKET = 'draft-photos', PUSH_DELAY = 2500;
  const watchers = {}, timers = {};
  let uid = null;
  const device = () => { const u = navigator.userAgent; return /Android/i.test(u) ? 'Android' : /iPhone|iPad/i.test(u) ? 'iPhone/iPad' : /Windows/i.test(u) ? 'Windows' : /Mac/i.test(u) ? 'Mac' : 'Computer'; };
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const metaKey = () => 'edp-cloud-meta-' + uid, upKey = () => 'edp-cloud-up-' + uid;
  const meta = k => lsGet(metaKey())[k] || {};
  const setMeta = (k, m) => { const all = lsGet(metaKey()); all[k] = Object.assign(all[k] || {}, m); lsSet(metaKey(), all); };

  /* ---------- status in the header ---------- */
  let statusEl = null;
  function status(kind) {
    if (!statusEl) {
      const host = document.querySelector('header.app .titles'); if (!host) return;
      statusEl = document.createElement('small'); statusEl.className = 'cloud-status'; host.appendChild(statusEl);
    }
    statusEl.dataset.kind = kind;
    statusEl.textContent = { ok: '☁️ ' + t('cloudOk'), busy: '☁️ ' + t('cloudBusy'), offline: '☁️ ' + t('cloudOffline'), error: '☁️ ' + t('cloudError') }[kind] || '';
  }

  async function sess() { const s = await A.session(); if (!s || !s.user) throw new Error('not signed in'); uid = s.user.id; return s; }
  async function api(path, opts = {}) {
    const s = await sess();
    const res = await fetch(A.CONFIG.url + path, { method: opts.method || 'GET', headers: { apikey: A.CONFIG.key, Authorization: 'Bearer ' + s.access_token, ...(opts.headers || {}) }, body: opts.body });
    if (!res.ok) { const e = new Error('HTTP ' + res.status); e.status = res.status; throw e; }
    return res;
  }

  /* ---------- photos: data URL <-> "sbimg:<hash>" ---------- */
  async function hashOf(str) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return [...new Uint8Array(buf)].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const isImg = v => typeof v === 'string' && v.startsWith('data:image/');
  async function dataToBlob(d) { return (await fetch(d)).blob(); }
  const blobToData = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  async function strip(obj, uploads) {
    if (isImg(obj)) { const h = await hashOf(obj); uploads.set(h, obj); return 'sbimg:' + h; }
    if (Array.isArray(obj)) { const out = []; for (const x of obj) out.push(await strip(x, uploads)); return out; }
    if (obj && typeof obj === 'object') { const out = {}; for (const [k, v] of Object.entries(obj)) out[k] = await strip(v, uploads); return out; }
    return obj;
  }
  async function upload(uploads) {
    const done = new Set(lsGet(upKey()).list || []);
    for (const [h, d] of uploads) {
      if (done.has(h)) continue;
      const blob = await dataToBlob(d);
      await api(`/storage/v1/object/${BUCKET}/${uid}/${h}.jpg`, { method: 'POST', headers: { 'Content-Type': blob.type || 'image/jpeg', 'x-upsert': 'true' }, body: blob });
      done.add(h); lsSet(upKey(), { list: [...done] });
    }
  }
  async function dress(obj, cache = new Map()) {
    if (typeof obj === 'string' && obj.startsWith('sbimg:')) {
      const h = obj.slice(6); if (cache.has(h)) return cache.get(h);
      const res = await api(`/storage/v1/object/authenticated/${BUCKET}/${uid}/${h}.jpg`);
      const d = await blobToData(await res.blob()); cache.set(h, d);
      const done = new Set(lsGet(upKey()).list || []); done.add(h); done.add(await hashOf(d)); lsSet(upKey(), { list: [...done] });
      return d;
    }
    if (Array.isArray(obj)) { const out = []; for (const x of obj) out.push(await dress(x, cache)); return out; }
    if (obj && typeof obj === 'object') { const out = {}; for (const [k, v] of Object.entries(obj)) out[k] = await dress(v, cache); return out; }
    return obj;
  }

  /* ---------- push / pull ---------- */
  async function push(key) {
    const w = watchers[key]; if (!w) return;
    if (!navigator.onLine) { status('offline'); return; }
    status('busy');
    try {
      const uploads = new Map(), data = await strip(w.get(), uploads);
      await upload(uploads);
      const res = await api('/rest/v1/drafts?on_conflict=user_id,draft_key', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify({ draft_key: key, data, device: device() }) });
      const row = (await res.json())[0];
      setMeta(key, { base: row.updated_at, dirty: false });
      status('ok');
    } catch (e) { console.warn('cloud push', e); status(navigator.onLine ? 'error' : 'offline'); }
  }
  function changed(key) {
    if (!watchers[key] || watchers[key].applying) return;
    setMeta(key, { dirty: true });
    clearTimeout(timers[key]); timers[key] = setTimeout(() => push(key), PUSH_DELAY);
  }
  const busy = {};
  function pull(key) {
    /* one pull at a time per report (focus + online events can fire together) */
    if (!busy[key]) busy[key] = doPull(key).finally(() => { delete busy[key]; });
    return busy[key];
  }
  async function doPull(key) {
    const w = watchers[key]; if (!w) return;
    if (!navigator.onLine) { status('offline'); return; }
    try {
      await sess();
      const rows = await (await api(`/rest/v1/drafts?select=updated_at,device&draft_key=eq.${encodeURIComponent(key)}`)).json();
      const m = meta(key), remote = rows[0];
      if (!remote) { if (m.dirty || !m.base) await push(key); else status('ok'); return; }
      const newer = !m.base || new Date(remote.updated_at) > new Date(m.base);
      if (!newer) { if (m.dirty) await push(key); else status('ok'); return; }
      if (m.dirty && m.base) {
        const take = await choose(remote);
        if (!take) { await push(key); return; }
      }
      status('busy');
      const row = (await (await api(`/rest/v1/drafts?select=data,updated_at&draft_key=eq.${encodeURIComponent(key)}`)).json())[0];
      const data = await dress(row.data);
      w.applying = true;
      try { await w.apply(data); } finally { w.applying = false; }
      setMeta(key, { base: row.updated_at, dirty: false });
      status('ok');
      if (m.base) EDP.toast(t('cloudUpdated', { d: remote.device || '?' }), 3500);
    } catch (e) { console.warn('cloud pull', e); status(navigator.onLine ? 'error' : 'offline'); }
  }
  /* both devices changed the same report: ask which version to keep */
  function choose(remote) {
    return new Promise(resolve => {
      const when = new Date(remote.updated_at).toLocaleString(global.I18N.lang, { dateStyle: 'short', timeStyle: 'short' });
      const m = document.createElement('div'); m.className = 'modal';
      m.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true"><h2>☁️ ${EDP.esc(t('cloudConflictTitle'))}</h2>
        <p>${EDP.esc(t('cloudConflictText', { d: remote.device || '?', w: when }))}</p>
        <button type="button" class="primary full" data-c="remote">${EDP.esc(t('cloudUseRemote', { d: remote.device || '?' }))}</button>
        <button type="button" class="secondary full" data-c="local">${EDP.esc(t('cloudKeepLocal'))}</button></div>`;
      document.body.appendChild(m);
      m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { m.remove(); resolve(b.dataset.c === 'remote'); });
    });
  }

  /* A module registers its open report: get() returns the state, apply(data) loads a newer version from another device. */
  function watch(key, { get, apply }) {
    Object.keys(watchers).forEach(k => { if (k !== key && watchers[k].single) delete watchers[k]; });
    watchers[key] = { get, apply, single: true };
    /* wait until signed in (the login screen may still be open) */
    return (async () => { for (let i = 0; i < 400; i++) { if (!watchers[key]) return; const s = await A.session().catch(() => null); if (s && s.user) return pull(key); await new Promise(r => setTimeout(r, 1500)); } })();
  }
  function unwatch(key) { if (watchers[key]) { clearTimeout(timers[key]); if (meta(key).dirty) push(key); delete watchers[key]; } }

  /* every local save of a watched report is also sent online (debounced) */
  const wrap = name => { const orig = EDP[name]; EDP[name] = function (key, ...rest) { const r = orig.call(this, key, ...rest); if (watchers[key]) changed(key); return r; }; };
  wrap('bigSave'); wrap('safeSave');
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') Object.keys(watchers).forEach(pull);
    else Object.keys(watchers).forEach(k => { if (meta(k).dirty) { clearTimeout(timers[k]); push(k); } });
  });
  global.addEventListener('online', () => Object.keys(watchers).forEach(pull));
  global.addEventListener('offline', () => status('offline'));

  global.EDPCloud = { watch, unwatch, push, pull };
})(window);
