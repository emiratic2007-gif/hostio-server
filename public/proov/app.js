/* Proov, product by Hostio */
(() => {
'use strict';

// Touch devices (phones, tablets): finger-sized targets, no automatic keyboard, maps that let the page scroll.
const TOUCH = matchMedia('(pointer: coarse)').matches || /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (TOUCH) document.documentElement.classList.add('touch');
if (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
  const vp = document.querySelector('meta[name=viewport]');
  if (vp && !/maximum-scale/.test(vp.content)) vp.content += ',maximum-scale=1';
}
const CFG = { url: 'https://agfaoeszwcxodafhifdu.supabase.co', key: 'sb_publishable_wdKtoCjemI6MA_vQcn90lA_Bza5ZD0x' };
// "Remember me": the session lives in localStorage (stays signed in) or, if unticked, in sessionStorage (ends when the browser closes).
const REM_KEY = 'proov-remember';
const remembered = () => { try { return localStorage.getItem(REM_KEY) !== '0'; } catch (_) { return true; } };
const setRemember = on => { try { localStorage.setItem(REM_KEY, on ? '1' : '0'); } catch (_) { /* ignore */ } };
const authStore = {
  getItem: k => { try { return localStorage.getItem(k) ?? sessionStorage.getItem(k); } catch (_) { return null; } },
  setItem: (k, v) => { try { const keep = remembered(); (keep ? localStorage : sessionStorage).setItem(k, v); (keep ? sessionStorage : localStorage).removeItem(k); } catch (_) { /* ignore */ } },
  removeItem: k => { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (_) { /* ignore */ } }
};
const sb = window.supabase.createClient(CFG.url, CFG.key, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'proov-auth', storage: authStore, detectSessionInUrl: false }
});
const app = document.getElementById('app');
const HOME_HOST = 'proovsite.com';
// Old addresses: hostio.ba/proov/ and proov.hostio.ba. Both still load the app, which moves each user here.
const ON_OLD_HOST = /(^|\.)hostio\.ba$/.test(location.hostname);
const BASE = (ON_OLD_HOST || /(^|\.)proovsite\.com$/.test(location.hostname)) ? 'https://' + HOME_HOST + '/' : location.origin + '/proov/';
const VERIFY_SINCE = Date.parse('2026-12-09T13:00:00Z'); // accounts created before this were set up without e-mail confirmation
const D = window.PROOV_I18N;

/* ================= i18n ================= */
const LANGS = [['bs', 'Bosanski', 'sr-Latn-BA'], ['en', 'English', 'en-GB'], ['de', 'Deutsch', 'de-DE'], ['fr', 'Français', 'fr-FR'], ['it', 'Italiano', 'it-IT']];
let LANG = (() => {
  const s = localStorage.getItem('proov-lang'); if (s && D[s]) return s;
  const n = (navigator.language || '').slice(0, 2).toLowerCase();
  if (['hr', 'sr', 'sh', 'cn'].includes(n)) return 'bs';
  return D[n] ? n : 'bs';
})();
// Static marketing pages (/de/, /en/, ...) arrive pre-rendered in their own language; the app only brings them to life.
const STATIC_PAGE = document.documentElement.hasAttribute('data-lp');
if (STATIC_PAGE && D[document.documentElement.lang]) { LANG = document.documentElement.lang; try { localStorage.setItem('proov-lang', LANG); } catch (_) { /* ignore */ } }
document.documentElement.lang = LANG;
const loc = () => LANGS.find(l => l[0] === LANG)[2];
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (_, x) => (v && v[x] != null) ? v[x] : '');
const entry = k => (D[LANG] && D[LANG][k] != null) ? D[LANG][k] : D.bs[k];
function tr(k, v) { const e = entry(k); if (e == null) return k; return fill(typeof e === 'object' ? e.other : e, v); }
function trn(k, n, v) {
  const e = entry(k); if (e == null) return k;
  if (typeof e === 'string') return fill(e, Object.assign({ n }, v));
  const c = new Intl.PluralRules(loc()).select(n);
  return fill(e[c] != null ? e[c] : e.other, Object.assign({ n }, v));
}
const dict = k => (D[LANG] && D[LANG][k]) || D.bs[k];

/* ================= helpers ================= */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAY = 864e5;
const pad = n => String(n).padStart(2, '0');
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const pd = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const isoD = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const fmt = o => new Intl.DateTimeFormat(loc(), o);
const fDay = s => fmt({ day: 'numeric', month: 'numeric' }).format(pd(s));
const fDate = s => fmt({ day: 'numeric', month: 'numeric', year: 'numeric' }).format(pd(s));
const fT = ts => fmt({ hour: '2-digit', minute: '2-digit' }).format(new Date(ts));
const fDT = ts => { if (!ts) return '—'; const d = new Date(ts), t = today0(); if (sameDay(d, t)) return tr('todayAt', { t: fT(ts) }); if (sameDay(d, addD(t, -1))) return tr('yesterdayAt', { t: fT(ts) }); return tr('dateAt', { d: fDay(isoD(d)), t: fT(ts) }); };
const fFull = ts => fmt({ day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(ts));
const longDate = d => cap(fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(d));
const dayHead = d => cap(fmt({ weekday: 'short', day: 'numeric' }).format(d));
const dur = ts => { const m = Math.max(1, Math.round((Date.now() - new Date(ts)) / 6e4)); if (m < 60) return trn('durMin', m); const h = Math.floor(m / 60); return h < 24 ? trn('durH', h) : trn('durD', Math.floor(h / 24)); };
const initials = s => String(s || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const parts = () => location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
const go = h => { if (location.hash === h) render(); else location.hash = h; };

/* ================= icons & brand ================= */
const I = {
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.9 3.8M6.6 6.6A17.3 17.3 0 0 0 2 12s3.6 7 10 7a9.8 9.8 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18"/>',
  alert: '<path d="M10.3 3.9 1.8 18.2A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
  grid: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17"/>',
  team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
  back: '<path d="M15 18l-6-6 6-6"/>', next: '<path d="M9 6l6 6-6 6"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  firm: '<path d="M4 21V5l8-3v19M12 9h8v12M4 21h17M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/>',
  house: '<path d="M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-5h4v5"/>',
  insp: '<path d="M9 4h6v3H9zM9 5H6v16h12V5h-3"/><path d="M9 13l2 2 4-4"/>',
  euro: '<path d="M17 6.5A7 7 0 1 0 17 17.5M4 10h9M4 14h9"/>',
  hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  nosig: '<path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5.5 12a10 10 0 0 1 13 0"/><path d="M9 15.5a5 5 0 0 1 6 0"/><path d="M3 3l18 18"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  dash: '<path d="M4 19V5M4 19h16"/><path d="M8 15l3-4 3 2 5-6"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  nav: '<path d="M3.5 11L20.5 3.5 13 20.5l-2-7.5z"/>',
  target: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 20h14"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  call: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  badge: '<circle cx="12" cy="9" r="5"/><path d="M8.5 13.5L7 21l5-2.5 5 2.5-1.5-7.5"/>',
  shirt: '<path d="M8 3l-5 3 2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0z"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
  camoff: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><path d="M3 3l18 18"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M8 9v6M11 9v6M14 9v6M17 9v6"/>'
};
const ic = (n, s = 20, w = 1.8) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;
/* Logo mark: a viewfinder frame around a check. Photo proof in one sign. */
const MARK = (s = 28, dk = false) => `<svg class="mark" aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="${dk ? '#1B3A2A' : '#0E2419'}"/><path class="mk-c" d="M8.5 12.5v-4h4M19.5 8.5h4v4M23.5 19.5v4h-4M12.5 23.5h-4v-4" fill="none" stroke="#7ED957" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path class="mk-k" d="M12 16.3l2.9 2.9 5.3-5.8" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const LOGO = (s = 26, dk = false) => `${MARK(Math.round(s * 1.08), dk)}<span class="lw">proov</span>`;
const BYH = dk => `<a class="byh ${dk ? 'dk' : ''}" href="https://hostio.ba/" target="_blank" rel="noopener">${tr('productBy')} <b>hostio<i>.</i></b></a>`;
const WA = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.6-.1 1.2z"/></svg>';
/* Proov Intelligence mark: a lens aperture. It "looks" at the photo, in the brand's viewfinder language. */
const IRIS = (() => {
  const R = 10, r = 4.3, c = 12, V = [...Array(6)].map((_, i) => { const a = (i * 60 - 90) * Math.PI / 180; return [c + r * Math.cos(a), c + r * Math.sin(a)]; });
  let d = '';
  for (let i = 0; i < 6; i++) {
    const [x, y] = V[i], [x2, y2] = V[(i + 1) % 6]; let dx = x2 - x, dy = y2 - y; const l = Math.hypot(dx, dy); dx /= l; dy /= l;
    const px = x - c, py = y - c, b = px * dx + py * dy, t = b + Math.sqrt(b * b - (px * px + py * py - R * R));
    d += `M${(x - dx * t).toFixed(2)} ${(y - dy * t).toFixed(2)}L${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
})();
let irc = 0;
const INTEL = (s = 20, cls = '') => { const id = 'irg' + (++irc); return `<svg class="iris ${cls}" aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24"><defs><linearGradient id="${id}" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7ED957"/><stop offset=".55" stop-color="#3CC8D8"/><stop offset="1" stop-color="#8E7BF2"/></linearGradient></defs><circle cx="12" cy="12" r="10.2" fill="none" stroke="url(#${id})" stroke-width="1.7"/><g class="ib"><path d="${IRIS}" fill="none" stroke="url(#${id})" stroke-width="1.5" stroke-linecap="round"/></g><circle class="ic0" cx="12" cy="12" r="1.5" fill="url(#${id})"/></svg>`; };
const INTEL_FEATS = [['tr', 'globe', 1], ['q', 'cam', 1], ['chk', 'list', 0], ['ocr', 'scan', 0], ['sum', 'file', 0], ['risk', 'clock', 0]];
const intelF = k => dict('intel')[k];
const langSel = (cls = '') => `<label class="langsel ${cls}">${ic('globe', 16)}<span class="lcode" aria-hidden="true">${LANG.toUpperCase()}</span><select data-act="lang" aria-label="${esc(tr('language'))}">${LANGS.map(([k, n]) => `<option value="${k}" ${k === LANG ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;

/* ================= data ================= */
const IND_KEYS = ['so', 'el', 'vo', 'kl', 'ke', 'fa', 'gr', 'ot'];
const indName = k => (dict('ind')[k]) || k || '';
const STARTER = [
  { k: 'el', ind: ['el'] }, { k: 'vo', ind: ['vo', 'gr'] }, { k: 'kl', ind: ['kl'] }, { k: 'ks', ind: ['kl'] },
  { k: 'kp', ind: ['ke', 'gr'] }, { k: 'fa', ind: ['fa', 'gr'] }, { k: 'ad', ind: ['gr'] }, { k: 'op', ind: ['*'] },
  // Solar (PV): ten ready-made templates, all selected when a company picks solar at sign-up.
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => ({ k: 's' + i, ind: ['so'] }))
];
const starter = k => dict('starter')[k];
/* Which earlier tasks (by index) must be done first, per starter template. */
const STARTER_ORDER = {
  s2: { 1: [0], 2: [1], 3: [2], 4: [3], 5: [2], 6: [3, 4, 5] },
  s3: { 1: [0], 2: [1], 3: [2], 4: [3], 5: [3], 6: [4, 5] },
  s4: { 1: [0], 4: [1, 3], 5: [4] },
  s5: { 2: [0], 4: [0], 5: [2, 3] },
  s6: { 1: [0], 3: [1], 4: [3], 5: [4] },
  s7: { 4: [2], 5: [4] },
  s8: { 4: [1, 2, 3], 5: [4], 6: [5] },
  s9: { 1: [0] },
  s10: { 3: [2], 4: [3], 5: [4] }
};
const ST = { planned: ['st_planned', 'plan'], in_progress: ['st_progress', 'prog'], review: ['st_review', 'rev'], rework: ['st_rework', 'rew'], completed: ['st_done', 'done'] };
const errMsg = e => {
  const m = String((e && (e.message || e.error)) || e || ''), E = dict('err');
  for (const k in E) if (m.includes(k)) return E[k];
  if (/check constraint/i.test(m)) return E.check; if (/fetch|network/i.test(m)) return E.network; return E.generic;
};
const U = k => Object.assign(new Error(tr(k)), { user: true });

/* ================= state ================= */
const S = { session: null, me: null, org: null, teams: [], members: [], invites: {}, templates: [], projects: [], tasks: [], events: [], queue: [], pm: [], profiles: {}, sessions: [], loaded: false, booting: true };
const ui = { last: null, wiz: null, filter: 'all', tf: 'all', tfp: null, rv: null, ptab: 'active', week: 0, rejecting: null, draft: null, tpl: null, tplKey: null };
let tasksBy = {};
const isMgr = () => !!S.me && (S.me.role === 'owner' || S.me.role === 'manager');
const P = id => S.projects.find(p => p.id === id);
const teamName = id => { const t = S.teams.find(x => x.id === id); return t ? t.name : tr('noTeam'); };
const apvOf = t => { if (!t || t.status !== 'done') return null; if (t.approved_at) return { at: t.approved_at, by: t.approved_by }; const p = S.projects.find(x => x.id === t.project_id); return p && p.status === 'completed' ? { at: p.approved_at, by: p.approved_by } : null; };
const apvLine = (t, cls = '') => { const a = apvOf(t); return a ? `<div class="apv ${cls}">${ic('check', 14, 3)}<span>${esc(a.by ? tr('approvedByN', { n: memName(a.by) }) : tr('tl_approved'))}${a.at ? ', ' + fDT(a.at) : ''}</span></div>` : ''; };
const memName = id => { const m = S.members.find(x => x.id === id); return m ? (m.erased_at ? tr('erasedMember') : m.name) : ''; };
const M = id => S.members.find(x => x.id === id);
const mySess = pid => S.me && S.sessions.find(s => s.project_id === pid && s.member_id === S.me.id && !s.ended_at);
const sessMs = s => Math.max(0, (s.ended_at ? new Date(s.ended_at) : Date.now()) - new Date(s.started_at));
const fDur = ms => { const m = Math.max(0, Math.round(ms / 6e4)), h = Math.floor(m / 60); return h ? tr('durHM', { h, m: m % 60 }) : trn('durMin', m); };
function applyQueuedSessions() {
  if (!S.me) return;
  S.queue.filter(i => i.kind === 'start' || i.kind === 'stop').sort((a, b) => a.createdAt - b.createdAt).forEach(i => {
    const at = new Date(i.createdAt).toISOString(), open = S.sessions.find(x => x.project_id === i.projectId && x.member_id === S.me.id && !x.ended_at);
    if (i.kind === 'start' && !open) { S.sessions.filter(x => x.member_id === S.me.id && !x.ended_at).forEach(x => { x.ended_at = at; }); S.sessions.unshift({ id: 'q-' + i.id, project_id: i.projectId, member_id: S.me.id, org_id: i.orgId, started_at: at, ended_at: null, local: true }); }
    if (i.kind === 'stop' && open) open.ended_at = at;
  });
}
const pmOf = pid => S.pm.filter(x => x.project_id === pid).map(x => x.member_id);
const assignLabel = p => { const ids = pmOf(p.id); if (!ids.length) return teamName(p.team_id); const ns = ids.map(memName).filter(Boolean).map(n => n.split(' ')[0]); return ns.length > 3 ? ns.slice(0, 2).join(', ') + ' +' + (ns.length - 2) : ns.join(', '); };
const memProjects = m => S.projects.filter(p => pmOf(p.id).includes(m.id) || (p.team_id && p.team_id === m.team_id && !pmOf(p.id).length));
const roleName = m => m.role === 'owner' ? tr('r_owner') : m.role === 'manager' ? tr('r_manager') : tr('worker');
const tasksOf = pid => tasksBy[pid] || [];
/* A project is made of sections, one per template added to it. Tasks keep their section. */
const secsOf = pid => (S.sections || []).filter(x => x.project_id === pid).sort((a, b) => a.position - b.position);
function groupTasks(pid, list) {
  const by = {}; list.forEach(t => { const k = t.section_id || '_'; (by[k] = by[k] || []).push(t); });
  const out = secsOf(pid).filter(x => by[x.id]).map(x => ({ s: x, ts: by[x.id] }));
  if (by._) out.push({ s: null, ts: by._ });
  return out;
}
// Tasks that must be done before this one and are not done yet (a photo waiting to upload counts as done).
const waitingFor = t => (t.blocked_by || []).map(id => S.tasks.find(x => x.id === id)).filter(b => b && tStatus(b) !== 'done' && tStatus(b) !== 'pending');
const taskNames = (pid, l) => l.map(b => xt(pid, b.title)).join(', ');
/* ---------- who works on what: several people per task ---------- */
const peopleOf = t => (t.assignees && t.assignees.length ? t.assignees : t.assignee_id ? [t.assignee_id] : []);
const isMine = t => !!(S.me && peopleOf(t).includes(S.me.id));
const isOthers = t => !!(S.me && !isMgr() && peopleOf(t).length && !peopleOf(t).includes(S.me.id));
const assignables = () => S.members.filter(m => m.active && !m.erased_at).sort((a, b) => (a.role === 'worker' ? 0 : 1) - (b.role === 'worker' ? 0 : 1) || a.name.localeCompare(b.name));
const namesOf = ids => ids.map(memName).join(', ');
const avStack = (ids, s = 24, max = 4) => ids.length ? `<span class="pst">${ids.slice(0, max).map(id => AV(M(id) || { name: memName(id) }, s)).join('')}${ids.length > max ? `<span class="pmore" style="--s:${s}px">+${ids.length - max}</span>` : ''}</span>` : '';
// A button that shows who works on a task or part; opens the picker
function peopleBtn(attrs, ids, mixed, label) {
  const text = mixed ? tr('mixedPeople') : ids.length ? namesOf(ids) : tr('unassigned');
  return `<button type="button" class="pbtn ${ids.length || mixed ? 'set' : ''}" ${attrs} aria-label="${esc(label + ': ' + text)}">${ids.length ? avStack(ids, 22, 3) : ic('user', 15, 2)}<span class="tx">${esc(text)}</span>${ic('down', 15, 2)}</button>`;
}
function peoplePickerDlg(pid, taskIds, title) {
  const ts = S.tasks.filter(t => taskIds.includes(t.id)), sets = ts.map(peopleOf), union = [...new Set(sets.flat())];
  const same = sets.every(x => x.length === sets[0].length && x.every(id => sets[0].includes(id)));
  ui.pp = { pid, tasks: taskIds };
  modal(`<form class="dlg pp" data-form="people" novalidate><h2>${esc(tr('whoWorks'))}</h2><p class="sub mut">${esc(title)}</p>
    ${!same ? `<p class="banner b-amber xs">${ic('info', 16, 2)}<span>${esc(tr('peopleMixedNote'))}</span></p>` : ''}
    <div class="pplist">${assignables().map(m => `<label class="ppi"><input type="checkbox" name="m" value="${m.id}" ${union.includes(m.id) ? 'checked' : ''}>${AV(m, 34)}<span class="grow"><b>${esc(m.name)}</b><span class="xs mut">${esc([m.position, m.team_id ? teamName(m.team_id) : '', m.role !== 'worker' ? tr('r_' + m.role) : ''].filter(Boolean).join(' · '))}</span></span><span class="ppc">${ic('check', 16, 3)}</span></label>`).join('')}</div>
    <p class="xs mut">${esc(tr('peopleHint'))}</p>
    <div class="err" role="alert"></div><div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('cancel')}</button><button class="btn btn-p" type="submit">${tr('save')}</button></div></form>`);
}
// Overview: every person on the project and the parts they work on
function crewBoard(p, open) {
  const ts = tasksOf(p.id); if (!ts.length) return '';
  const by = {}, free = ts.filter(t => !peopleOf(t).length);
  ts.forEach(t => peopleOf(t).forEach(id => { (by[id] = by[id] || []).push(t); }));
  const ids = Object.keys(by).sort((a, b) => memName(a).localeCompare(memName(b)));
  if (!ids.length) return isMgr() ? `<p class="crewe xs mut">${ic('team', 15, 2)} ${esc(tr('crewEmpty'))}</p>` : '';
  const secName = id => { const x = (S.sections || []).find(z => z.id === id); return x ? xt(p.id, x.name) : tr('otherTasks'); };
  const row = id => {
    const list = by[id], parts = {}; list.forEach(t => { const k = t.section_id || '_'; (parts[k] = parts[k] || []).push(t); });
    const me = S.me && id === S.me.id;
    return `<li class="${me ? 'me' : ''}">${AV(M(id) || { name: memName(id) }, 34)}<div class="grow"><b>${esc(memName(id))}${me ? ` <span class="you">${esc(tr('you'))}</span>` : ''}</b>
      <span class="parts">${Object.entries(parts).map(([k, l]) => { const d = l.filter(t => t.status === 'done').length, whole = k !== '_' && ts.filter(t => t.section_id === k).every(t => l.includes(t)); return `<span class="part ${d === l.length ? 'done' : ''}">${esc(k === '_' ? tr('otherTasks') : secName(k))}${whole ? '' : ` · ${esc(trn('nTasks', l.length))}`} <i>${d}/${l.length}</i></span>`; }).join('')}</span></div></li>`;
  };
  return `<details class="crew card" ${open ? 'open' : ''}><summary><span>${ic('team', 18, 2)} ${esc(tr('crewTitle'))}</span><span class="pst2">${avStack(ids, 26, 6)}</span>${ic('down', 16, 2)}</summary>
    <ul>${ids.map(row).join('')}${free.length ? `<li class="free"><span class="ava fr" style="--s:34px">${ic('team', 16, 2)}</span><div class="grow"><b>${esc(tr('unassigned'))}</b><span class="parts"><span class="part">${esc(trn('nTasks', free.length))}</span></span></div></li>` : ''}</ul></details>`;
}
const qItem = tid => S.queue.find(q => q.taskId === tid);
const tStatus = t => (t.status !== 'done' && qItem(t.id)) ? 'pending' : t.status;
function prog(p) {
  const g = { done: 0, rej: 0, pend: 0, todo: 0, total: 0 };
  tasksOf(p.id).forEach(t => { g.total++; const s = tStatus(t); if (s === 'done') g.done++; else if (s === 'rejected') g.rej++; else if (s === 'pending') g.pend++; else g.todo++; });
  return g;
}
const isLate = p => p.status !== 'completed' && pd(p.due_date) < today0();
const lateDays = p => Math.round((today0() - pd(p.due_date)) / DAY);
const pill = p => `<span class="pills"><span class="pill p-${ST[p.status][1]}">${tr(ST[p.status][0])}</span>${isLate(p) && p.status !== 'review' ? `<span class="pill p-late">${tr('late')}</span>` : ''}</span>`;
const SORD = { done: 0, rejected: 1, pending: 2, todo: 3 };
function segs(p) {
  const ts = tasksOf(p.id), g = prog(p);
  return `<div class="seg" role="img" aria-label="${esc(tr('segAria', { d: g.done, t: g.total }))}">${ts.map(tStatus).sort((a, b) => SORD[a] - SORD[b]).map(s => `<i class="s-${s}"></i>`).join('')}</div>`;
}
const tone = p => p.status === 'completed' ? 'done' : p.status === 'review' ? 'rev' : (p.status === 'rework' || isLate(p)) ? 'bad' : p.status === 'planned' ? 'plan' : 'prog';
const fresh = ts => ts && (Date.now() - new Date(ts)) < 8000;
function evText(e) {
  const m = e.meta || {}, who = e._who != null ? e._who : (memName(e.member_id) || '');
  switch (e.kind) {
    case 'photo': return m.task ? tr('ev_photo', { who, task: m.task }) : e.text;
    case 'submit': return tr('ev_submit', { who });
    case 'confirm': return m.task ? tr('ev_confirm', { who, task: m.task }) : e.text;
    case 'start': return tr('ev_start', { who });
    case 'stop': return tr('ev_stop', { who });
    case 'reject': return m.task ? tr('ev_reject', { task: m.task, reason: m.reason || '' }) : e.text;
    case 'approve': return tr('ev_approve', { who });
    case 'task_ok': return tr('ev_taskOk', { who, task: m.task || '' });
    case 'task_unok': return tr('ev_taskUnok', { who, task: m.task || '' });
    case 'create': return e.project_id ? tr('ev_create_p', { who }) : tr('ev_create_o', { who });
    case 'extend': return m.due ? tr('ev_extend', { due: fDay(m.due) }) : e.text;
    case 'tpl_add': return tr('ev_tplAdd', { who, name: m.name || '' });
    case 'tpl_remove': return tr('ev_tplRemove', { who, name: m.name || '' });
    case 'assign': return !m.people ? (m.n > 1 ? tr('ev_unassignN', { who, n: m.n }) : tr('ev_unassign', { who, task: m.task || '' })) : m.n > 1 ? tr('ev_assignN', { who, people: m.people, n: m.n }) : tr('ev_assign', { who, people: m.people, task: m.task || '' });
    case 'task_add': return tr('ev_taskAdd', { who, task: m.task || '' });
    case 'task_del': return tr('ev_taskDel', { who, task: m.task || '' });
    case 'order': return m.after ? tr('ev_order', { who, task: m.task || '', after: m.after }) : tr('ev_orderNone', { who, task: m.task || '' });
    default: return e.text;
  }
}


/* ---------- history: the whole company log ---------- */
const H_GROUPS = { proof: ['photo', 'confirm', 'reject', 'task_ok', 'task_unok'], work: ['start', 'stop'], proj: ['create', 'submit', 'approve', 'extend'], edit: ['tpl_add', 'tpl_remove', 'task_add', 'task_del', 'assign', 'order'] };
const H_ICON = { photo: 'cam', confirm: 'check', reject: 'x', task_ok: 'check', task_unok: 'x', start: 'play', stop: 'stop', submit: 'upload', approve: 'check', create: 'plus', extend: 'clock', tpl_add: 'list', tpl_remove: 'trash', task_add: 'plus', task_del: 'trash', assign: 'user', order: 'lock' };
const H_TONE = { photo: 'b', confirm: 'g', approve: 'g', task_ok: 'g', reject: 'r', task_del: 'r', tpl_remove: 'r', start: 'f', stop: 'f', submit: 'a', extend: 'a' };
const H_PAGE = 150;
function histQuery(f, from, n) {
  let q = sb.from('events').select('*').eq('org_id', S.me.org_id).order('created_at', { ascending: false }).range(from, from + n - 1);
  if (f.m) q = q.eq('member_id', f.m);
  if (f.p) q = q.eq('project_id', f.p);
  if (f.k && H_GROUPS[f.k]) q = q.in('kind', H_GROUPS[f.k]);
  if (f.from) q = q.gte('created_at', new Date(f.from + 'T00:00:00').toISOString());
  if (f.to) q = q.lt('created_at', addD(new Date(f.to + 'T00:00:00'), 1).toISOString());
  return q;
}
async function histLoad(reset) {
  const H = ui.hist; if (H.loading) return;
  if (reset) { H.rows = []; H.done = false; H.err = false; }
  H.loading = true; H.key = JSON.stringify(H.f); if (reset) render();
  try { const { data, error } = await histQuery(H.f, H.rows.length, H_PAGE); if (error) throw error; H.rows = H.rows.concat(data || []); H.done = (data || []).length < H_PAGE; }
  catch (_) { H.err = true; }
  H.loading = false; if (location.hash.startsWith('#/historija')) render();
}
function histMatch(e, f) {
  if (f.m && e.member_id !== f.m) return false; if (f.p && e.project_id !== f.p) return false;
  if (f.k && !(H_GROUPS[f.k] || []).includes(e.kind)) return false;
  const t = new Date(e.created_at); if (f.from && t < new Date(f.from + 'T00:00:00')) return false; if (f.to && t >= addD(new Date(f.to + 'T00:00:00'), 1)) return false;
  return true;
}
// How long a finished work session lasted, for "stop" rows
function sessLen(e) {
  if (e.kind !== 'stop') return '';
  const t = +new Date(e.created_at), x = S.sessions.find(z => z.member_id === e.member_id && z.project_id === e.project_id && z.ended_at && Math.abs(+new Date(z.ended_at) - t) < 5 * 60e3);
  if (!x) return ''; const min = Math.round((+new Date(x.ended_at) - +new Date(x.started_at)) / 60e3);
  return tr('histLasted', { d: min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min` });
}
function histPhoto(e) {
  if (e.kind !== 'photo' || !e.project_id) return null;
  const m = e.meta || {}, t = S.tasks.find(x => x.project_id === e.project_id && x.title === m.task && x.photo_path);
  return t ? t.photo_path : null;
}
function historyPage() {
  const H = ui.hist = ui.hist || { f: { m: '', p: '', k: '', from: '', to: '' }, rows: [], done: false, loading: false, key: '' };
  if (H.key !== JSON.stringify(H.f) && !H.loading) setTimeout(() => histLoad(true));
  // newest events from realtime that the loaded page doesn't have yet
  const have = new Set(H.rows.map(e => e.id)), fresh = H.rows.length || H.done ? S.events.filter(e => !have.has(e.id) && histMatch(e, H.f) && (!H.rows[0] || e.created_at > H.rows[0].created_at)) : [];
  const rows = fresh.concat(H.rows);
  const sel = (k, opts, all) => `<label class="hf"><span class="vh">${esc(all)}</span><select data-act="hf" data-k="${k}"><option value="">${esc(all)}</option>${opts.map(([v, l]) => `<option value="${v}" ${H.f[k] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  const people = S.members.filter(m => !m.erased_at).slice().sort((a, b) => a.name.localeCompare(b.name)).map(m => [m.id, m.name]);
  const projects = S.projects.slice().sort((a, b) => a.name.localeCompare(b.name)).map(p => [p.id, p.name]);
  const kinds = [['proof', tr('hk_proof')], ['work', tr('hk_work')], ['proj', tr('hk_proj')], ['edit', tr('hk_edit')]];
  const any = Object.values(H.f).some(Boolean);
  const filters = `<div class="hbar">${sel('m', people, tr('hAllPeople'))}${sel('p', projects, tr('hAllProjects'))}${sel('k', kinds, tr('hAllKinds'))}
    <label class="hf d"><span>${tr('hFrom')}</span><input type="date" data-act="hf" data-k="from" value="${esc(H.f.from)}" max="${isoD(new Date())}"></label>
    <label class="hf d"><span>${tr('hTo')}</span><input type="date" data-act="hf" data-k="to" value="${esc(H.f.to)}" max="${isoD(new Date())}"></label>
    ${any ? `<button class="btn btn-q btn-s" type="button" data-act="hclear">${ic('x', 15, 2.4)} ${tr('hClear')}</button>` : ''}</div>`;
  let day = '', list = '';
  rows.forEach(e => {
    const d = isoD(new Date(e.created_at));
    if (d !== day) { const n = rows.filter(x => isoD(new Date(x.created_at)) === d).length; list += `${day ? '</ol>' : ''}<h3 class="hday"><span>${esc(longDate(new Date(e.created_at)))}${d.slice(0, 4) !== String(new Date().getFullYear()) ? ' ' + d.slice(0, 4) : ''}</span><span class="xs mut">${esc(trn('hEvents', n))}</span></h3><ol class="hlog">`; day = d; }
    const p = e.project_id && P(e.project_id), m = M(e.member_id), ph = histPhoto(e), extra = sessLen(e), tone = H_TONE[e.kind] || '';
    if (ph) needUrls.add(ph);
    list += `<li class="hrow"><time datetime="${esc(e.created_at)}">${fT(e.created_at)}</time><span class="hic ${tone}">${ic(H_ICON[e.kind] || 'info', 15, 2.2)}</span>
      <div class="grow"><div class="htx">${m ? AV(m, 22) : ''}<span>${esc(evText(e))}</span></div>${p || extra ? `<div class="xs mut hmeta">${p ? `<a href="#/projekti/${p.id}">${ic('folder', 13, 2)} ${esc(p.name)}</a>` : ''}${extra ? `<span>${ic('clock', 13, 2)} ${esc(extra)}</span>` : ''}</div>` : ''}</div>
      ${ph ? `<a class="hph" href="#/projekti/${p ? p.id : ''}">${photoUrl(ph) ? `<img src="${esc(photoUrl(ph))}" alt="" loading="lazy">` : ''}</a>` : ''}</li>`;
  });
  if (day) list += '</ol>';
  const body = `<section class="card sec hist">${filters}
    ${H.err ? `<div class="banner b-red">${ic('alert', 18, 2)}<span>${tr('hError')}</span><button class="btn btn-o btn-s" type="button" data-act="hmore">${tr('retry')}</button></div>` : ''}
    ${rows.length ? list : H.loading ? `<p class="mut hload">${tr('hLoading')}</p>` : `<div class="empty"><p class="mut">${tr(any ? 'hNoneFilter' : 'hNone')}</p></div>`}
    ${rows.length && !H.done ? `<div class="hmore"><button class="btn btn-o" type="button" data-act="hmore" ${H.loading ? 'disabled' : ''}>${tr(H.loading ? 'hLoading' : 'hMore')}</button></div>` : ''}</section>`;
  const csv = `<button class="btn btn-o" type="button" data-act="hcsv">${ic('download', 17, 2)} ${tr('hCsv')}</button>`;
  return shell({ active: 'historija', title: tr('nav_history'), sub: tr('histSub'), body, actions: csv, mact: `<button class="ibtn" type="button" data-act="hcsv" aria-label="${esc(tr('hCsv'))}">${ic('download', 20, 2)}</button>` });
}
async function histCsv() {
  const H = ui.hist; toast(tr('hCsvWait'));
  const all = []; for (let from = 0; from < 20000; from += 1000) { const { data, error } = await histQuery(H.f, from, 1000); if (error) throw error; all.push(...(data || [])); if (!data || data.length < 1000) break; }
  const q = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const lines = [[tr('hc_date'), tr('hc_time'), tr('hc_person'), tr('hc_project'), tr('hc_kind'), tr('hc_what')].map(q).join(';')]
    .concat(all.map(e => { const d = new Date(e.created_at), p = e.project_id && P(e.project_id); return [isoD(d), fT(e.created_at), memName(e.member_id) || '', p ? p.name : '', e.kind, evText(e) + (sessLen(e) ? ' (' + sessLen(e) + ')' : '')].map(q).join(';'); }));
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `proov-historija-${isoD(new Date())}.csv`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

/* ================= photos ================= */
const urls = {}, localUrls = {}, needUrls = new Set();
let urlT;
function photoUrl(path) {
  if (!path) return null;
  if (localUrls[path]) return localUrls[path];
  const c = urls[path];
  if (c && c.exp > Date.now()) return c.u;
  needUrls.add(path); clearTimeout(urlT); urlT = setTimeout(fetchUrls, 20);
  return null;
}
const murls = {}, needM = new Set();
let mT;
function mediaUrl(path) {
  if (!path) return null;
  if (localUrls[path]) return localUrls[path];
  const c = murls[path];
  if (c && c.exp > Date.now()) return c.u;
  needM.add(path); clearTimeout(mT); mT = setTimeout(fetchM, 20);
  return null;
}
async function fetchM() {
  const paths = [...needM]; needM.clear(); if (!paths.length) return;
  paths.forEach(p => { murls[p] = { u: null, exp: Date.now() + 15e3 }; });
  const { data } = await sb.storage.from('media').createSignedUrls(paths, 3600);
  let got = false;
  (data || []).forEach(d => { if (d.signedUrl && d.path) { murls[d.path] = { u: d.signedUrl, exp: Date.now() + 3500e3 }; got = true; } });
  if (got) softRender();
}
const AV = (m, s = 40, cls = '') => { const u = m && mediaUrl(m.avatar_path); return `<span class="ava ${cls}" style="--s:${s}px" aria-hidden="true">${u ? `<img src="${esc(u)}" alt="">` : esc(initials(m ? m.name : '?'))}</span>`; };
const orgLogo = () => S.org && mediaUrl(S.org.logo_path);
const ORGAV = () => { const u = orgLogo(); return u ? `<span class="av lgv"><img src="${esc(u)}" alt=""></span>` : `<span class="av">${esc(initials(S.org.name))}</span>`; };
async function resizeImg(file, max, type, square) {
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    let sw = im.naturalWidth || 600, sh = im.naturalHeight || 600, sx = 0, sy = 0;
    if (square) { const q = Math.min(sw, sh); sx = (sw - q) / 2; sy = (sh - q) / 2; sw = sh = q; }
    const k = Math.min(1, max / Math.max(sw, sh)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(sw * k)); c.height = Math.max(1, Math.round(sh * k));
    c.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return await new Promise(res => c.toBlob(res, type, .86));
  } finally { URL.revokeObjectURL(url); }
}
async function uploadMedia(path, blob, type) {
  const up = await sb.storage.from('media').upload(path, blob, { contentType: type, upsert: false });
  if (up.error) throw up.error;
  localUrls[path] = URL.createObjectURL(blob);
}
async function fetchUrls() {
  const paths = [...needUrls]; needUrls.clear();
  if (!paths.length) return;
  paths.forEach(p => { urls[p] = { u: null, exp: Date.now() + 15e3 }; });
  const { data } = await sb.storage.from('photos').createSignedUrls(paths, 3600);
  let got = false;
  (data || []).forEach(d => { if (d.signedUrl && d.path) { urls[d.path] = { u: d.signedUrl, exp: Date.now() + 3500e3 }; got = true; } });
  if (got) softRender();
}
const img = (path, alt = '', cls = '') => { const u = photoUrl(path); return u ? `<img src="${esc(u)}" alt="${esc(alt)}" class="${cls}" loading="lazy" onload="this.classList.add('ld')">` : `<span class="shimmer"></span>`; };

/* ================= offline queue (IndexedDB) ================= */
const DB = {
  p: null,
  open() { return this.p || (this.p = new Promise((res, rej) => { const r = indexedDB.open('proov', 1); r.onupgradeneeded = () => r.result.createObjectStore('queue', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); },
  async tx(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('queue', mode); const out = fn(t.objectStore('queue')); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); }); },
  all() { return this.tx('readonly', s => s.getAll()); },
  put(v) { return this.tx('readwrite', s => s.put(v)); },
  del(id) { return this.tx('readwrite', s => s.delete(id)); },
  get(id) { return this.tx('readonly', s => s.get(id)); }
};
const isWork = i => i && i.kind !== 'draft' && i.kind !== 'snap';
/* Last data seen online, kept on this device so the app still opens without signal.
   Invite tokens and private worker profiles are never stored here. */
let snapT;
function saveSnap() {
  clearTimeout(snapT);
  snapT = setTimeout(() => {
    if (!S.me || !S.session || !S.loaded) return;
    const d = { me: S.me, org: S.org, teams: S.teams, members: S.members, templates: S.templates, projects: S.projects, tasks: S.tasks, sections: S.sections, events: S.events, pm: S.pm, sessions: S.sessions.filter(x => !x.local) };
    DB.put({ id: 'snap', kind: 'snap', uid: S.session.user.id, at: Date.now(), d }).catch(() => {});
  }, 800);
}
async function useSnap() {
  let v = null; try { v = await DB.get('snap'); } catch (_) { return false; }
  if (!v || !S.session || v.uid !== S.session.user.id) return false;
  const d = v.d;
  Object.assign(S, { me: d.me, org: d.org, teams: d.teams || [], members: d.members || [], templates: d.templates || [], projects: d.projects || [], tasks: d.tasks || [], sections: d.sections || [], events: d.events || [], pm: d.pm || [], sessions: d.sessions || [], invites: {}, profiles: {}, snapAt: v.at, loaded: true });
  tasksBy = {}; S.tasks.forEach(t => { (tasksBy[t.project_id] = tasksBy[t.project_id] || []).push(t); });
  await loadQueue();
  return true;
}
/* Saves an item on the phone. If storage is unavailable (private mode, full disk) the item is
   kept in memory only and marked, so the worker is told the truth instead of "saved". */
async function persist(item) {
  try { await DB.put(item); delete item.mem; return true; } catch (_) { item.mem = true; return false; }
}
S.drafts = {};
async function saveDraft(tid, pid, d) {
  const p = P(pid); if (!p) return;
  const v = { id: 'draft:' + tid, kind: 'draft', tid, pid, orgId: p.org_id, blob: d.blob, issues: d.issues || [], createdAt: Date.now() };
  S.drafts[tid] = v; draftW[tid] = DB.put(v).catch(() => { /* best effort: the draft still lives on screen */ });
  await draftW[tid];
}
const draftW = {};
function dropDraft(tid) { if (S.drafts[tid]) { delete S.drafts[tid]; Promise.resolve(draftW[tid]).then(() => DB.del('draft:' + tid)).catch(() => {}); } }
function restoreDraft(tid) {
  const v = S.drafts[tid]; if (!v || (ui.draft && ui.draft.tid === tid)) return;
  if (ui.draft) URL.revokeObjectURL(ui.draft.src);
  ui.draft = { tid, blob: v.blob, src: URL.createObjectURL(v.blob), issues: v.issues || [], restored: true };
}
async function loadQueue() {
  try { const all = ((await DB.all()) || []).filter(i => S.me && i.orgId === S.me.org_id); S.drafts = {}; all.filter(i => i.kind === 'draft').forEach(v => { S.drafts[v.tid] = v; }); const mem = S.queue.filter(i => i.mem); S.queue = all.filter(isWork).concat(mem).sort((a, b) => a.createdAt - b.createdAt); applyQueuedSessions(); S.queue.forEach(i => { if (i.blob && i.path && !localUrls[i.path]) localUrls[i.path] = URL.createObjectURL(i.blob); }); } catch (_) { S.queue = []; }
}
const isFailed = i => !!i.failed;
const netErr = e => !navigator.onLine || /fetch|network|timeout|Load failed/i.test(String(e && (e.message || e)));
async function uploadItem(it) {
  if (it.kind === 'start' || it.kind === 'stop') { const c = await sb.rpc(it.kind === 'start' ? 'start_work' : 'stop_work', { p_project: it.projectId, p_at: new Date(it.createdAt).toISOString(), p_lat: it.lat ?? null, p_lng: it.lng ?? null, p_acc: it.acc ?? null }); if (c.error) throw c.error; return; }
  const at = new Date(it.createdAt).toISOString();
  if (it.kind === 'confirm') { const c = await sb.rpc('confirm_task', { p_task: it.taskId, p_lat: it.lat ?? null, p_lng: it.lng ?? null, p_acc: it.acc ?? null, p_at: at }); if (c.error) throw c.error; return; }
  const up = await sb.storage.from('photos').upload(it.path, it.blob, { contentType: 'image/jpeg', upsert: false });
  if (up.error && !/exists|duplicate/i.test(up.error.message || '')) throw up.error;
  const r = await sb.rpc('complete_task', { p_task: it.taskId, p_photo_path: it.path, p_lat: it.lat ?? null, p_lng: it.lng ?? null, p_acc: it.acc ?? null, p_at: at });
  if (r.error) throw r.error;
}
let flushing = false;
/* Sends what was saved offline, oldest first. A network problem stops the run and everything
   stays for later. Any other error (expired sign-in, project already closed...) never deletes the
   item: it is kept on the phone as "not sent" with a retry, so no proof from the field is lost. */
async function flushQueue(retryFailed) {
  if (movePending && !flushing && !S.queue.length && S.session) { moveHome(S.session); return; }
  if (flushing || !navigator.onLine || !S.queue.length) return;
  flushing = true; let n = 0, bad = 0;
  try {
    for (const it of [...S.queue].sort((a, b) => a.createdAt - b.createdAt)) {
      if (isFailed(it) && !retryFailed) continue;
      try { await uploadItem(it); n++; }
      catch (e) {
        if (netErr(e)) break;
        it.failed = errMsg(e); it.tries = (it.tries || 0) + 1; bad++;
        if (!it.mem) await persist(it);
        continue;
      }
      if (it.taskId && it.path) dropDraft(it.taskId);
      await DB.del(it.id).catch(() => {});
      S.queue = S.queue.filter(x => x.id !== it.id);
    }
  } finally { flushing = false; }
  if (bad) toast(trn('failedN', S.queue.filter(isFailed).length));
  if (n) { if (!bad) toast(trn('sentN', n)); await refresh(); } else if (bad) softRender();
  if (movePending && !S.queue.length) moveHome(S.session);
}
async function discardItem(id) {
  const it = S.queue.find(x => x.id === id); if (!it) return;
  if (!confirm(tr('discardQ', { task: it.title }))) return;
  await DB.del(id).catch(() => {});
  S.queue = S.queue.filter(x => x.id !== id); if (it.kind === 'start' || it.kind === 'stop') await refresh(); else softRender();
}
function failedBox() {
  const f = S.queue.filter(isFailed), mem = S.queue.filter(i => i.mem && !isFailed(i)).length;
  let h = mem ? `<div class="banner b-red">${ic('alert', 18, 2)}<span>${trn('memN', mem)}</span></div>` : '';
  if (!f.length) return h;
  const what = i => i.kind === 'start' ? tr('startWork') : i.kind === 'stop' ? tr('stopWork') : i.title;
  return h + `<div class="card qfail"><div class="sb"><b>${trn('failedN', f.length)}</b><button class="btn btn-o btn-sm" type="button" data-act="qretry" ${navigator.onLine ? '' : 'disabled'}>${ic('refresh', 16, 2)} ${tr('retry')}</button></div>
    ${f.map(i => `<div class="qf"><div class="grow"><div class="nm">${esc(what(i))}</div><div class="xs mut">${esc(fDT(new Date(i.createdAt).toISOString()))} · ${esc(i.failed)}</div></div>${i.blob ? `<a class="ibtn sm" href="${localUrls[i.path] || ''}" download="proov-${esc(i.title).replace(/[^\w-]+/g, '-').slice(0, 40)}.jpg" aria-label="${esc(tr('savePhoto'))}" title="${esc(tr('savePhoto'))}">${ic('download', 16, 2)}</a>` : ''}<button class="ibtn sm" type="button" data-act="qdrop" data-id="${esc(i.id)}" aria-label="${esc(tr('discard'))}" title="${esc(tr('discard'))}">${ic('trash', 16, 2)}</button></div>`).join('')}
    <div class="xs mut">${tr('failedHint')}</div></div>`;
}

/* ================= camera ================= */
function quality(c) {
  const w = 160, h = Math.max(2, Math.round(160 * c.height / c.width));
  const k = document.createElement('canvas'); k.width = w; k.height = h;
  const g = k.getContext('2d'); g.drawImage(c, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, gr = new Float32Array(w * h);
  let sum = 0;
  for (let i = 0; i < w * h; i++) { const v = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]; gr[i] = v; sum += v; }
  let s1 = 0, s2 = 0, n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, l = 4 * gr[i] - gr[i - 1] - gr[i + 1] - gr[i - w] - gr[i + w]; s1 += l; s2 += l * l; n++; }
  const out = [];
  if (sum / (w * h) < 45) out.push('qDark');
  if (n && s2 / n - (s1 / n) ** 2 < 12) out.push('qBlur');
  return out;
}
async function compress(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .74));
    return { blob, src: URL.createObjectURL(blob), issues: quality(c) };
  } finally { URL.revokeObjectURL(url); }
}

/* ================= data loading ================= */
async function loadMembership() {
  S.me = null; S.org = null; S.loaded = false;
  if (!S.session) return;
  const { data, error } = await sb.from('members').select('*, organizations(*)').eq('user_id', S.session.user.id).eq('active', true).order('created_at');
  if (error) { if (netErr(error) && await useSnap()) return; throw error; }
  const pref = localStorage.getItem('proov-org');
  const m = (data || []).find(x => x.org_id === pref) || (data || [])[0];
  if (!m) return;
  S.me = m; S.org = m.organizations;
  if (S.org && S.org.suspended_at) return;
  try { await loadAll(); }
  catch (e) { if (netErr(e) && await useSnap()) return; throw e; }
  await loadQueue(); subscribe(); flushQueue();
}
async function loadAll() {
  const o = S.me.org_id;
  const r = await Promise.all([
    sb.from('organizations').select('*').eq('id', o).single(),
    sb.from('teams').select('*').eq('org_id', o).order('created_at'),
    sb.from('members').select('*').eq('org_id', o).order('created_at'),
    sb.from('templates').select('*, template_tasks(*)').eq('org_id', o).order('created_at'),
    sb.from('projects').select('*').eq('org_id', o).order('due_date'),
    sb.from('tasks').select('*').eq('org_id', o).order('position'),
    sb.from('events').select('*').eq('org_id', o).order('created_at', { ascending: false }).limit(40),
    isMgr() ? sb.from('member_invites').select('member_id, token').eq('org_id', o) : Promise.resolve({ data: [] }),
    sb.from('project_members').select('*').eq('org_id', o),
    isMgr() ? sb.from('member_profiles').select('*').eq('org_id', o) : Promise.resolve({ data: [] }),
    sb.from('work_sessions').select('*').eq('org_id', o).order('started_at', { ascending: false }).limit(3000),
    sb.from('project_sections').select('*').eq('org_id', o).order('position')
  ]);
  const bad = r.find(x => x.error); if (bad) throw bad.error;
  S.org = r[0].data; S.teams = r[1].data; S.members = r[2].data;
  S.templates = r[3].data.map(t => Object.assign(t, { template_tasks: (t.template_tasks || []).sort((a, b) => a.position - b.position) }));
  S.projects = r[4].data; S.tasks = r[5].data; S.events = r[6].data;
  S.invites = Object.fromEntries((r[7].data || []).map(i => [i.member_id, i.token]));
  S.sessions = r[10].data || []; applyQueuedSessions();
  S.sections = r[11].data || [];
  S.pm = r[8].data || []; S.profiles = Object.fromEntries((r[9].data || []).map(x => [x.member_id, x.data || {}]));
  S.me = S.members.find(m => m.id === S.me.id) || S.me;
  tasksBy = {}; S.tasks.forEach(t => { (tasksBy[t.project_id] = tasksBy[t.project_id] || []).push(t); });
  S.loaded = true; S.snapAt = null; saveSnap();
  if (ui.isAdmin == null) { ui.isAdmin = false; rpc('am_platform_admin').then(v => { ui.isAdmin = !!v; if (v && parts()[0] === 'postavke') softRender(); }).catch(() => { ui.isAdmin = null; }); }
}
async function refresh() {
  try { await loadAll(); }
  catch (e) {
    // The company or this membership no longer exists (deleted or access removed): re-check membership.
    if (e && (e.code === 'PGRST116' || /0 rows|no rows/i.test(e.message || ''))) { try { await loadMembership(); } catch (_) { /* offline */ } ui.last = null; }
  }
  softRender();
}
let chan, rtT;
function subscribe() {
  if (chan) sb.removeChannel(chan);
  const f = `org_id=eq.${S.me.org_id}`;
  chan = sb.channel('org-' + S.me.org_id);
  ['projects', 'tasks', 'events', 'project_members', 'work_sessions', 'project_sections'].forEach(t => chan.on('postgres_changes', { event: '*', schema: 'public', table: t, filter: f }, () => { clearTimeout(rtT); rtT = setTimeout(refresh, 350); }));
  chan.subscribe();
}
async function fn(body) {
  const { data, error } = await sb.functions.invoke('auth', { body });
  if (error) { let j = null; try { j = await error.context.json(); } catch (_) { /* ignore */ } throw new Error((j && j.error) || error.message); }
  return data;
}
async function acct(body) {
  const { data, error } = await sb.functions.invoke('account', { body });
  if (error) { let j = null; try { j = await error.context.json(); } catch (_) { /* ignore */ } throw new Error((j && j.error) || error.message); }
  return data;
}
const LG = () => window.PROOV_LEGAL[LANG] || window.PROOV_LEGAL.en;
const LEGAL_ROUTES = { privatnost: 'privacy', uslovi: 'terms', impressum: 'imprint' };
const legalLinks = (cls = '') => { const f = LG().footer; return `<nav class="legl ${cls}" aria-label="${esc(f.privacy)}"><a href="#/privatnost">${esc(f.privacy)}</a><a href="#/uslovi">${esc(f.terms)}</a><a href="#/impressum">${esc(f.imprint)}</a></nav>`; };
function legalPage(kind) {
  const L = LG(), doc = L[kind], P0 = window.PROOV_PROVIDER;
  const entity = [P0.entity || P0.name, P0.address, P0.rep, P0.reg, P0.vat].filter(Boolean).map(esc).join('<br>');
  const mail = e => e ? `<a href="mailto:${esc(e)}">${esc(e)}</a>` : '';
  const tok = { email: mail(P0.email), privacyEmail: mail(P0.privacyEmail || P0.email), phone: P0.phone ? `<a href="tel:${esc(P0.phone.replace(/[^\d+]/g, ''))}">${esc(P0.phone)}</a>` : '', web: `<a href="${esc(P0.web)}" target="_blank" rel="noopener">${esc(P0.web.replace(/^https?:\/\//, ''))}</a>`, entityBlock: entity, euRep: esc(P0.euRep || ''), ukRep: esc(P0.ukRep || '') };
  // A paragraph whose placeholder has no value (e.g. no phone yet) is left out instead of showing an empty field.
  const fillL = x => { let gap = false; const h = esc(x).replace(/\{(\w+)\}/g, (m, k) => { const v = tok[k]; if (v === undefined) return m; if (!v) gap = true; return v; }); return gap ? null : h; };
  return `<div class="pub legal"><header class="pub-top"><a class="logo" href="#/" aria-label="Proov">${LOGO()}</a><div class="acts">${langSel()}<a class="btn btn-o" href="${S.session ? '#/' : '#/prijava'}">${S.session ? tr('back') : tr('login')}</a></div></header>
  <main class="lgl"><h1>${esc(doc.title)}</h1><p class="xs mut">${esc(L.updated)}</p>${doc.sections.map(([h, ps]) => `<section><h2>${esc(h)}</h2>${ps.map(p => { const t = fillL(p.replace(/^•\s*/, '')); return t === null ? '' : `<p class="${p.startsWith('•') ? 'li' : ''}">${t}</p>`; }).join('')}</section>`).join('')}${legalLinks()}</main>
  <footer class="pub-foot"><span class="row" style="gap:8px">${MARK(18)}<span>Proov</span></span>${BYH()}</footer></div>`;
}
function privacyGate() {
  return `<div class="ws"><header class="wh"><div class="top"><div class="grow"><div class="ws2 row" style="gap:8px">${MARK(18, true)}${esc(S.org.name)}</div><h1>${tr('pg_h')}</h1></div>${langSel('dk')}</div></header>
    <div class="wb pgate"><p>${tr('pg_p', { org: esc(S.org.name) })}</p>
      <ul>${dict('pg_items').map(x => `<li>${ic('check', 16, 2.6)}<span>${esc(x)}</span></li>`).join('')}</ul>
      <p class="sm mut">${esc(tr('pg_who'))}</p><p class="sm mut">${esc(tr('pg_rights'))}</p>
      <a class="lnk sm" href="#/privatnost">${tr('pg_more')}</a></div>
    <footer class="wf"><button class="btn btn-g btn-lg btn-w" type="button" data-act="ack-privacy">${ic('check', 20, 2.6)} ${tr('pg_ok')}</button></footer></div>`;
}
function exportData() {
  const prof = S.profiles, out = {
    exported_at: new Date().toISOString(), format: 'proov-export-1', organization: S.org,
    teams: S.teams, members: S.members.map(m => Object.assign({}, m, { profile: prof[m.id] || null })),
    templates: S.templates, projects: S.projects.map(p => Object.assign({}, p, { tasks: tasksOf(p.id), assigned_member_ids: pmOf(p.id), work_sessions: S.sessions.filter(x => x.project_id === p.id) })),
    events: S.events
  };
  const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `proov-${isoD(new Date())}.json`; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
async function rpc(name, args) { const { data, error } = await sb.rpc(name, args); if (error) throw error; return data; }

/* ================= location & maps ================= */
const getPos = (timeout = 12000) => new Promise(res => {
  if (!navigator.geolocation) return res(null);
  navigator.geolocation.getCurrentPosition(p => res({ lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5), acc: Math.round(p.coords.accuracy), t: Date.now() }), () => res(null), { enableHighAccuracy: true, timeout, maximumAge: 60000 });
});
const geoFresh = () => ui.geo && Date.now() - ui.geo.t < 300000 ? ui.geo : null;
function warmGeo() {
  if (geoFresh() || ui.geoP) return ui.geoP;
  ui.geoBusy = true;
  ui.geoP = getPos().then(g => { ui.geo = g; ui.geoBusy = false; ui.geoP = null; if (ui.draft) softRender(); return g; });
  return ui.geoP;
}
const hav = (a, b, c, d) => { const rd = x => x * Math.PI / 180, q = Math.sin(rd(c - a) / 2) ** 2 + Math.cos(rd(a)) * Math.cos(rd(c)) * Math.sin(rd(d - b) / 2) ** 2; return 2 * 6371e3 * Math.asin(Math.sqrt(q)); };
const fDist = m => m < 1000 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${new Intl.NumberFormat(loc(), { maximumFractionDigits: 1 }).format(m / 1000)} km`;
const hasLoc = o => !!o && o.lat != null && o.lng != null;
const mapsUrl = (lat, lng) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
const navUrl = p => `https://www.google.com/maps/dir/?api=1&destination=${hasLoc(p) ? p.lat + ',' + p.lng : encodeURIComponent(p.address || '')}`;
function gpsInfo(p, t) {
  if (t.photo_lat == null) return t.photo_path ? { cls: 'g-none', text: tr('noGps') } : null;
  const href = mapsUrl(t.photo_lat, t.photo_lng);
  if (!hasLoc(p)) return { cls: '', text: tr('gpsSaved'), href };
  const d = hav(p.lat, p.lng, t.photo_lat, t.photo_lng), near = d <= Math.max(150, (t.photo_acc || 0) + 80);
  return { cls: near ? 'g-ok' : 'g-far', text: near ? tr('onSite') : tr('distFrom', { d: fDist(d) }), href };
}
const gpsChip = (p, t) => { const g = gpsInfo(p, t); if (!g) return ''; const inner = `${ic('pin', 14, 2)}<span>${esc(g.text)}</span>`; return g.href ? `<a class="gps ${g.cls}" href="${esc(g.href)}" target="_blank" rel="noopener">${inner}</a>` : `<span class="gps ${g.cls}">${inner}</span>`; };
const linkify = s => esc(s).replace(/(\+?\d[\d \/-]{6,}\d)/g, x => `<a href="tel:${x.replace(/[^\d+]/g, '')}">${x}</a>`);
let LP;
const loadL = () => LP || (LP = new Promise((res, rej) => {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/proov/vendor/leaflet/leaflet.css'; document.head.appendChild(l);
  const s = document.createElement('script'); s.src = '/proov/vendor/leaflet/leaflet.js'; s.onload = () => res(window.L); s.onerror = e => { LP = null; rej(e); }; document.head.appendChild(s);
}));
const TILE = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
const pinIcon = L => L.divIcon({ className: 'mpin', html: '<svg width="34" height="42" viewBox="0 0 34 42" aria-hidden="true"><path d="M17 41S3 26.5 3 16.5a14 14 0 0 1 28 0C31 26.5 17 41 17 41z" fill="#0E2419" stroke="#fff" stroke-width="2"/><path d="M11.5 16.8l3.6 3.6 7.2-7.6" fill="none" stroke="#7ED957" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>', iconSize: [34, 42], iconAnchor: [17, 41] });
function mountMaps() {
  app.querySelectorAll('[data-map]:not(.on)').forEach(async el => {
    el.classList.add('on');
    let L; try { L = await loadL(); } catch (_) { el.classList.add('fail'); return; }
    if (!document.body.contains(el)) return;
    const lat = +el.dataset.lat, lng = +el.dataset.lng, pts = el.dataset.pts ? JSON.parse(el.dataset.pts) : [];
    const m = L.map(el, { zoomControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, touchZoom: false, tap: false }).setView([lat, lng], 16);
    m.attributionControl.setPrefix(false);
    L.tileLayer(TILE, { maxZoom: 19, attribution: ATTR }).addTo(m);
    L.marker([lat, lng], { icon: pinIcon(L), keyboard: false, interactive: false }).addTo(m);
    if (pts.length) {
      pts.forEach(([a, b]) => L.circleMarker([a, b], { radius: 6, color: '#fff', weight: 2, fillColor: '#2F7A18', fillOpacity: 1, interactive: false }).addTo(m));
      m.fitBounds(L.latLngBounds([[lat, lng], ...pts]).pad(0.4), { maxZoom: 17 });
    }
  });
}
let pk = null;
async function initPicker() {
  pk = null;
  const el = dlg.querySelector('#pmap'); if (!el) return;
  let L; try { L = await loadL(); } catch (_) { el.classList.add('fail'); return; }
  if (!dlg.contains(el)) return;
  const has = hasLoc(ui.pf), w = el.closest('.pmap-w');
  // On phones one finger scrolls the form; the map is zoomed with two fingers or +/-, and a tap places the pin.
  const m = L.map(el, { scrollWheelZoom: 'center', dragging: !TOUCH, tap: !TOUCH }).setView(has ? [ui.pf.lat, ui.pf.lng] : [46.2, 14.5], has ? 17 : 5);
  m.attributionControl.setPrefix(false);
  L.tileLayer(TILE, { maxZoom: 19, attribution: ATTR }).addTo(m);
  let mk = null;
  const set = (lat, lng, z) => {
    ui.pf.lat = +(+lat).toFixed(5); ui.pf.lng = +(+lng).toFixed(5);
    if (!mk) { mk = L.marker([lat, lng], { icon: pinIcon(L), draggable: true, autoPan: true }).addTo(m); mk.on('dragend', () => { const q = mk.getLatLng(); ui.pf.lat = +q.lat.toFixed(5); ui.pf.lng = +q.lng.toFixed(5); }); }
    else mk.setLatLng([lat, lng]);
    if (z) m.setView([lat, lng], z);
    w.classList.add('set');
  };
  if (has) set(ui.pf.lat, ui.pf.lng);
  m.on('click', e => set(e.latlng.lat, e.latlng.lng));
  pk = { set, clear() { if (mk) { m.removeLayer(mk); mk = null; } ui.pf.lat = ui.pf.lng = null; w.classList.remove('set'); } };
  setTimeout(() => m.invalidateSize(), 150);
}
async function geocode() {
  const inp = dlg.querySelector('#pa'), q = inp ? inp.value.trim() : '';
  if (!q || !pk) return;
  const b = dlg.querySelector('[data-act=pf-geocode]'); if (b) b.disabled = true;
  const city = (S.org && S.org.city) || '';
  const tries = city && !q.toLowerCase().includes(city.toLowerCase()) ? [q + ', ' + city, q] : [q];
  try {
    for (const t of tries) {
      const res = await fetch('https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ format: 'jsonv2', limit: '1', q: t, 'accept-language': LANG }));
      const j = await res.json();
      if (j && j[0]) { pk.set(+j[0].lat, +j[0].lon, 17); return; }
    }
    toast(tr('addrNotFound'));
  } catch (_) { toast(tr('addrNotFound')); } finally { if (b) b.disabled = false; }
}
function pfDetails() {
  const pre = dict('infoPresets');
  return `${ui.pf.details.map((d, i) => `<div class="pdi ${d.b ? 'imp' : ''}"><div class="pdh"><input class="inp" data-b="pf.details.${i}.l" value="${esc(d.l)}" placeholder="${esc(tr('itemLabel'))}" aria-label="${esc(tr('itemLabel'))}" maxlength="60"><button type="button" class="star" data-act="pf-star" data-i="${i}" aria-pressed="${!!d.b}" aria-label="${esc(tr('markImportant'))}" title="${esc(tr('markImportant'))}">${ic('star', 18, 2)}</button><button type="button" class="ibtn" data-act="pf-del" data-i="${i}" aria-label="${esc(tr('remove'))}">${ic('x', 16, 2)}</button></div><textarea class="inp" data-b="pf.details.${i}.v" rows="2" maxlength="600" placeholder="${esc(tr('itemValue'))}" aria-label="${esc(tr('itemValue'))}">${esc(d.v)}</textarea></div>`).join('')}
  <div class="chips pfc">${pre.filter(x => !ui.pf.details.some(d => d.l === x)).map(x => `<button type="button" class="chip" data-act="pf-add" data-l="${esc(x)}">${ic('plus', 14, 2.4)} ${esc(x)}</button>`).join('')}<button type="button" class="chip" data-act="pf-add" data-l="">${ic('plus', 14, 2.4)} ${tr('addItem')}</button></div>`;
}
const pfRedraw = focus => { const c = dlg.querySelector('#pfd'); if (!c) return; c.innerHTML = pfDetails(); if (focus) { const t = c.querySelectorAll('textarea'); if (t.length) t[t.length - 1].focus(); } };
function peoplePicker() {
  const act = S.members.filter(m => m.active), groups = S.teams.map(t => ({ name: t.name, ms: act.filter(m => m.team_id === t.id) }));
  const loose = act.filter(m => !m.team_id || !S.teams.some(t => t.id === m.team_id)); if (loose.length) groups.push({ name: tr('noTeam'), ms: loose });
  return `<div class="pph"><span class="xs mut" id="ppn">${tr('pickedN', { n: ui.pf.people.length })}</span></div><div class="ppl">${groups.filter(g => g.ms.length).map(g => `<div class="ppg"><div class="ppgh">${esc(g.name)}</div>${g.ms.map(m => `<label class="pp"><input type="checkbox" data-act="pf-person" value="${m.id}" ${ui.pf.people.includes(m.id) ? 'checked' : ''}><span class="ppc">${AV(m, 34)}<span class="grow"><b>${esc(m.name)}</b><span class="xs mut">${esc(m.position || roleName(m))}</span></span><span class="ppk">${ic('check', 14, 3)}</span></span></label>`).join('')}</div>`).join('')}</div>`;
}
function openProjectForm(p) {
  const pp = p ? pmOf(p.id) : [];
  ui.pf = { mode: pp.length ? 'people' : 'team', people: [...pp], lat: p ? p.lat : null, lng: p ? p.lng : null, details: p && Array.isArray(p.details) ? p.details.map(d => ({ l: d.l || '', v: d.v || '', b: !!d.b })) : [] };
  modal(projectForm(p), 'wide');
  initPicker();
}

/* ================= translation (Proov Intelligence) ================= */
const TRC = {}, TRIED = {};
const trc = () => { if (!TRC[LANG]) { let o = {}; try { o = JSON.parse(localStorage.getItem('proov-trc-' + LANG) || '{}'); } catch (_) { /* empty */ } TRC[LANG] = o; } return TRC[LANG]; };
const trcSave = () => { try { let x = JSON.stringify(trc()); if (x.length > 400000) { TRC[LANG] = {}; x = '{}'; } localStorage.setItem('proov-trc-' + LANG, x); } catch (_) { /* full */ } };
let TRON; try { TRON = new Set(JSON.parse(localStorage.getItem('proov-tr') || '[]')); } catch (_) { TRON = new Set(); }
const isTr = pid => TRON.has(pid + ':' + LANG);
const xt = (pid, s) => { if (!s || !isTr(pid)) return s; const v = trc()[String(s).trim()]; return v == null ? s : v; };
function projTexts(p) {
  const out = [p.scope];
  tasksOf(p.id).forEach(t => { out.push(t.title, t.reject_reason); (t.checklist || []).forEach(c => out.push(c)); });
  (p.details || []).forEach(d => out.push(d.l, d.v));
  return [...new Set(out.filter(Boolean).map(x => String(x).trim()).filter(Boolean))];
}
async function fetchTr(pid, all) {
  const p = P(pid); if (!p) return;
  const c = trc(), tried = TRIED[LANG] = TRIED[LANG] || new Set();
  const need = projTexts(p).filter(x => !(x in c) && (all || !tried.has(x)));
  let bad = 0;
  for (let i = 0; i < need.length; i += 60) {
    const part = need.slice(i, i + 60);
    part.forEach(x => tried.add(x));
    const { data, error } = await sb.functions.invoke('translate', { body: { texts: part, to: LANG } });
    if (error) throw error;
    (data.out || []).forEach((o, j) => { if (o != null) c[part[j]] = o; else bad++; });
  }
  trcSave();
  if (need.length && bad === need.length) throw new Error('network');
}
async function toggleTr(pid) {
  const key = pid + ':' + LANG;
  if (TRON.has(key)) { TRON.delete(key); localStorage.setItem('proov-tr', JSON.stringify([...TRON])); ui.trFlash = pid; render(); return; }
  if (ui.trBusy) return;
  ui.trBusy = pid; render();
  const t0 = Date.now();
  try {
    await fetchTr(pid, true);
    await new Promise(r => setTimeout(r, Math.max(0, 700 - (Date.now() - t0))));
    TRON.add(key); localStorage.setItem('proov-tr', JSON.stringify([...TRON])); ui.trFlash = pid;
  } catch (_) { toast(tr('transFail')); }
  finally { ui.trBusy = null; render(); }
}
let trAuto = null;
function ensureTr(pid) {
  if (!isTr(pid) || ui.trBusy || trAuto || !navigator.onLine) return;
  const c = trc(), tried = TRIED[LANG] || new Set();
  if (!projTexts(P(pid)).some(x => !(x in c) && !tried.has(x))) return;
  trAuto = fetchTr(pid, false).catch(() => {}).finally(() => { trAuto = null; softRender(); });
}
const trBtn = (pid, cls = '') => { const busy = ui.trBusy === pid, on = isTr(pid); return `<button type="button" class="trbtn ${cls} ${busy ? 'busy' : ''} ${on ? 'on' : ''}" data-act="tr" data-p="${pid}" ${busy ? 'aria-busy="true"' : ''}>${INTEL(18, busy ? 'spin' : '')}<span>${busy ? tr('translating') : on ? tr('showOriginal') : tr('translateTo')}</span></button>`; };

/* ================= toast & modal ================= */
let toastT;
function toast(msg, href, label, warn) {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = `${warn ? ic('alert', 20, 2) : MARK(20)}<span>${esc(msg)}</span>` + (href ? `<a href="${href}">${esc(label)}</a>` : '');
  el.classList.toggle('warn', !!warn);
  el.classList.add('show'); clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('show'), warn ? 9000 : href ? 6500 : 3200);
}
const dlg = document.createElement('dialog');
document.body.appendChild(dlg);
let dirty = false;

function modal(html, cls = '') {
  dlg.className = cls; dlg.innerHTML = html;
  if (!dlg.open) { dlg.showModal(); document.documentElement.classList.add('modal-open'); }
  dlg.scrollTop = 0;
  // On phones the keyboard only opens when the person taps a field (no jump, no zoom).
  if (TOUCH) { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); dlg.focus({ preventScroll: true }); return; }
  const f = dlg.querySelector('[autofocus],input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea');
  if (f) setTimeout(() => f.focus(), 40);
}
const closeModal = () => { if (dlg.open) dlg.close(); };
dlg.tabIndex = -1;
dlg.addEventListener('close', () => { const wasRv = dlg.classList.contains('rvw'); document.documentElement.classList.remove('modal-open'); dlg.innerHTML = ''; if (wasRv) { ui.rv = null; dlg.className = ''; render(); } else if (dirty) render(); });
dlg.addEventListener('keydown', e => {
  if (!dlg.classList.contains('rvw') || !ui.rv || e.target.closest('textarea,input')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); rvGo(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); rvGo(-1); }
  else if ((e.key === 'a' || e.key === 'A') && !ui.rv.rej) { const b = dlg.querySelector('[data-act=rv-ok]'); if (b) { e.preventDefault(); b.click(); } }
});
{ let x0 = null, y0 = 0; dlg.addEventListener('touchstart', e => { x0 = e.target.closest('[data-swipe]') ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  dlg.addEventListener('touchend', e => { if (x0 == null || !ui.rv) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) rvGo(dx < 0 ? 1 : -1); }, { passive: true }); }
dlg.addEventListener('click', e => { if (e.target === dlg) closeModal(); });
function softRender() {
  const a = document.activeElement;
  if (dlg.open || (a && app.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) { dirty = true; return; }
  render();
}
function busy(form, on) {
  const b = form && form.querySelector('[type=submit]');
  if (!b) return;
  if (on) { b.dataset.t = b.innerHTML; b.disabled = true; b.innerHTML = '<span class="spin sm"></span>'; }
  else if (b.dataset.t) { b.disabled = false; b.innerHTML = b.dataset.t; }
}
const setErr = (form, msg) => { const e = form.querySelector('.err'); if (e) e.textContent = msg || ''; };

/* ================= landing ================= */
/* Landing backdrop: survey contour lines, the terrain a field team works on. */
const TOPO = (() => {
  let lines = '';
  [[1010, 250, 1, 0], [250, 640, .85, 1.7], [1330, 700, .6, 3.1]].forEach(([cx, cy, sc, ph]) => {
    for (let k = 1; k <= 10; k++) {
      const R = (k * 36 + 14) * sc; let d = '';
      for (let i = 0; i <= 90; i++) {
        const a = i / 90 * Math.PI * 2;
        const n = Math.sin(a * 3 + ph + k * .33) * R * .09 + Math.sin(a * 5 + ph * 2 + k * .21) * R * .045 + Math.cos(a * 2 + k * .17 + ph) * R * .07;
        d += (i ? 'L' : 'M') + (cx + Math.cos(a) * (R + n) * 1.4).toFixed(1) + ' ' + (cy + Math.sin(a) * (R + n)).toFixed(1);
      }
      lines += `<path d="${d}Z" class="${k % 5 === 0 ? 'ix' : ''}"/>`;
    }
  });
  const mark = (x, y) => `<g class="mk" transform="translate(${x} ${y})"><circle r="7"/><path d="M-13 0h8M5 0h8M0-13v8M0 5v8"/></g>`;
  return `<svg class="topo" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="tl">${lines}</g>${mark(1010, 250)}${mark(250, 640)}${mark(1180, 560)}</svg>`;
})();
/* ---- landing: product tour (team, progress, locations, planning) ---- */
function tourSection() {
  const T = dict('tour'), people = ['Daniel K.', 'Sara M.', 'Luka B.', 'Mia H.'];
  const ini = n => n.split(' ').map(x => x[0]).join('').slice(0, 2);
  const hue = ['#2F7A18', '#2F5FC4', '#8E5B12', '#6A4FC4'];
  const av = (n, i, s = 30) => `<span class="tav" style="--c:${hue[i % 4]};width:${s}px;height:${s}px">${esc(ini(n))}</span>`;
  const row = (k, ic0, vis, rev) => `<article class="trow ${rev ? 'rev' : ''} rv"><div class="ttx"><span class="tlab">${ic(ic0, 16, 2)} ${esc(T[k + '_l'])}</span><h3>${esc(T[k + '_h'])}</h3><p>${esc(T[k + '_p'])}</p><ul>${T[k + '_b'].map(b => `<li>${ic('check', 15, 2.6)}<span>${esc(b)}</span></li>`).join('')}</ul></div><div class="tvis" aria-hidden="true">${vis}</div></article>`;

  const team = `<div class="tv-team">
    <div class="tcard tlist"><div class="tch"><b>${esc(T.m_team)}</b><span class="tst on"><i></i>${esc(T.m_on)}: 3</span></div>
      ${people.map((n, i) => `<div class="tlr ${i === 1 ? 'sel' : ''}" style="--d:${i}"><span class="tavw">${av(n, i)}<i class="${i < 3 ? 'on' : ''}"></i></span><div class="grow"><b>${esc(n)}</b><span>${esc(T.m_pos[i])} · ${esc(T.m_teams[i < 2 ? 0 : 1])}</span></div></div>`).join('')}</div>
    <div class="tcard tprof"><div class="tpf">${av(people[1], 1, 48)}<div><b>${esc(people[1])}</b><span>${esc(T.m_lead)} · ${esc(T.m_teams[0])}</span></div></div>
      <div class="ttags">${T.m_skills.map(x => `<span>${esc(x)}</span>`).join('')}</div>
      <div class="tkv">${ic('globe', 14)}<span>${esc(T.m_langs)}</span></div>
      <div class="tlic"><span class="tlh">${esc(T.m_lic)}</span><div class="tli">${ic('badge', 15)}<span class="grow">${esc(T.m_l1)}</span><em class="lok">${esc(T.m_l1d)}</em></div><div class="tli">${ic('badge', 15)}<span class="grow">${esc(T.m_l2)}</span><em class="lsoon">${esc(T.m_l2d)}</em></div></div></div>
  </div>`;

  const pr = [[75, 'prog', tr('st_progress')], [100, 'rev', tr('st_review')], [40, 'bad', trn('lateN', 2)]];
  const prog = `<div class="tv-prog">
    <div class="tcard tboard">${pr.map(([v, t, st], i) => `<div class="tbr" style="--d:${i}"><div class="sb"><div class="grow"><b>${esc(T.m_proj[i])}</b><span>${esc(T.m_teams[i])}</span></div><span class="tpill t-${t}">${esc(st)}</span></div><div class="tbar"><i class="t-${t}" style="--w:${v}%"></i></div><span class="tpct">${v}%</span></div>`).join('')}</div>
    <div class="tcard ttime"><div class="tch"><b>${esc(T.m_time)}</b>${ic('clock', 16)}</div>
      ${[[people[0], 0, '6 h 40 min', 83], [people[2], 2, '5 h 15 min', 66]].map(([n, i, t, w], k) => `<div class="ttr" style="--d:${k}">${av(n, i, 26)}<span class="grow">${esc(n)}</span><div class="tmb"><i style="--w:${w}%"></i></div><b class="tn">${t}</b></div>`).join('')}</div>
  </div>`;

  const map = `<div class="tv-map">
    <svg class="tmap" viewBox="0 0 560 400" preserveAspectRatio="xMidYMid slice">
      <rect width="560" height="400" fill="#E9EDE3"/>
      <path d="M-20 300 C 90 270, 160 330, 260 300 S 430 230, 600 260 L600 330 C 450 300, 360 370, 250 360 S 60 330, -20 370Z" fill="#CFE0E6"/>
      <g fill="#DDE3D4">${[[30, 30, 120, 70], [170, 24, 90, 90], [290, 40, 110, 60], [420, 20, 120, 100], [40, 130, 90, 90], [160, 150, 130, 70], [320, 130, 80, 80], [430, 150, 110, 70]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>`).join('')}</g>
      <rect x="160" y="150" width="130" height="70" rx="8" fill="#D3E6C6"/>
      <g fill="none" stroke="#fff" stroke-linecap="round"><path d="M0 115 H560" stroke-width="12"/><path d="M150 0 V400" stroke-width="10"/><path d="M405 0 C 400 120, 420 200, 470 400" stroke-width="10"/><path d="M0 240 H330" stroke-width="7"/><path d="M280 115 V240" stroke-width="6"/></g>
      <path class="troute" d="M60 380 C 120 300, 150 250, 150 200 S 200 175, 222 178" fill="none" stroke="#2F7A18" stroke-width="3.5" stroke-dasharray="7 7" stroke-linecap="round"/>
    </svg>
    <span class="tpin t-prog" style="left:39.6%;top:44.5%;--d:0"><i></i></span>
    <span class="tpin t-rev" style="left:72%;top:20%;--d:1"><i></i></span>
    <span class="tpin t-bad" style="left:83%;top:50%;--d:2"><i></i></span>
    <div class="tcard tpop"><b>${esc(T.m_proj[0])}</b><div class="tpr">${people.slice(0, 3).map((n, i) => av(n, i, 28)).join('')}<span>${esc(T.m_here)}</span></div><span class="tnav">${ic('nav', 14, 2)} ${esc(T.m_nav)}</span></div>
    <div class="tgps">${ic('pin', 14, 2)}<span>${esc(T.m_gps)}</span>${ic('check', 14, 3)}</div>
  </div>`;

  const ws = weekStart(0), dn = [0, 1, 2, 3, 4].map(i => addD(ws, i)), ti = Math.min(4, Math.max(0, (new Date().getDay() + 6) % 7));
  const bars = [[0, 0, 4, 'prog', 0], [1, 0, 1, 'rev', 1], [1, 2, 4, 'prog', 2], [2, 0, 2, 'plan', 2]];
  const plan = `<div class="tv-plan"><div class="tcard tgrid">
    <div class="tgh" style="grid-column:1"></div>${dn.map((d, i) => `<div class="tgh ${i === ti ? 'td' : ''}" style="grid-column:${i + 2}"><span>${esc(cap(fmt({ weekday: 'short' }).format(d)))}</span><b>${d.getDate()}</b></div>`).join('')}
    <div class="tgband" style="grid-column:${ti + 2}"></div>
    ${T.m_teams.map((t, r) => `<div class="tgt" style="grid-row:${r + 2}">${esc(t)}</div>`).join('')}
    ${bars.map(([r, s0, e, t, pi], k) => `<span class="tgb t-${t}" style="grid-row:${r + 2};grid-column:${s0 + 2}/${e + 3};--d:${k}">${esc(T.m_proj[pi])}</span>`).join('')}
  </div></div>`;

  return `<section class="sec2 tour" id="tour"><div class="s2h rv"><h2>${esc(T.h)}</h2><p>${esc(T.p)}</p></div>
    <div class="trows">${row('team', 'team', team, false)}${row('prog', 'dash', prog, true)}${row('map', 'pin', map, false)}${row('plan', 'cal', plan, true)}</div></section>`;
}
function landing() {
  const L = dict('land');
  const demoTasks = L.demoTasks;
  const step = (n, title, text, art) => `<article class="stp rv"><div class="art">${art}</div><div class="stx"><span class="sn">${n}</span><h3>${title}</h3><p>${text}</p></div></article>`;
  const art1 = `<div class="il il1"><div class="ilc"><div class="ilh"><b>${esc(L.ex_tpl)}</b><span>${L.ex_tasks.length}</span></div>${L.ex_tasks.map((x, i) => `<div class="ilr" style="--d:${i}"><i></i>${esc(x)}</div>`).join('')}</div><div class="ilcal"><span>${esc(L.ex_team)}</span><div><i></i></div></div></div>`;
  const art2 = `<div class="il il2"><div class="phone"><div class="scene"><span class="tile"></span><span class="tile"></span><span class="tile"></span><span class="tile"></span><span class="tile"></span><span class="tile"></span></div><svg class="vf" viewBox="0 0 100 100" aria-hidden="true"><path d="M10 26V10h16M74 10h16v16M90 74v16H74M26 90H10V74" fill="none" stroke="#7ED957" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="flash"></span><div class="pcap"><span class="pok">${ic('check', 14, 3)}</span>${esc(L.ex_task)}</div></div></div>`;
  const art3 = `<div class="il il3"><div class="ilc"><div class="ilh"><b>${esc(L.ex_proj)}</b><span class="pill p-done">${esc(tr('st_done'))}</span></div><div class="ith"><i></i><i></i><i></i><i></i></div><div class="seg"><i class="s-done"></i><i class="s-done"></i><i class="s-done"></i><i class="s-done"></i><i class="s-done"></i></div></div><div class="pdf">${ic('file', 22)}<span>PDF</span></div><span class="stamp">${ic('check', 18, 3)}${esc(L.ex_ok)}</span></div>`;
  const TT = dict('tour');
  const feats = [['list', L.f3t, L.f3], ['phone', L.f8t, L.f8], ['edit', L.f9t, L.f9], ['nosig', L.f4t, L.f4], ['file', L.f5t, L.f5], ['shield', L.f6t, L.f6], ['globe', TT.f10t, TT.f10], ['lock', TT.f11t, TT.f11], ['upload', TT.f12t, TT.f12]];
  const soon = INTEL_FEATS.filter(f => !f[2]);
  const caps = INTEL_FEATS.filter(f => f[2]).map(([k, i], n) => `<li class="rv" style="--d:${n % 3}"><span class="ci">${ic(i, 20)}</span><div><div class="ct"><b>${esc(intelF(k).t)}</b><span class="tag on">${esc(L.avail)}</span></div><p>${esc(intelF(k).p)}</p></div></li>`).join('')
    + (soon.length ? `<li class="rv soon" style="--d:2"><span class="ci">${ic('clock', 20)}</span><div><div class="ct"><b>${esc(tr('intelSoon'))}</b></div><div class="soonl">${soon.map(([k]) => `<span>${esc(intelF(k).t)}</span>`).join('')}</div></div></li>` : '');
  const brk = n => Array.from({ length: n }, (_, i) => `<i class="${i === 2 || i === 5 ? 'w' : ''}"></i>`).join('');
  const intel = `<section class="intel" id="intel"><div class="intel-in">
    <div class="ihd rv"><span class="ibig">${INTEL(60, 'live')}</span><div><h2>Proov Intelligence</h2><p>${esc(L.ip)}</p></div></div>
    <div class="igrid">
      <div class="iscan rv" aria-hidden="true"><div class="board"><div class="bhd"><span></span><span></span></div><div class="brow">${brk(8)}<span class="bx b1"><em>${ic('check', 12, 3)} ${esc(L.id1)}</em></span></div><div class="blab"><i></i><i></i><i></i><i></i><span class="bx b2"><em>${ic('check', 12, 3)} ${esc(L.id2)}</em></span></div><div class="brow">${brk(8)}</div><div class="bft"><span class="snl">SN 4471-B<span class="bx b3"><em>${ic('scan', 12, 2.4)} ${esc(L.id3)}: 4471-B</em></span></span></div><span class="scanl"></span></div>
        <div class="iverd">${INTEL(18)}<span>${esc(L.iverdict)}</span>${ic('check', 16, 3)}</div></div>
      <ul class="icaps">${caps}</ul>
    </div></div></section>`;
  return `<div class="pub">
  <header class="pub-top"><a class="logo" href="#/" aria-label="Proov">${LOGO()}</a><div class="acts">${langSel()}<a class="btn btn-o" href="#/prijava">${tr('login')}</a></div></header>
  <main>
  <section class="hero">
    <div class="hbg" aria-hidden="true">${TOPO}</div>
    <div class="hc">
      <h1>${esc(L.h1)}</h1>
      <p class="lead">${esc(L.lead)}</p>
      <div class="acts"><a class="btn btn-p btn-lg" href="#/start">${tr('registerCompany')}</a><button class="btn btn-q btn-lg" type="button" data-act="scroll" data-to="how">${esc(L.cta_how)} ${ic('down', 18, 2.2)}</button></div>
      <p class="freel">${ic('check', 16, 2.6)} ${esc(tr('freeLaunch'))}</p>
      <ul class="facts">${[['phone', L.fact1], ['nosig', L.fact2], ['file', L.fact3]].map(([i, x]) => `<li>${ic(i, 18)}<span>${esc(x)}</span></li>`).join('')}</ul>
    </div>
    <div class="demo" aria-hidden="true">
      <div class="sb"><div><div class="dt">${esc(L.demo_title)}</div><div class="dsub">${esc(L.ex_team)}</div></div><div class="dt dc" id="dcnt">5/8</div></div>
      <div class="seg" id="dseg">${Array.from({ length: 8 }, (_, i) => `<i class="${i < 5 ? 'on' : ''}"></i>`).join('')}</div>
      <div class="dl">${demoTasks.map(x => `<div class="di"><span class="ck">${ic('check', 14, 3)}</span>${esc(x)}</div>`).join('')}</div>
      <div class="lockb" id="dlock">${ic('lock', 18, 2)} ${esc(L.demo_lock)}</div>
    </div>
  </section>
  <section class="sec2" id="how"><div class="s2h rv"><h2>${esc(L.how_h)}</h2><p>${esc(L.how_p)}</p></div>
    <div class="steps3">${step(1, esc(L.s1t), esc(L.s1), art1)}${step(2, esc(L.s2t), esc(L.s2), art2)}${step(3, esc(L.s3t), esc(L.s3), art3)}</div></section>
  ${tourSection()}
  ${intel}
  <section class="sec2"><div class="s2h rv"><h2>${esc(L.feat_h)}</h2></div>
    <div class="feat">${feats.map(([i, h, p], n) => `<div class="ft rv" style="--d:${n % 3}"><span class="fi">${ic(i, 22)}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div></section>
  ${svSection()}
  <section class="sec2 who rv"><div class="s2h"><h2>${esc(L.who_h)}</h2><p>${esc(L.who_p)}</p></div>
    <div class="chips">${IND_KEYS.filter(k => k !== 'ot').map(k => `<span class="chip st">${esc(indName(k))}</span>`).join('')}</div></section>
  <section class="sec2 faq" id="faq"><div class="s2h rv"><h2>${esc(tr('faq_h'))}</h2></div>
    <div class="faql rv">${dict('faq').map(([q, a]) => `<details><summary>${esc(q)}${ic('down', 18, 2)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
    <p class="faqc rv">${tr('faq_contact', { email: `<a href="mailto:${esc(window.PROOV_PROVIDER.email)}?subject=Proov">${esc(window.PROOV_PROVIDER.email)}</a>` })}</p></section>
  <section class="cta2 rv"><div>${MARK(40, true)}<h2>${esc(L.end_h)}</h2><p>${esc(L.end_p)}</p></div><a class="btn btn-g btn-lg" href="#/start">${tr('registerCompany')}</a></section>
  </main>
  <footer class="pub-foot"><span class="row" style="gap:8px">${MARK(18)}<span>Proov</span></span>${legalLinks()}<nav class="legl" aria-label="${esc(tr('language'))}">${LANGS.map(([k, n]) => `<a href="/${k}/" hreflang="${k}">${n}</a>`).join('')}</nav>${BYH()}</footer></div>`;
}

/* ---------- landing: "one job, one visit" savings section ----------
   Proov's money case: crews don't go back to a finished job and inspectors don't come twice.
   All numbers come from the visitor's sliders; we compare against the largest plan. */
const SV_PRICE = 349;
const sv = { r: 6, i: 2, rc: 350, ic: 1500, pv: 80 };
const SV_MAIN = [['r', 0, 30, 1, 'sv_r', 'sv_rS'], ['i', 0, 10, 1, 'sv_i', 'sv_iS']];
const SV_ASSUME = [['rc', 100, 1000, 25, 'sv_rc', 'sv_rcS'], ['ic', 300, 5000, 100, 'sv_ic', 'sv_icS'], ['pv', 30, 100, 5, 'sv_prev', '']];
const eur = n => new Intl.NumberFormat(loc(), { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(Math.round(n));
const num1 = n => new Intl.NumberFormat(loc(), { maximumFractionDigits: 1 }).format(n);
const svFmt = (k, v) => k === 'rc' || k === 'ic' ? eur(v) : k === 'pv' ? v + ' %' : String(v);
function svCalc() {
  const lossA = sv.r * sv.rc + sv.i * sv.ic, kept = lossA * sv.pv / 100, lossB = lossA - kept, save = kept - SV_PRICE;
  return { lossA, lossB, kept, save, year: save * 12, days: kept > 0 ? Math.max(1, Math.ceil(SV_PRICE / (kept / 30))) : null, r2: sv.r * (100 - sv.pv) / 100, i2: sv.i * (100 - sv.pv) / 100 };
}
const svNode = (x, icon, label, cls = '') => `<g class="nd ${cls}" transform="translate(${x} 64)"><circle r="25"/><g transform="translate(-12 -12)">${ic(icon, 24, 1.9)}</g><text y="48">${esc(label)}</text>${cls === 'good' || cls === 'bad' ? `<g class="bdg" transform="translate(18 -18)"><circle r="10"/><g transform="translate(-7 -7)">${ic(cls === 'good' ? 'check' : 'x', 14, 3.2)}</g></g>` : ''}</g>`;
const VAN = `<g class="van"><rect x="-17" y="-12" width="24" height="14" rx="3"/><path d="M7 -8h6l4 5v5H7z"/><circle cx="-10" cy="3" r="3.4"/><circle cx="10" cy="3" r="3.4"/></g>`;
function svSection() {
  const T = k => esc(tr(k)), slider = ([k, min, max, st, lab, sub]) => `<div class="rs"><div class="rsh"><label for="sv_${k}">${T(lab)}</label><output id="svo_${k}" for="sv_${k}">${svFmt(k, sv[k])}</output></div>
    <input type="range" id="sv_${k}" data-sv="${k}" min="${min}" max="${max}" step="${st}" value="${sv[k]}" style="--f:${(sv[k] - min) / (max - min) * 100}%">${sub ? `<span class="rss">${T(sub)}</span>` : ''}</div>`;
  const lane = (bad, xs, W) => {
    const [x1, x2, x3, x4] = xs, h = Math.round((x2 - x1) * .3);
    const pathA = `M${x1} 64 L${x2} 64 C${x2 - h} -4 ${x1 + h} -4 ${x1} 64 L${x2} 64 L${x3} 64 C${x3 - h} 132 ${x2 + h} 132 ${x2} 64 L${x3 - 44} 64`;
    const vanA = `<g><animateMotion dur="9s" repeatCount="indefinite" path="${pathA}" keyPoints="0;1;1" keyTimes="0;.86;1" calcMode="linear"/>${VAN}</g>`;
    const vanB = `<g><animateMotion dur="6s" repeatCount="indefinite" path="M${x1} 64 L${x4 - 44} 64" keyPoints="0;1;1" keyTimes="0;.62;1" calcMode="linear"/>${VAN}</g>`;
    return bad ? `<svg class="lane" viewBox="0 0 ${W} 132" aria-hidden="true">
      <path class="ln" d="M${x1} 64H${x3}"/><path class="ln wait" d="M${x3} 64H${x4}"/>
      <path class="arc" d="M${x2} 64 C${x2 - h} -4 ${x1 + h} -4 ${x1} 64"/><path class="arc" d="M${x3} 64 C${x3 - h} 132 ${x2 + h} 132 ${x2} 64"/>
      ${vanA}${svNode(x1, 'firm', tr('sv_n1'))}${svNode(x2, 'house', tr('sv_n2'))}${svNode(x3, 'insp', tr('sv_n3'), 'bad')}${svNode(x4, 'euro', tr('sv_n4'), 'off')}</svg>`
    : `<svg class="lane" viewBox="0 0 ${W} 132" aria-hidden="true">
      <path class="ln ok" d="M${x1} 64H${x4}"/>
      ${vanB}${svNode(x1, 'firm', tr('sv_n1'))}${svNode(x2, 'house', tr('sv_n2'), 'good')}${svNode(x3, 'insp', tr('sv_n3'), 'good')}${svNode(x4, 'euro', tr('sv_n4'), 'good')}</svg>`;
  };
  const laneA = `<div class="dk">${lane(true, [60, 280, 500, 640], 700)}</div><div class="mb">${lane(true, [34, 150, 266, 368], 402)}</div>`;
  const laneB = `<div class="dk">${lane(false, [60, 280, 500, 640], 700)}</div><div class="mb">${lane(false, [34, 150, 266, 368], 402)}</div>`;
  return `<section class="sv rv" id="usteda"><div class="sv-in">
    <div class="svh"><h2>${T('sv_h')}</h2><p>${T('sv_p')}</p></div>
    <div class="lanes">
      <div class="lanec a"><div class="lh"><span class="tagx neg">${ic('x', 14, 3)} ${T('sv_without')}</span><span class="lsum" id="svsumA"></span></div>${laneA}
        <ul class="lchips"><li class="neg">${ic('cam', 15, 2)} ${T('sv_a1')}</li><li class="neg">${ic('refresh', 15, 2)} ${T('sv_a2')}</li><li class="neg">${ic('alert', 15, 2)} ${T('sv_a3')}</li></ul></div>
      <div class="lanec b"><div class="lh"><span class="tagx pos">${ic('check', 14, 3)} ${T('sv_with')}</span><span class="lsum">${T('sv_bSum')}</span></div>${laneB}
        <ul class="lchips"><li class="pos">${ic('cam', 15, 2)} ${T('sv_b1')}</li><li class="pos">${ic('file', 15, 2)} ${T('sv_b2')}</li><li class="pos">${ic('check', 15, 2.6)} ${T('sv_b3')}</li></ul></div>
    </div>
    <div class="svcalc">
      <div class="svbig" aria-live="polite">
        <span class="k">${T('sv_big')}</span>
        <span class="v" id="svtot">0</span>
        <span class="y" id="svyear"></span>
        <div class="svbars">
          <div class="br a"><span class="bl">${T('sv_barA')}</span><div class="bt"><i id="svba"></i></div><b id="svla"></b></div>
          <div class="br b"><span class="bl">${T('sv_barB')}</span><div class="bt"><i id="svbb"></i><i class="p" id="svbp"></i></div><b id="svlb"></b></div>
        </div>
        <span class="pay" id="svpay"></span>
      </div>
      <div class="svctl"><div class="svmini" aria-hidden="true"><span>${T('sv_big')}</span><b id="svtot2"></b></div><h3>${T('sv_calcH')}</h3>${SV_MAIN.map(slider).join('')}
        <details class="roia"><summary>${ic('edit', 15, 2)} ${T('sv_assume')}${ic('down', 16, 2)}</summary><div>${SV_ASSUME.map(slider).join('')}</div></details>
        <p class="roin" id="svnote"></p></div>
    </div></div></section>`;
}
let svShown = 0, svRaf;
function svUpdate(animate = true) {
  const box = document.getElementById('usteda'); if (!box) return;
  const c = svCalc(), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, top = Math.max(c.lossA, c.lossB + SV_PRICE, 1);
  document.getElementById('svsumA').textContent = tr('sv_aSum', { r: sv.r, i: sv.i });
  document.getElementById('svyear').textContent = c.save > 0 ? tr('sv_year', { v: eur(c.year) }) : '';
  document.getElementById('svba').style.width = (c.lossA / top * 100) + '%';
  document.getElementById('svbb').style.width = (c.lossB / top * 100) + '%';
  document.getElementById('svbp').style.width = (SV_PRICE / top * 100) + '%';
  document.getElementById('svla').textContent = eur(c.lossA);
  document.getElementById('svlb').textContent = eur(c.lossB) + ' + ' + eur(SV_PRICE);
  document.getElementById('svpay').innerHTML = c.save > 0 && c.days ? `${ic('clock', 16, 2.2)} ${esc(tr('sv_pay', { n: c.days }))}` : esc(tr('sv_payNo'));
  document.getElementById('svnote').textContent = tr('sv_note', { price: eur(SV_PRICE), p: sv.pv });
  box.classList.toggle('loss', c.save <= 0);
  document.getElementById('svtot2').textContent = eur(Math.max(0, c.save));
  cancelAnimationFrame(svRaf);
  const el = document.getElementById('svtot'), to = Math.max(0, c.save), from = svShown;
  if (!animate || reduce) { el.textContent = eur(to); svShown = to; return; }
  const t0 = performance.now(), d = 700;
  const tick = now => { const k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 3), v = from + (to - from) * e; el.textContent = eur(v); svShown = v; if (k < 1) svRaf = requestAnimationFrame(tick); };
  svRaf = requestAnimationFrame(tick);
}
let demoT, revObs;
function runLanding() {
  clearTimeout(demoT);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rv = app.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) rv.forEach(x => x.classList.add('in'));
  else {
    if (revObs) revObs.disconnect();
    revObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); } }), { threshold: .2, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(x => revObs.observe(x));
  }
  svShown = 0;
  const sb2 = document.getElementById('usteda');
  if (sb2) {
    svUpdate(false);
    if (!reduce && 'IntersectionObserver' in window) { document.getElementById('svtot').textContent = eur(0); svShown = 0; sb2.classList.add('pre'); const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); sb2.classList.remove('pre'); svUpdate(true); } }, { threshold: .3 }); o.observe(sb2.querySelector('.svcalc')); }
  }
  if (reduce) return;
  let n = 5;
  const step = () => {
    const seg = document.getElementById('dseg'); if (!seg) return;
    if (n < 8) {
      seg.children[n].classList.add('on'); document.querySelectorAll('.demo .di')[n - 5].classList.add('on');
      n++; document.getElementById('dcnt').textContent = n + '/8';
      if (n === 8) { const l = document.getElementById('dlock'); l.classList.add('go'); l.innerHTML = ic('check', 18, 2.6) + ' ' + esc(dict('land').demo_go); }
      demoT = setTimeout(step, 900);
    }
  };
  demoT = setTimeout(step, 1100);
}

/* ================= auth pages ================= */
function sideHtml(cur) {
  const steps = [tr('w_s1'), tr('w_s2'), tr('w_s3'), tr('w_s4')];
  return `<aside class="side ${cur ? '' : 'sp'}">${TOPO}<a class="logo dk" href="#/" aria-label="Proov">${LOGO(26, true)}</a>
    ${cur ? `<ol class="steps">${steps.map((s, i) => `<li class="${i + 1 < cur ? 'done' : i + 1 === cur ? 'cur' : ''}"><span class="n">${i + 1 < cur ? ic('check', 14, 3) : i + 1}</span>${esc(s)}</li>`).join('')}</ol>` : ''}
    <div class="grow"></div><p class="quote">${esc(tr('quote'))}</p>${BYH(true)}</aside>`;
}
/* Password field with a show/hide button. */
const pwInput = (id, ac, extra = '') => `<div class="pww"><input id="${id}" name="password" type="password" autocomplete="${ac}" required ${extra}><button class="pweye" type="button" data-act="pweye" data-for="${id}" aria-label="${esc(tr('showPw'))}" aria-pressed="false">${ic('eye', 18, 2)}</button></div>`;
const formTop = () => `<div class="ftop"><a class="logo mlogo" href="#/" aria-label="Proov">${LOGO(24)}</a>${langSel()}</div>`;
function login() {
  return `<div class="split">${sideHtml(0)}<div class="formwrap"><form class="form" data-form="login" novalidate>${formTop()}
    <h1>${tr('login')}</h1>
    <div class="fld"><label for="le">${tr('email')}</label><input id="le" name="email" type="email" autocomplete="email" required value="${esc(ui.loginEmail || '')}"></div>
    <div class="fld"><label for="lp">${tr('password')}</label>${pwInput('lp', 'current-password')}</div>
    <div class="lrow2"><label class="tg rem"><input type="checkbox" name="remember" ${remembered() ? 'checked' : ''}> <span>${tr('rememberMe')}</span></label><a class="fgt" href="#/lozinka" data-keep-email>${tr('forgotPw')}</a></div>
    <div class="err" role="alert"></div>
    <button class="btn btn-p btn-lg btn-w" type="submit">${tr('loginBtn')}</button>
    <p class="foot">${tr('noAccount')} <a href="#/start">${tr('registerCompany')}</a></p>
    <p class="hint" style="text-align:center">${tr('workersViaLink')}</p>
    ${legalLinks('sm')}
  </form></div></div>`;
}
function wizard() {
  const w = ui.wiz, st = w.step;
  const ms = `<div class="mstep" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>`;
  let b;
  if (st === 1) b = `<h1>${tr('registerCompany')}</h1><p class="sub freew">${esc(tr('freeLaunch'))}</p>
    <div class="fld"><label for="w1n">${tr('fullName')}</label><input id="w1n" maxlength="80" name="name" autocomplete="name" required data-b="wiz.name" value="${esc(w.name || '')}"></div>
    <div class="fld"><label for="w1e">${tr('email')}</label><input id="w1e" maxlength="254" name="email" type="email" autocomplete="email" required data-b="wiz.email" value="${esc(w.email || '')}"></div>
    <div class="fld"><label for="w1p">${tr('password')}</label>${pwInput('w1p', 'new-password', 'maxlength="128" minlength="8"')}<span class="hint">${tr('pwHint')}</span></div>
    <label class="tg terms"><input type="checkbox" name="terms" required data-b="wiz.terms" ${w.terms ? 'checked' : ''}> <span>${tr('termsAgree', { terms: `<a href="#/uslovi" target="_blank" rel="noopener">${esc(LG().terms.title)}</a>`, privacy: `<a href="#/privatnost" target="_blank" rel="noopener">${esc(LG().privacy.title)}</a>` })}</span></label>
    <div class="err" role="alert"></div>
    <button class="btn btn-p btn-lg btn-w" type="submit">${tr('continue')}</button>
    <p class="foot">${tr('haveAccount')} <a href="#/prijava">${tr('loginBtn')}</a></p>`;
  else if (st === 2) b = `<h1>${tr('w2h')}</h1>
    <div class="fld"><label for="w2n">${tr('companyName')}</label><input id="w2n" maxlength="160" name="org" autocomplete="organization" required value="${esc(w.org || '')}"></div>
    <div class="fld"><span class="lbl" id="indl">${tr('industry')}</span><div class="chips" role="group" aria-labelledby="indl">${IND_KEYS.map(i => `<button type="button" class="chip" data-act="ind" data-v="${i}" aria-pressed="${w.industry === i}">${esc(indName(i))}</button>`).join('')}</div></div>
    <div class="fld"><label for="w2c">${tr('city')}</label><input id="w2c" maxlength="80" name="city" autocomplete="address-level2" value="${esc(w.city || '')}"></div>
    <div class="err" role="alert"></div>
    <button class="btn btn-p btn-lg btn-w" type="submit">${tr('continue')}</button>`;
  else if (st === 3) b = `<h1>${tr('w3h')}</h1><p class="sub">${tr('w3sub')}</p>
    <div class="stack" style="gap:10px">${w.teams.map((t, i) => `<div class="trow"><input class="inp" aria-label="${esc(tr('teamName'))} ${i + 1}" data-b="wiz.teams.${i}.name" value="${esc(t.name)}" placeholder="${esc(tr('teamName'))}"><label class="tg"><input type="checkbox" data-b="wiz.teams.${i}.sub" ${t.sub ? 'checked' : ''}> ${tr('subcontractor')}</label>${w.teams.length > 1 ? `<button type="button" class="ibtn" data-act="wteam-del" data-i="${i}" aria-label="${esc(tr('remove'))}">${ic('x', 18)}</button>` : ''}</div>`).join('')}</div>
    <button type="button" class="addt" data-act="wteam-add">${ic('plus', 18, 2)} ${tr('addTeam')}</button>
    <div class="err" role="alert"></div>
    <button class="btn btn-p btn-lg btn-w" type="submit">${tr('continue')}</button>`;
  else {
    const solar = w.industry === 'so';
    const match = s => solar ? s.ind.includes('so') : (s.ind.includes(w.industry) || s.ind.includes('*'));
    // Solar companies see the solar set; others see the general set as before.
    const list = STARTER.filter(s => solar ? (s.ind.includes('so') || s.ind.includes('*')) : !s.ind.includes('so')).sort((a, b) => match(b) - match(a));
    if (!w.picks || w.picksFor !== w.industry) { w.picks = list.filter(match).map(s => s.k); w.picksFor = w.industry; }
    b = `<h1>${tr('w4h')}</h1><p class="sub">${tr('w4sub')}</p>
      <div class="tplpick">${list.map(s => { const x = starter(s.k); return `<label class="tpc"><input type="checkbox" data-act="pick" value="${s.k}" ${w.picks.includes(s.k) ? 'checked' : ''}><span class="grow"><b>${esc(x.name)}</b><span class="xs mut">${esc(trn('nTasks', x.tasks.length))}: ${esc(x.tasks.slice(0, 3).map(t => t[0]).join(', '))}…</span></span></label>`; }).join('')}</div>
      <div class="err" role="alert"></div>
      <button class="btn btn-g btn-lg btn-w" type="submit">${ic('check', 20, 2.4)} ${tr('openProov')}</button>`;
  }
  return `<div class="split">${sideHtml(st)}<div class="formwrap"><form class="form" data-form="wiz" novalidate>${formTop()}${ms}${b}</form></div></div>`;
}
function suspendedView() {
  return `<div class="split">${sideHtml(0)}<div class="formwrap"><div class="form">${formTop()}
    <h1>${tr('suspH')}</h1><p class="sub">${esc(tr('suspP', { org: S.org.name }))}</p>${S.org.suspended_reason ? `<p class="sub">${esc(tr('suspReason', { r: S.org.suspended_reason }))}</p>` : ''}
    <a class="btn btn-o btn-lg btn-w" href="mailto:info@proovsite.com">info@proovsite.com</a><button class="btn btn-o btn-lg btn-w" data-act="logout">${tr('logout')}</button></div></div></div>`;
}
function noAccess() {
  return `<div class="split">${sideHtml(0)}<div class="formwrap"><div class="form">${formTop()}
    <h1>${tr('noAccessH')}</h1><p class="sub">${tr('noAccessP')}</p>
    <a class="btn btn-p btn-lg btn-w" href="#/start">${tr('registerCompany')}</a><button class="btn btn-o btn-lg btn-w" data-act="logout">${tr('logout')}</button></div></div></div>`;
}
/* ---- e-mail confirmation and password reset ---- */
const authCard = body => `<div class="split">${sideHtml(0)}<div class="formwrap">${body}</div></div>`;
function forgotView() {
  if (ui.forgotSent) return authCard(`<div class="form">${formTop()}<span class="aico">${ic('mail', 26, 1.8)}</span><h1>${tr('fpSentH')}</h1><p class="sub">${tr('fpSentP', { email: `<b>${esc(ui.forgotSent)}</b>` })}</p><a class="btn btn-o btn-lg btn-w" href="#/prijava">${tr('backToLogin')}</a></div>`);
  return authCard(`<form class="form" data-form="forgot" novalidate>${formTop()}
    <h1>${tr('fpH')}</h1><p class="sub">${tr('fpP')}</p>
    <div class="fld"><label for="fe">${tr('email')}</label><input id="fe" name="email" type="email" maxlength="254" autocomplete="email" required value="${esc(ui.forgotEmail || '')}"></div>
    <div class="err" role="alert"></div>
    <button class="btn btn-p btn-lg btn-w" type="submit">${tr('fpBtn')}</button>
    <p class="foot"><a href="#/prijava">${tr('backToLogin')}</a></p></form>`);
}
function resetView(token) {
  const st = ui.reset && ui.reset.token === token ? ui.reset.state : 'check';
  if (st === 'check') { checkReset(token); return authCard(`<div class="form">${formTop()}${loadingView()}</div>`); }
  if (st === 'bad' || st === 'expired') return authCard(`<div class="form">${formTop()}<h1>${tr(st === 'bad' ? 'rpBadH' : 'rpExpH')}</h1><p class="sub">${tr('rpBadP')}</p><a class="btn btn-p btn-lg btn-w" href="#/lozinka">${tr('fpBtn')}</a><p class="foot"><a href="#/prijava">${tr('backToLogin')}</a></p></div>`);
  return authCard(`<form class="form" data-form="reset" data-token="${esc(token)}" novalidate>${formTop()}
    <h1>${tr('rpH')}</h1><p class="sub">${tr('rpP')}</p>
    <div class="fld"><label for="rp1">${tr('newPw')}</label><input id="rp1" name="password" type="password" minlength="8" maxlength="128" autocomplete="new-password" required><span class="hint">${tr('pwHint')}</span></div>
    <div class="fld"><label for="rp2">${tr('repeatPw')}</label><input id="rp2" name="password2" type="password" minlength="8" maxlength="128" autocomplete="new-password" required></div>
    <div class="err" role="alert"></div>
    <button class="btn btn-p btn-lg btn-w" type="submit">${tr('rpBtn')}</button></form>`);
}
async function checkReset(token) {
  ui.reset = { token, state: 'wait' };
  let state = 'ok';
  try { await fn({ action: 'reset_check', token }); } catch (e) { state = /expired/.test(String(e && e.message)) ? 'expired' : (/fetch|network/i.test(String(e && e.message)) ? 'ok' : 'bad'); }
  if (ui.reset && ui.reset.token === token) { ui.reset.state = state; ui.last = null; render(); }
}
function confirmView(token) {
  const c = ui.confirm && ui.confirm.token === token ? ui.confirm : null;
  if (!c) { runConfirm(token); return authCard(`<div class="form">${formTop()}${loadingView(tr('confirming'))}</div>`); }
  if (c.state === 'wait') return authCard(`<div class="form">${formTop()}${loadingView(tr('confirming'))}</div>`);
  if (c.state === 'ok') return authCard(`<div class="form">${formTop()}<span class="aico ok">${ic('check', 26, 2.4)}</span><h1>${tr('cfOkH')}</h1><p class="sub">${tr('cfOkP')}</p><a class="btn btn-p btn-lg btn-w" href="${S.session ? '#/' : '#/prijava'}">${S.session ? tr('continue') : tr('loginBtn')}</a></div>`);
  return authCard(`<div class="form">${formTop()}<h1>${tr(c.state === 'expired' ? 'cfExpH' : 'cfBadH')}</h1><p class="sub">${tr('cfBadP')}</p>${S.session ? `<button class="btn btn-p btn-lg btn-w" type="button" data-act="resend-verify">${tr('resendMail')}</button>` : `<a class="btn btn-p btn-lg btn-w" href="#/prijava">${tr('loginBtn')}</a>`}</div>`);
}
async function runConfirm(token) {
  ui.confirm = { token, state: 'wait' };
  let state = 'ok';
  try { await fn({ action: 'verify', token }); if (S.session) { const r = await sb.auth.refreshSession(); if (r.data && r.data.session) S.session = r.data.session; if (!S.me) await loadMembership().catch(() => {}); } }
  catch (e) { state = /expired/.test(String(e && e.message)) ? 'expired' : 'bad'; }
  if (ui.confirm && ui.confirm.token === token) { ui.confirm.state = state; ui.last = null; render(); }
}
const needsVerify = () => {
  const u = S.session && S.session.user; if (!u) return false;
  const md = u.user_metadata || {}, am = u.app_metadata || {};
  if (md.invited || am.ev || String(u.email || '').endsWith('@radnik.proov.ba')) return false;
  return Date.parse(u.created_at) > VERIFY_SINCE;
};
function verifyGate() {
  const email = (S.session && S.session.user && S.session.user.email) || '';
  startVerifyPoll();
  return authCard(`<div class="form">${formTop()}<span class="aico">${ic('mail', 26, 1.8)}</span>
    <h1>${tr('vgH')}</h1><p class="sub">${tr('vgP', { email: `<b>${esc(email)}</b>` })}</p>
    <p class="hint">${tr('vgSpam')}</p>
    <button class="btn btn-p btn-lg btn-w" type="button" data-act="check-verify">${tr('vgDone')}</button>
    <button class="btn btn-o btn-lg btn-w" type="button" data-act="resend-verify">${tr('resendMail')}</button>
    <p class="foot">${tr('vgWrong')} <button class="lnk" type="button" data-act="logout">${tr('logout')}</button></p></div>`);
}
let verifyPoll = null;
function startVerifyPoll() {
  if (verifyPoll) return;
  verifyPoll = setInterval(async () => {
    if (!S.session || !needsVerify()) { clearInterval(verifyPoll); verifyPoll = null; return; }
    if (document.hidden) return;
    await checkVerified(false);
  }, 6000);
}
let checkingVerify = false;
async function checkVerified(tell) {
  if (checkingVerify) return false;
  checkingVerify = true;
  try { return await checkVerifiedNow(tell); } finally { checkingVerify = false; }
}
async function checkVerifiedNow(tell) {
  const r = await sb.auth.refreshSession().catch(() => null);
  if (r && r.data && r.data.session) S.session = r.data.session;
  if (!needsVerify()) { if (!S.me) await loadMembership().catch(() => {}); ui.last = null; render(); toast(tr('cfOkH')); return true; }
  if (tell) toast(tr('vgNotYet'));
  return false;
}
const loadingView = (t = '') => `<div class="loading"><span class="ldm">${MARK(56)}</span>${t ? `<span>${esc(t)}</span>` : ''}</div>`;

/* ================= manager shell ================= */
const NAV = [['', 'nav_overview', 'grid'], ['projekti', 'nav_projects', 'folder'], ['kalendar', 'nav_calendar', 'cal'], ['sabloni', 'nav_templates', 'list'], ['tim', 'nav_team', 'team'], ['historija', 'nav_history', 'hist']];
const railMini = () => { try { return localStorage.getItem('proov-rail') === 'mini'; } catch (_) { return false; } };
function shell({ active, title, sub, body, actions, mact, noHead }) {
  const rc = S.projects.filter(p => p.status === 'review').length;
  const nav = NAV.map(([k, l, i]) => `<a href="#/${k}" title="${esc(tr(l))}" ${k === active ? 'aria-current="page"' : ''}>${ic(i)}<span class="rl">${tr(l)}</span>${k === '' && rc ? `<span class="badge rl">${rc}</span>` : ''}</a>`).join('');
  const tabs = NAV.filter(([k]) => k !== 'historija').map(([k, l, i]) => `<a href="#/${k}" ${k === active ? 'aria-current="page"' : ''}>${ic(i, 22)}<span>${tr(l)}</span>${k === '' && rc ? `<em>${rc}</em>` : ''}</a>`).join('');
  const mini = railMini();
  return `<div class="shell ${mini ? 'rmini' : ''}">
  <aside class="rail"><div class="rtop"><a class="logo" href="#/" aria-label="Proov">${LOGO(22)}</a><button class="rtog" type="button" data-act="rail" aria-expanded="${!mini}" title="${esc(tr(mini ? 'showMenu' : 'hideMenu'))}" aria-label="${esc(tr(mini ? 'showMenu' : 'hideMenu'))}">${ic('panel', 19)}</button></div><nav class="nav" aria-label="${esc(tr('menu'))}">${nav}</nav>
    <div class="rbot nav"><a href="#/postavke" title="${esc(tr('settings'))}" ${active === 'postavke' ? 'aria-current="page"' : ''}>${ic('gear')}<span class="rl">${tr('settings')}</span></a></div>
    <a class="orgb" href="#/postavke" title="${esc(S.org.name)}">${ORGAV()}<span class="grow rl"><span class="on" style="display:block">${esc(S.org.name)}</span><span class="xs mut">${esc(S.me.name)}</span></span></a></aside>
  <main class="main">
    <div class="mtop"><h1>${esc(title)}</h1><div class="acts">${mact || ''}<a class="avl" href="#/postavke" aria-label="${esc(tr('settings'))}" style="text-decoration:none">${ORGAV()}</a></div></div>
    <div class="gsw">${gsBar()}</div>
    ${S.snapAt || !navigator.onLine ? `<div class="mofl">${offBanner()}</div>` : ''}${noHead ? `<h1 class="vh">${esc(title)}</h1>` : `<div class="head only-d"><div>${sub ? `<div class="dt">${sub}</div>` : ''}<h1>${esc(title)}</h1></div>${actions ? `<div class="acts">${actions}</div>` : ''}</div>`}
    ${body}
    <nav class="tabbar" aria-label="${esc(tr('menu'))}">${tabs}</nav>
  </main></div>`;
}

/* ---------- global search (managers): projects, tasks, people, teams, templates, pages ---------- */
const fold = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').replace(/ß/g, 'ss').toLowerCase();
function gsFind(q) {
  const toks = fold(q).split(/\s+/).filter(Boolean); if (!toks.length) return [];
  const hit = (...fields) => { const hay = fold(fields.join(' ')); if (!toks.every(t => hay.includes(t))) return 0; const first = fold(fields[0]); return toks.some(t => first.startsWith(t)) ? 3 : toks.every(t => first.includes(t)) ? 2 : 1; };
  const out = [], add = (g, list, n = 6) => { const l = list.filter(x => x.sc).sort((a, b) => b.sc - a.sc).slice(0, n); if (l.length) out.push({ g, l }); };
  add('gs_projects', S.projects.map(p => { const g = prog(p); return { sc: hit(p.name, p.address, p.scope, teamName(p.team_id), secsOf(p.id).map(x => x.name).join(' ')), href: '#/projekti/' + p.id, icon: 'folder', t: p.name, sub: [p.address, tr('dueShort', { d: fDay(p.due_date) })].filter(Boolean).join(' · '), right: `${pill(p)}<span class="gsn">${g.done}/${g.total}</span>` }; }));
  add('gs_tasks', S.tasks.map(t => { const p = P(t.project_id); if (!p) return {}; const sec = (S.sections || []).find(x => x.id === t.section_id); return { sc: hit(t.title, p.name, sec ? sec.name : '', (t.checklist || []).join(' '), namesOf(peopleOf(t))), href: '#/projekti/' + p.id, icon: t.status === 'done' ? 'check' : t.photo_required ? 'cam' : 'list', t: t.title, sub: [p.name, sec ? sec.name : '', peopleOf(t).length ? namesOf(peopleOf(t)) : ''].filter(Boolean).join(' · '), right: `<span class="gst ${t.status}">${esc(tr(t.status === 'done' ? 'f_done' : t.status === 'rejected' ? 'tl_rework' : 'f_todo'))}</span>` }; }), 8);
  add('gs_people', S.members.filter(m => !m.erased_at).map(m => ({ sc: hit(m.name, m.position, teamName(m.team_id), m.role !== 'worker' ? tr('r_' + m.role) : ''), href: '#/radnik/' + m.id, av: m, t: m.name, sub: [m.position, m.team_id ? teamName(m.team_id) : '', m.role !== 'worker' ? tr('r_' + m.role) : '', m.active ? '' : tr('inactive')].filter(Boolean).join(' · ') })));
  add('gs_teams', S.teams.map(x => ({ sc: hit(x.name), href: '#/tim/ekipe', icon: 'team', t: x.name, sub: trn('nPeople', S.members.filter(m => m.team_id === x.id && m.active).length) })), 4);
  add('gs_templates', S.templates.map(x => ({ sc: hit(x.name, x.scope, x.template_tasks.map(z => z.title).join(' ')), href: '#/sabloni/' + x.id, icon: 'list', t: x.name, sub: trn('nTasks', x.template_tasks.length) })), 5);
  const pages = [['', 'nav_overview', 'grid'], ['projekti', 'nav_projects', 'folder'], ['kalendar', 'nav_calendar', 'cal'], ['sabloni', 'nav_templates', 'list'], ['tim', 'nav_team', 'team'], ['historija', 'nav_history', 'hist'], ['postavke', 'settings', 'gear']];
  add('gs_pages', pages.map(([k, l, i]) => ({ sc: hit(tr(l)), href: '#/' + k, icon: i, t: tr(l) })).concat([{ sc: hit(tr('newProject')), act: 'new-project', icon: 'plus', t: tr('newProject') }]), 4);
  return out;
}
function gsBar() {
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || '');
  return `<button type="button" class="gsb" data-act="gs-open" aria-haspopup="dialog">${ic('search', 20, 2.2)}<span class="grow">${tr('gs_ph')}</span><kbd>${mac ? '⌘' : 'Ctrl'} K</kbd></button>`;
}
let gsSel = 0;
function gsOpen(q = '') {
  let box = document.getElementById('gs');
  if (!box) { box = document.createElement('div'); box.id = 'gs'; document.body.appendChild(box); }
  box.innerHTML = `<div class="gsbg" data-gs="close"></div><div class="gsp" role="dialog" aria-modal="true" aria-label="${esc(tr('gs_title'))}">
    <div class="gsi">${ic('search', 22, 2.2)}<input id="gsq" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(tr('gs_ph'))}" aria-controls="gsr" value="${esc(q)}"><button type="button" class="gsx" data-gs="close" aria-label="${esc(tr('close'))}">Esc</button></div>
    <div id="gsr" class="gsr" role="listbox"></div></div>`;
  box.hidden = false; document.documentElement.classList.add('gs-on');
  const inp = box.querySelector('#gsq'); inp.focus(); inp.select(); gsRender(inp.value);
}
function gsClose() { const box = document.getElementById('gs'); if (box) { box.hidden = true; box.innerHTML = ''; } document.documentElement.classList.remove('gs-on'); }
function gsRender(q) {
  const r = document.getElementById('gsr'); if (!r) return;
  const groups = gsFind(q); gsSel = 0; let i = 0;
  if (!q.trim()) { r.innerHTML = `<div class="gse"><p>${esc(tr('gs_hint'))}</p><div class="gsch">${S.projects.filter(p => p.status !== 'completed').slice(0, 5).map(p => `<a href="#/projekti/${p.id}" data-gs="go">${ic('folder', 15, 2)} ${esc(p.name)}</a>`).join('')}</div></div>`; return; }
  if (!groups.length) { r.innerHTML = `<div class="gse"><p>${esc(tr('gs_none', { q: q.trim() }))}</p></div>`; return; }
  r.innerHTML = groups.map(({ g, l }) => `<div class="gsg"><h3>${esc(tr(g))}</h3>${l.map(x => `<a class="gsit" id="gsi${i}" data-i="${i++}" role="option" ${x.act ? `href="#" data-gs-act="${x.act}"` : `href="${x.href}"`} data-gs="go">
      ${x.av ? AV(x.av, 32) : `<span class="gsic">${ic(x.icon, 17, 2)}</span>`}<span class="grow"><b>${gsMark(x.t, q)}</b>${x.sub ? `<span>${gsMark(x.sub, q)}</span>` : ''}</span>${x.right || ''}${ic('back', 16, 2)}</a>`).join('')}</div>`).join('');
  gsMove(0);
}
// Highlight the matched words, accent-insensitive
function gsMark(text, q) {
  const toks = fold(q).split(/\s+/).filter(Boolean), f = fold(text); let html = '', i = 0;
  const marks = new Array(text.length).fill(false);
  toks.forEach(t => { let k = f.indexOf(t); while (k >= 0) { for (let j = k; j < k + t.length && j < marks.length; j++) marks[j] = true; k = f.indexOf(t, k + t.length); } });
  if (f.length !== text.length) return esc(text);
  while (i < text.length) { const m = marks[i]; let j = i; while (j < text.length && marks[j] === m) j++; html += m ? `<mark>${esc(text.slice(i, j))}</mark>` : esc(text.slice(i, j)); i = j; }
  return html;
}
function gsMove(n) {
  const items = [...document.querySelectorAll('#gsr .gsit')]; if (!items.length) return;
  gsSel = (n + items.length) % items.length; items.forEach((el, k) => el.setAttribute('aria-selected', k === gsSel));
  items[gsSel].scrollIntoView({ block: 'nearest' }); const inp = document.getElementById('gsq'); if (inp) inp.setAttribute('aria-activedescendant', items[gsSel].id);
}
document.addEventListener('input', e => { if (e.target.id === 'gsq') gsRender(e.target.value); });
document.addEventListener('click', e => {
  const el = e.target.closest('[data-gs]'); if (!el) return;
  if (el.dataset.gs === 'close') { gsClose(); return; }
  if (el.dataset.gs === 'go') { if (el.dataset.gsAct) { e.preventDefault(); gsClose(); const b = document.createElement('button'); b.dataset.act = el.dataset.gsAct; b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); } else gsClose(); }
});
document.addEventListener('keydown', e => {
  const open = document.documentElement.classList.contains('gs-on');
  if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey) && S.me && isMgr()) { e.preventDefault(); open ? gsClose() : gsOpen(); return; }
  if (!open && e.key === '/' && S.me && isMgr() && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !e.target.isContentEditable && !dlg.open) { e.preventDefault(); gsOpen(); return; }
  if (!open) return;
  if (e.key === 'Escape') { e.preventDefault(); gsClose(); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); gsMove(gsSel + 1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); gsMove(gsSel - 1); }
  else if (e.key === 'Enter' && e.target.id === 'gsq') { const it = document.getElementById('gsi' + gsSel); if (it) { e.preventDefault(); it.click(); } }
  else if (e.key === 'Tab') { const p = document.querySelector('.gsp'); const f = [...p.querySelectorAll('input,button,a[href]')]; if (f.length && e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (f.length && !e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
});
window.addEventListener('hashchange', () => { if (document.documentElement.classList.contains('gs-on')) gsClose(); });
const newBtn = (cls = 'btn btn-p') => `<button class="${cls}" type="button" data-act="new-project">${ic('plus', 18, 2.2)} ${tr('newProject')}</button>`;
const newIco = () => `<button class="ibtn dark" type="button" data-act="new-project" aria-label="${esc(tr('newProject'))}">${ic('plus', 20, 2.2)}</button>`;

/* ---------- dashboard ---------- */
function setupCard() {
  const tpl = S.templates.length > 0, wk = S.members.some(m => m.role === 'worker'), pr = S.projects.length > 0;
  if (tpl && wk && pr) return '';
  const item = (ok, label, btn) => `<li class="${ok ? 'dn' : ''}"><span class="grow">${label}</span>${ok ? '' : btn}</li>`;
  return `<section class="card setup"><div class="stack" style="gap:8px">${MARK(40)}<h2>${tr('setupH')}</h2><p class="mut">${tr('setupP')}</p></div>
    <ol class="sl">${item(tpl, tr('setup1'), `<a class="btn btn-o btn-s" href="#/sabloni/novi">${tr('create')}</a>`)}
    ${item(wk, tr('setup2'), `<button class="btn btn-o btn-s" type="button" data-act="add-member">${tr('add')}</button>`)}
    ${item(pr, tr('setup3'), `<button class="btn btn-p btn-s" type="button" data-act="new-project">${tr('start')}</button>`)}</ol></section>`;
}
function kpis() {
  const act = S.projects.filter(p => p.status !== 'completed'), rev = S.projects.filter(p => p.status === 'review'), late = act.filter(isLate);
  const ws = weekStart(0);
  const done = S.projects.filter(p => p.status === 'completed' && p.approved_at && new Date(p.approved_at) >= ws).length;
  const oldest = rev.map(p => p.submitted_at).sort()[0];
  const k = (l, v, s, cls, i, tone) => `<div class="kpi k-${tone}"><div class="kh"><span class="l">${l}</span><span class="ki">${ic(i, 17, 2)}</span></div><div class="v ${cls}" data-count="${v}">${v}</div><div class="s">${esc(s)}</div></div>`;
  return `<div class="card kpis">${k(tr('k_active'), act.length, trn('k_inProgress', act.filter(p => p.status === 'in_progress').length), '', 'folder', 'ink')}
    ${k(tr('k_review'), rev.length, oldest ? tr('k_oldest', { d: dur(oldest) }) : tr('k_nothing'), rev.length ? 't-amber' : '', 'cam', rev.length ? 'amber' : 'ink')}
    ${k(tr('k_late'), late.length, late.length ? late.map(p => p.name).join(', ') : tr('k_onTime'), late.length ? 't-red' : '', 'clock', late.length ? 'red' : 'ink')}
    ${k(tr('k_doneWeek'), done, tr('k_withProof'), 't-green', 'check', 'green')}</div>`;
}
function attCard(p) {
  const g = prog(p), ts = tasksOf(p.id).filter(t => t.photo_path);
  if (p.status === 'review') {
    const th = ts.slice(0, 3).map(t => `<span>${img(t.photo_path)}</span>`).join('') + (ts.length > 3 ? `<span class="more">+${ts.length - 3}</span>` : '');
    const oldH = (Date.now() - new Date(p.submitted_at)) > 4 * 36e5;
    return `<div class="card att"><div class="sb"><span class="pill p-rev">${tr('st_review')}</span><span class="xs ${oldH ? 't-amber b6' : 'mut'}">${fDT(p.submitted_at)}</span></div>
      <div><div class="t">${esc(p.name)}</div><div class="xs mut">${esc(assignLabel(p))}${p.address ? ', ' + esc(p.address) : ''}</div></div>
      <div class="thumbs">${th}</div>
      <div class="acts"><a class="btn btn-p grow" href="#/projekti/${p.id}">${trn('reviewN', g.total)}</a></div></div>`;
  }
  return `<div class="card att late"><div class="sb"><span class="pill p-late">${trn('lateN', lateDays(p))}</span><span class="xs mut">${tr('dueShort', { d: fDay(p.due_date) })}</span></div>
    <div><div class="t">${esc(p.name)}</div><div class="xs mut">${esc(assignLabel(p))}</div></div>
    <div class="segl">${segs(p)}<span class="cnt">${g.done}/${g.total}</span></div>
    <div class="acts"><a class="btn btn-o grow" href="#/projekti/${p.id}">${tr('open')}</a><button class="btn btn-o" type="button" data-act="extend" data-p="${p.id}">${tr('plus3')}</button></div></div>`;
}
function attention() {
  const rev = S.projects.filter(p => p.status === 'review').sort((a, b) => a.submitted_at.localeCompare(b.submitted_at));
  const late = S.projects.filter(p => isLate(p) && p.status !== 'review');
  if (!rev.length && !late.length) return '';
  return `<section class="stack"><h2 class="h2">${tr('needsYou')}</h2><div class="g3">${rev.concat(late).map(attCard).join('')}</div></section>`;
}
function projTable(list) {
  if (!list.length) return `<div class="empty"><div class="eico">${ic('folder', 24)}</div><h3>${tr('noProjects')}</h3>${isMgr() ? newBtn() : ''}</div>`;
  const rows = list.map(p => { const g = prog(p); return `<tr class="click" data-href="#/projekti/${p.id}"><td><a class="nm" href="#/projekti/${p.id}">${esc(p.name)}</a>${p.address ? `<div class="sub">${esc(p.address)}</div>` : ''}</td><td class="c2">${esc(assignLabel(p))}</td><td style="width:240px"><div class="segl">${segs(p)}<span class="cnt">${g.done}/${g.total}</span></div></td><td class="tn ${isLate(p) ? 't-red b6' : 'c2'}">${fDay(p.due_date)}</td><td>${pill(p)}</td></tr>`; }).join('');
  const cards = list.map(p => { const g = prog(p); return `<a class="pc" href="#/projekti/${p.id}"><div class="sb"><span class="nm">${esc(p.name)}</span>${pill(p)}</div><div class="segl">${segs(p)}<span class="cnt">${g.done}/${g.total}</span></div><div class="sb xs mut"><span>${esc(assignLabel(p))}</span><span class="${isLate(p) ? 't-red b6' : ''}">${tr('dueShort', { d: fDay(p.due_date) })}</span></div></a>`; }).join('');
  return `<table class="tb rsp"><thead><tr><th>${tr('col_project')}</th><th>${tr('col_team')}</th><th>${tr('col_proof')}</th><th>${tr('col_due')}</th><th>${tr('col_status')}</th></tr></thead><tbody>${rows}</tbody></table><div class="cards">${cards}</div>`;
}
function activity(n) {
  const ev = S.events.slice(0, n);
  return `<section class="card sec"><div class="sech"><h2>${tr('activity')}</h2><a class="lnk sm" href="#/historija">${tr('hAll')}</a></div>${ev.length ? ev.map(e => { const p = e.project_id && P(e.project_id); return `${p ? `<a class="li" href="#/projekti/${p.id}">` : '<div class="li">'}<span class="dot d-${e.kind}"></span><div class="grow"><div class="sm">${esc(evText(e))}</div><div class="xs mut">${p ? esc(p.name) + ', ' : ''}${fDT(e.created_at)}</div></div>${p ? '</a>' : '</div>'}`; }).join('') : `<p class="mut sm">${tr('noActivity')}</p>`}</section>`;
}
function dashHero() {
  const h = new Date().getHours(), first = esc(String(S.me.name || '').split(' ')[0]);
  const rev = S.projects.filter(p => p.status === 'review').length;
  const late = S.projects.filter(p => p.status !== 'completed' && isLate(p)).length;
  const open = S.sessions.filter(x => !x.ended_at && Date.now() - new Date(x.started_at) < 12 * 36e5);
  const byM = {}; open.forEach(x => { if (!byM[x.member_id] || x.started_at < byM[x.member_id].started_at) byM[x.member_id] = x; });
  const live = Object.values(byM).map(x => ({ x, m: M(x.member_id), p: P(x.project_id) })).filter(o => o.m).sort((a, b) => a.x.started_at.localeCompare(b.x.started_at));
  const bits = [];
  if (rev) bits.push(trn('hs_review', rev));
  if (late) bits.push(trn('hs_late', late));
  if (live.length) bits.push(trn('hs_live', live.length));
  const workers = S.members.some(m => m.role === 'worker' && m.active !== false);
  const chips = live.slice(0, 6).map(o => `<a class="lv" href="${o.p ? '#/projekti/' + o.p.id : '#/radnik/' + o.m.id}">${AV(o.m, 30)}<span class="grow"><b>${esc(o.m.name)}</b><small>${esc(o.p ? o.p.name : '')} · ${tr('sinceT', { t: fT(o.x.started_at) })}</small></span></a>`).join('')
    + (live.length > 6 ? `<a class="lv more" href="#/tim">+${live.length - 6}</a>` : '');
  return `<section class="dhero">${TOPO}
    <div class="dh-top"><div class="grow"><div class="dt">${longDate(new Date())}</div><h2>${tr(h < 11 ? 'g_morning' : h < 18 ? 'g_day' : 'g_evening', { name: first })}</h2><p>${bits.length ? bits.join(' ') : tr('hs_calm')}</p></div>
      <div class="acts only-d">${newBtn('btn btn-l')}</div></div>
    ${workers ? `<div class="dh-live"><span class="dl-l">${live.length ? '<span class="ldot"></span>' + tr('onFieldNow') : tr('nobodyOnField')}</span>${chips ? `<div class="dl-c">${chips}</div>` : ''}</div>` : ''}
  </section>`;
}
function dashboard() {
  const act = S.projects.filter(p => p.status !== 'completed');
  const has = S.projects.length > 0;
  const needTerms = S.me.role === 'owner' && !((S.session.user.user_metadata || {}).terms_accepted_at);
  const termsBar = needTerms ? `<section class="card termsbar">${ic('shield', 22)}<div class="grow"><b>${tr('legalDocs')}</b><p class="sm mut">${tr('termsBanner')}</p>${legalLinks('inl')}</div><button class="btn btn-p" type="button" data-act="accept-terms">${tr('termsAccept')}</button></section>` : '';
  const body = dashHero() + termsBar + setupCard() + (has ? kpis() + attention() + `<section class="card sec"><div class="sech"><h2>${tr('inProgressH')}</h2><a class="lnk sm" href="#/projekti">${tr('all')}</a></div>${projTable(act)}</section><div class="two">${calendar(true)}${activity(7)}</div>` : '');
  return shell({ active: '', title: tr('nav_overview'), body, mact: newIco(), noHead: true });
}

/* ---------- projects ---------- */
function projectsPage() {
  const groups = { active: S.projects.filter(p => p.status !== 'completed' && p.status !== 'review'), review: S.projects.filter(p => p.status === 'review'), done: S.projects.filter(p => p.status === 'completed').sort((a, b) => (b.approved_at || '').localeCompare(a.approved_at || '')) };
  const t = ui.ptab;
  const tab = (k, l) => `<button type="button" data-act="ptab" data-v="${k}" aria-pressed="${t === k}">${tr(l)} ${groups[k].length}</button>`;
  const body = `<div class="tabs" role="group">${tab('active', 'tab_active')}${tab('review', 'tab_review')}${tab('done', 'tab_done')}</div><section class="card sec">${projTable(groups[t])}</section>`;
  return shell({ active: 'projekti', title: tr('nav_projects'), body, actions: newBtn(), mact: newIco() });
}
const reviewList = p => tasksOf(p.id).filter(t => t.status === 'done' && !t.approved_at && (t.photo_path || t.photo_required === false));
function reviewView() {
  const r = ui.rv, p = r && P(r.pid); if (!p) return '';
  const ids = r.ids, n = ids.length;
  if (r.i >= n) {
    const left = reviewList(p).length, canAll = p.status === 'review' && prog(p).done === prog(p).total;
    return `<div class="rv-done"><span class="rv-ok">${ic('check', 40, 2.6)}</span><h2>${tr(left ? 'rvDoneSome' : 'rvDoneAll')}</h2><p class="mut">${tr('rvDoneP', { a: r.ok, b: r.back })}</p>
      <div class="acts">${canAll ? `<button class="btn btn-g btn-lg" type="button" data-act="approve" data-p="${p.id}">${ic('check', 18, 2.4)} ${tr('approveProject')}</button>` : ''}<button class="btn btn-o btn-lg" type="button" data-act="close">${tr('close')}</button></div></div>`;
  }
  const t = S.tasks.find(x => x.id === ids[r.i]); if (!t) return '';
  const u = t.photo_path ? photoUrl(t.photo_path) : null, cl = (t.checklist || []).filter(Boolean);
  const st = t.approved_at ? 'ok' : t.status === 'rejected' ? 'back' : '';
  return `<div class="rv-top"><button class="ibtn rv-x" type="button" data-act="close" aria-label="${esc(tr('close'))}">${ic('x', 22, 2.2)}</button><div class="grow"><div class="rv-n">${tr('rvOf', { i: r.i + 1, n })}</div><div class="xs rv-p tx">${esc(p.name)}</div></div>
      <div class="rv-dots" aria-hidden="true">${ids.map((id, k) => { const x = S.tasks.find(y => y.id === id) || {}; return `<i class="${k === r.i ? 'on' : ''} ${x.approved_at ? 'ok' : x.status === 'rejected' ? 'bk' : ''}"></i>`; }).join('')}</div></div>
    <div class="rv-ph" data-swipe="rv">${u ? `<img src="${esc(u)}" alt="${esc(t.title)}">` : t.photo_path ? '<span class="shimmer"></span>' : `<div class="rv-np">${ic('check', 34, 2.6)}<span>${tr('confirmedNoPhoto')}</span></div>`}
      ${r.i > 0 ? `<button class="rv-nav l" type="button" data-act="rv-go" data-d="-1" aria-label="${esc(tr('prev'))}">${ic('back', 22, 2.4)}</button>` : ''}<button class="rv-nav r" type="button" data-act="rv-go" data-d="1" aria-label="${esc(tr('next'))}">${ic('back', 22, 2.4)}</button>
      ${st ? `<span class="rv-st ${st}">${st === 'ok' ? ic('check', 16, 3) + ' ' + tr('tl_approved') : tr('sentBackShort')}</span>` : ''}</div>
    <div class="rv-info"><div class="b6 rv-t tx">${esc(t.title)}</div><div class="xs mut">${t.done_by ? esc(memName(t.done_by)) + ', ' : ''}${fDT(t.done_at)} ${gpsChip(p, t)}</div>
      ${cl.length ? `<div class="rv-cl"><span class="xs mut b6">${tr('mustShow')}</span>${cl.map(c => `<span class="clc">${ic('check', 13, 2.6)} ${esc(c)}</span>`).join('')}</div>` : ''}</div>
    ${r.rej ? `<form class="rv-f" data-form="rv-reject" data-t="${t.id}"><label class="lbl" for="rvr">${tr('whatFix')}</label><textarea id="rvr" class="inp" name="reason" maxlength="1000" required placeholder="${esc(tr('whatFixPh'))}"></textarea><div class="err" role="alert"></div><div class="rv-acts"><button class="btn btn-o btn-lg" type="button" data-act="rv-rej-x">${tr('cancel')}</button><button class="btn btn-r btn-lg" type="submit">${tr('sendBack')}</button></div></form>`
    : st ? `<div class="rv-acts"><button class="btn btn-o btn-lg" type="button" data-act="rv-go" data-d="1">${tr('next')}</button></div>`
    : `<div class="rv-acts"><button class="btn btn-o btn-lg" type="button" data-act="rv-rej">${ic('x', 18, 2.4)} ${tr('sendBack')}</button><button class="btn btn-g btn-lg" type="button" data-act="rv-ok" data-t="${t.id}">${ic('check', 20, 2.8)} ${tr('approvePhoto')}</button></div>`}
    <div class="xs mut rv-k only-d">${tr('rvKeys')}</div>`;
}
const rvShow = () => { if (!ui.rv) return; if (dlg.open && dlg.classList.contains('rvw')) { dlg.innerHTML = reviewView(); } else modal(reviewView(), 'rvw'); const f = document.getElementById('rvr'); if (f && !TOUCH) f.focus(); };
const rvGo = d => { const r = ui.rv; if (!r) return; r.rej = false; r.i = Math.max(0, Math.min(r.ids.length, r.i + d)); rvShow(); };
async function rvApprove(id) { const r = ui.rv, t = S.tasks.find(x => x.id === id); if (!t || !r) return; t.approved_at = new Date().toISOString(); t.approved_by = S.me && S.me.id; r.ok++; rvGo(1); try { await rpc('approve_task', { p_task: id, p_on: true }); } catch (e) { t.approved_at = null; t.approved_by = null; r.ok--; toast(errMsg(e)); rvShow(); } }
function projectPage(id) {
  const p = P(id);
  if (!p) return shell({ active: 'projekti', title: tr('project'), body: `<div class="card empty"><h3>${tr('projNotFound')}</h3><a class="btn btn-o" href="#/projekti">${tr('backToProjects')}</a></div>` });
  const g = prog(p), ts = tasksOf(p.id);
  const canApprove = p.status === 'review' && g.done === g.total;
  let actions = '';
  if (p.status === 'completed') actions = `<a class="btn btn-g" href="#/izvjestaj/${p.id}">${ic('file', 18)} ${tr('pdfReport')}</a>`;
  else {
    actions = `<button class="btn btn-q" type="button" data-act="edit-project" data-p="${p.id}">${ic('edit', 18)} ${tr('edit')}</button>`;
    if (p.status === 'review') actions += `<button class="btn btn-g" type="button" data-act="approve" data-p="${p.id}" ${canApprove ? '' : 'disabled'}>${ic('check', 18, 2.4)} ${tr('approveProject')}</button>`;
  }
  const st = [[tr('stamp_created'), p.created_at], [tr('stamp_started'), p.started_at], [tr('stamp_submitted'), p.submitted_at], [tr('stamp_approved'), p.approved_at]];
  let banner = '';
  if (p.status === 'review') banner = `<div class="banner b-amber">${ic('cam')}<span>${tr('bn_review', { t: fDT(p.submitted_at) })}</span></div>`;
  else if (p.status === 'rework') banner = `<div class="banner b-red">${ic('cam')}<span>${trn('bn_rework', g.rej)}</span></div>`;
  else if (p.status === 'completed') banner = `<div class="banner b-green">${ic('check', 20, 2.4)}<span>${tr('bn_done', { t: fDT(p.approved_at), who: p.approved_by ? esc(memName(p.approved_by)) : '' })}</span></div>`;
  const canRej = isMgr() && ['review', 'in_progress', 'rework'].includes(p.status);
  const det = Array.isArray(p.details) ? p.details : [];
  const pts = ts.filter(t => t.photo_lat != null && t.photo_path).map(t => [t.photo_lat, t.photo_lng]);
  const site = (hasLoc(p) || det.length) ? `<section class="site2 ${hasLoc(p) && det.length ? '' : 'one'}">
      ${hasLoc(p) ? `<div class="card mapc"><div class="mmap" data-map data-lat="${p.lat}" data-lng="${p.lng}" data-pts='${esc(JSON.stringify(pts))}'></div><div class="mapf"><span class="sm grow">${ic('pin', 16)} ${esc(p.address || p.lat.toFixed(5) + ', ' + p.lng.toFixed(5))}</span><a class="btn btn-o btn-s" href="${esc(mapsUrl(p.lat, p.lng))}" target="_blank" rel="noopener">${tr('openMap')}</a></div></div>` : ''}
      ${det.length ? `<div class="card infc"><h3>${tr('siteInfo')}</h3>${detList(det)}</div>` : ''}</section>`
    : (p.status !== 'completed' ? `<button class="addsite" type="button" data-act="edit-project" data-p="${p.id}">${ic('pin', 18)}<span>${tr('addSiteInfo')}</span>${ic('plus', 18, 2.2)}</button>` : '');
  const ses = S.sessions.filter(x => x.project_id === p.id);
  let onsite = '';
  if (ses.length) {
    const byM = {}; ses.forEach(x => { (byM[x.member_id] = byM[x.member_id] || []).push(x); });
    const closed = ses.filter(x => x.ended_at).reduce((a, x) => a + sessMs(x), 0), openS = ses.filter(x => !x.ended_at);
    const rows = Object.entries(byM).map(([mid, list]) => {
      const m = M(mid), open = list.find(x => !x.ended_at), base = list.filter(x => x.ended_at).reduce((a, x) => a + sessMs(x), 0);
      const last = list.filter(x => x.ended_at).sort((a, b) => b.ended_at.localeCompare(a.ended_at))[0], first = [...list].sort((a, b) => a.started_at.localeCompare(b.started_at))[0];
      const loc = first.start_lat != null ? gpsChip(p, { photo_lat: first.start_lat, photo_lng: first.start_lng, photo_acc: first.start_acc, photo_path: 1 }) : '';
      return { open, html: `<div class="osr ${open ? 'live' : ''}">${m ? `<a class="mav" href="#/radnik/${m.id}">${AV(m, 38)}</a>` : ''}<div class="grow"><div class="b6">${esc(m ? m.name : '')}</div><div class="xs ost2">${open && Date.now() - new Date(open.started_at) > 12 * 36e5 ? `<span class="t-amber b6">${ic('clock', 14, 2)} ${tr('staleM', { t: fDT(open.started_at) })}</span>` : open ? `<span class="ldot"></span>${tr('workingNow')}, ${tr('sinceT', { t: fT(open.started_at) })}` : last ? tr('lastOn', { t: fDT(last.ended_at) }) : ''}</div></div>${loc}<div class="osd"><b ${open ? `data-since="${open.started_at}" data-base="${base}"` : ''}>${fDur(base + (open ? sessMs(open) : 0))}</b><span class="xs mut">${tr('col_total')}</span></div></div>` };
    }).sort((a, b) => (b.open ? 1 : 0) - (a.open ? 1 : 0));
    onsite = `<section class="card sec onsite"><div class="sech"><h2>${ic('clock', 19)} ${tr('onSiteH')}</h2><span class="ost">${tr('onSiteTotal', { d: '' })}<b ${openS.length ? `data-since="${openS[0].started_at}" data-base="${closed + openS.slice(1).reduce((a, x) => a + sessMs(x), 0)}"` : ''}>${fDur(closed + openS.reduce((a, x) => a + sessMs(x), 0))}</b></span></div>${rows.map(x => x.html).join('')}</section>`;
  } else if (['planned', 'in_progress', 'rework'].includes(p.status)) onsite = `<section class="card onsite none0">${ic('clock', 18)}<span class="sm mut">${tr('nobodyStarted')}</span></section>`;
  const intelPanel = ['review', 'in_progress', 'rework'].includes(p.status) && g.done ? `<section class="card intelp"><span class="ipi">${INTEL(30, 'idle')}</span><div class="grow"><div class="row" style="gap:10px;flex-wrap:wrap"><b>${tr('intelPanelH')}</b><span class="pill p-soon">${tr('intelSoon')}</span></div><p class="sm mut">${tr('intelPanelP')}</p></div></section>` : '';
  const editable = isMgr() && ['planned', 'in_progress', 'rework'].includes(p.status);
  const card = (t, i) => {
    const s = t.status;
    const opt = t.photo_required === false;
    const pic = t.photo_path ? `<button type="button" class="photo" data-act="zoom" data-t="${t.id}" aria-label="${esc(tr('enlarge'))}: ${esc(t.title)}">${img(t.photo_path)}</button>`
      : opt ? (s === 'done' ? `<div class="photo none np yes">${ic('check', 28, 2.6)}<span>${tr('confirmedNoPhoto')}</span></div>` : `<div class="photo none np">${ic('camoff', 22)}<span>${tr('noPhotoNeeded')}</span></div>`)
      : `<div class="photo none">${ic('cam', 22)}<span>${tr('waitingPhoto')}</span></div>`;
    const ap = apvOf(t);
    const lab = ap ? ['tl_approved', 'p-ok'] : { done: [t.photo_path ? 'tl_proof' : 'confirmed', 'p-done'], rejected: ['tl_rework', 'p-rew'], todo: ['tl_wait', 'p-plan'] }[s];
    const form = ui.rejecting === t.id ? `<form class="rejf" data-form="reject" data-t="${t.id}"><label class="lbl" for="rr">${tr('whatFix')}</label><textarea id="rr" maxlength="1000" class="inp" name="reason" required placeholder="${esc(tr('whatFixPh'))}"></textarea><div class="err" role="alert"></div><div class="acts"><button class="btn btn-r btn-s" type="submit">${tr('sendBack')}</button><button class="btn btn-q btn-s" type="button" data-act="rej-cancel">${tr('cancel')}</button></div></form>` : '';
    return `<div class="card tc ${s === 'rejected' ? 'rj' : ''}">${pic}<div class="tcb"><div class="sb"><span class="nm">${i + 1}. ${esc(t.title)}</span><span class="pill ${lab[1]}">${tr(lab[0])}</span></div>
      ${t.done_at ? `<div class="xs mut">${t.done_by ? esc(memName(t.done_by)) + ', ' : ''}${fDT(t.done_at)}</div>` : ''}${s !== 'todo' ? gpsChip(p, t) : ''}
      ${s === 'rejected' && t.reject_reason ? `<div class="sm t-red">${esc(t.reject_reason)}</div>` : ''}
      ${apvLine(t)}
      ${canRej && s === 'done' && ui.rejecting !== t.id ? (ap ? `<div class="tacts"><button class="btn btn-q btn-s" type="button" data-act="tunok" data-t="${t.id}">${tr('undoApprove')}</button></div>` : `<div class="tacts"><button class="btn btn-g btn-s" type="button" data-act="tok" data-t="${t.id}">${ic('check', 15, 3)} ${tr('approvePhoto')}</button><button class="btn btn-o btn-s" type="button" data-act="rej" data-t="${t.id}">${tr('sendBack')}</button></div>`) : ''}${form}
      ${(() => {
        const pre = (t.blocked_by || []).map(id => S.tasks.find(x => x.id === id)).filter(Boolean), open = pre.filter(b => b.status !== 'done');
        if (editable && s !== 'done') {
          const cands = ts.filter(x => x.id !== t.id && x.position < t.position && (!t.section_id || x.section_id === t.section_id)); if (!cands.length && !pre.length) return '';
          const more = pre.length > 1, cur = pre[0] ? pre[0].id : '';
          return `<label class="tko sm ${open.length ? 'on' : ''}">${ic('lock', 14, 2)}<select data-act="tafter-p" data-t="${t.id}" aria-label="${esc(tr('orderLabel'))}">${more ? `<option value="__keep" selected>${esc(tr('orderAfterN', { n: pre.length }))}</option>` : ''}<option value="" ${!cur ? 'selected' : ''}>${esc(tr('orderAny'))}</option>${cands.map(x => `<option value="${x.id}" ${!more && cur === x.id ? 'selected' : ''}>${esc(tr('orderAfter', { n: x.title }))}</option>`).join('')}</select></label>`;
        }
        return open.length && s !== 'done' ? `<div class="xs wwait">${ic('lock', 13, 2)} ${esc(tr('afterShort', { n: open.map(b => b.title).join(', ') }))}</div>` : '';
      })()}
      ${isMgr() && p.status !== 'completed' ? `<div class="tca">${peopleBtn(`data-act="people-task" data-p="${p.id}" data-t="${t.id}"`, peopleOf(t), false, tr('assignTask'))}${editable && s === 'todo' && !t.photo_path ? `<button class="ibtn sm" type="button" data-act="task-del" data-t="${t.id}" aria-label="${esc(tr('deleteTask'))}" title="${esc(tr('deleteTask'))}">${ic('trash', 16, 2)}</button>` : ''}</div>` : peopleOf(t).length ? `<div class="xs mut tpl2">${avStack(peopleOf(t), 20, 3)} ${esc(namesOf(peopleOf(t)))}</div>` : ''}</div></div>`;
  };
  if (ui.tfp !== p.id) { ui.tfp = p.id; ui.tf = 'all'; }
  const toAp = canRej ? reviewList(p) : [];
  const fc = { all: ts.length, ok: toAp.length, todo: ts.filter(t => t.status === 'todo').length, rejected: ts.filter(t => t.status === 'rejected').length, done: ts.filter(t => t.status === 'done').length };
  if (ui.tf === 'ok' && !fc.ok) ui.tf = 'all';
  const tfOk = t => ui.tf === 'all' || (ui.tf === 'ok' ? toAp.includes(t) : t.status === ui.tf);
  const tchip = (k, l) => fc[k] || k === 'all' ? `<button type="button" class="chip tfc ${k === 'ok' ? 'tfc-ok' : ''}" data-act="tf" data-f="${k}" aria-pressed="${ui.tf === k}">${tr(l)} <span class="cn">${fc[k]}</span></button>` : '';
  const tfbar = `<div class="tfbar"><div class="tfchips" role="group" aria-label="${esc(tr('tasks'))}">${tchip('all', 'all')}${canRej ? tchip('ok', 'toApprove') : ''}${tchip('todo', 'f_waiting')}${tchip('rejected', 'tl_rework')}${tchip('done', 'f_done')}</div>${toAp.length ? `<button class="btn btn-g btn-s only-d" type="button" data-act="rv-open" data-p="${p.id}">${ic('eye', 17, 2)} ${trn('reviewN', toAp.length)}</button>` : ''}</div>`;
  const groups = groupTasks(p.id, ts).map(x => ({ s: x.s, ts: x.ts.filter(tfOk), all: x.ts })).filter(x => x.ts.length || ui.tf === 'all');
  const secHtml = (groups.length ? '' : `<div class="card empty sm mut">${tr('tfNone')}</div>`) + groups.map(({ s: sec, ts: list, all }) => {
    const dn = all.filter(t => t.status === 'done').length, sets = all.map(t => peopleOf(t).slice().sort().join(',')), mixed = new Set(sets).size > 1, ids = mixed ? [] : peopleOf(all[0]);
    const head = `<div class="psech"><div class="grow"><h2>${esc(sec ? sec.name : tr('otherTasks'))}</h2><span class="xs mut">${dn}/${all.length}</span></div>
      ${isMgr() && p.status !== 'completed' && sec ? peopleBtn(`data-act="people-sec" data-p="${p.id}" data-s="${sec.id}"`, ids, mixed, tr('assignSection')) : !isMgr() || !sec ? '' : avStack(mixed ? [...new Set(all.flatMap(peopleOf))] : ids, 24)}
      ${editable && sec ? `<button class="ibtn sm" type="button" data-act="sec-del" data-s="${sec.id}" aria-label="${esc(tr('removeTemplate'))}" title="${esc(tr('removeTemplate'))}">${ic('trash', 17, 2)}</button>` : ''}</div>`;
    return `<section class="psec">${head}<div class="tg2">${list.map(t => card(t, all.indexOf(t))).join('')}</div>${editable && sec ? `<button class="addt sm" type="button" data-act="task-add" data-s="${sec.id}">${ic('plus', 16, 2)} ${tr('addTask')}</button>` : ''}</section>`;
  }).join('');
  const cards = secHtml + (editable ? `<button class="addsite addtpl" type="button" data-act="sec-add" data-p="${p.id}">${ic('list', 18)}<span>${tr('addTemplate')}</span>${ic('plus', 18, 2.2)}</button>` : '');
  const tplName = secsOf(p.id).map(x => x.name).join(', ') || (S.templates.find(x => x.id === p.template_id) || {}).name || p.scope || '—';
  const body = `<a class="back" href="#/projekti">${ic('back', 16, 2.2)} ${tr('nav_projects')}</a>
    <section class="card sec ph">
      <div class="sb"><div class="meta"><span>${ic('team', 16)}${pmOf(p.id).length ? `<span class="avs">${pmOf(p.id).map(M).filter(Boolean).slice(0, 5).map(m => `<a href="#/radnik/${m.id}" title="${esc(m.name)}">${AV(m, 24)}</a>`).join('')}</span>` : ''}${esc(assignLabel(p))}</span>${p.address ? `<span>${ic('pin', 16)}${esc(p.address)}</span>` : ''}<span class="${isLate(p) ? 't-red b6' : ''}">${ic('clock', 16)}${tr('dueShort', { d: fDay(p.due_date) })}${isLate(p) ? ', ' + trn('lateN', lateDays(p)).toLowerCase() : ''}</span></div>${pill(p)}</div>
      <div class="segl big">${segs(p)}<span class="cnt">${g.done}/${g.total}</span></div>
      <dl class="stamps">${st.map(([l, v]) => `<div><dt>${l}</dt><dd>${v ? fDT(v) : '—'}</dd></div>`).join('')}<div><dt>${secsOf(p.id).length > 1 ? tr('nav_templates') : tr('template')}</dt><dd>${esc(tplName)}</dd></div></dl>
    </section>
    ${banner}
    ${onsite}
    ${site}
    ${intelPanel}
    ${p.status !== 'completed' ? `<div class="only-m acts">${actions.replace(/btn btn-q/, 'btn btn-o')}</div>` : `<div class="only-m">${actions.replace('class="btn btn-g"', 'class="btn btn-g btn-w"')}</div>`}
    ${crewBoard(p, true)}
    ${tfbar}
    ${cards}
    ${toAp.length ? `<div class="rvbar only-m"><span class="grow"><b>${toAp.length}</b> ${trn('toApproveShort', toAp.length)}</span><button class="btn btn-g" type="button" data-act="rv-open" data-p="${p.id}">${ic('eye', 18, 2)} ${tr('reviewNow')}</button></div>` : ''}`;
  return shell({ active: 'projekti', title: p.name, sub: esc(p.scope || ''), body, actions });
}
const detList = (det, x = v => v) => `<dl class="dets">${[...det].sort((a, b) => (b.b ? 1 : 0) - (a.b ? 1 : 0)).map(d => `<div class="${d.b ? 'imp' : ''}"><dt>${d.b ? ic('star', 13, 2.4) : ''}<span class="tx">${esc(x(d.l) || '')}</span></dt><dd class="tx">${linkify(x(d.v))}</dd></div>`).join('')}</dl>`;
function projectForm(p) {
  const edit = !!p, t = new Date();
  if (!edit && !S.templates.length) return `<div class="dlg"><h2>${tr('newProject')}</h2><p class="mut">${tr('needTemplate')}</p><div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('close')}</button><a class="btn btn-p" href="#/sabloni/novi" data-act="close">${tr('createTemplate')}</a></div></div>`;
  return `<form class="dlg" data-form="${edit ? 'edit-project' : 'new-project'}" ${edit ? `data-p="${p.id}"` : ''} novalidate>
    <h2>${edit ? tr('editProject') : tr('newProject')}</h2>
    <div class="pf2"><div class="stack">
    <div class="fld"><label for="pn">${tr('name')}</label><input id="pn" maxlength="200" name="name" required value="${edit ? esc(p.name) : ''}" placeholder="${esc(tr('projNamePh'))}"></div>
    <div class="fld"><label for="pa">${tr('address')}</label><div class="addr"><input id="pa" maxlength="300" name="address" value="${edit ? esc(p.address || '') : ''}" autocomplete="street-address"><button type="button" class="btn btn-o" data-act="pf-geocode" title="${esc(tr('findOnMap'))}" aria-label="${esc(tr('findOnMap'))}">${ic('search', 18, 2)}</button></div></div>
    ${edit ? '' : `<fieldset class="fld tplms-f"><legend class="lbl2">${tr('templatesPick')}</legend><p class="xs mut">${tr('templatesHint')}</p><div class="tplms">${S.templates.map((x, i) => `<label class="tpc sm2"><input type="checkbox" name="tpl" value="${x.id}" ${i === 0 ? 'checked' : ''}><span class="grow"><b>${esc(x.name)}</b><span class="xs mut">${esc(trn('nTasks', x.template_tasks.length))}</span></span></label>`).join('')}</div></fieldset>`}
    <div class="fld"><span class="lbl2">${tr('whoWorks')}</span>
      <div class="segc" role="group"><button type="button" data-act="pf-mode" data-v="team" aria-pressed="${ui.pf.mode === 'team'}">${ic('team', 17)} ${tr('assignTeam')}</button><button type="button" data-act="pf-mode" data-v="people" aria-pressed="${ui.pf.mode === 'people'}">${ic('user', 17)} ${tr('assignPeople')}</button></div>
      <div class="pf-team" ${ui.pf.mode === 'team' ? '' : 'hidden'}><select id="pe" name="team" aria-label="${esc(tr('col_team'))}"><option value="">${tr('noTeam')}</option>${S.teams.map(x => `<option value="${x.id}" ${edit && p.team_id === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="pf-people" ${ui.pf.mode === 'people' ? '' : 'hidden'}>${peoplePicker()}</div></div>
    <div class="f2"><div class="fld"><label for="ps">${tr('startDate')}</label><input id="ps" name="start" type="date" required value="${edit ? p.start_date : isoD(t)}"></div><div class="fld"><label for="pd">${tr('col_due')}</label><input id="pd" name="due" type="date" required value="${edit ? p.due_date : isoD(addD(t, 5))}"></div></div>
    </div><div class="fld"><span class="lbl2">${tr('location')}</span><div class="pmap-w ${hasLoc(ui.pf) ? 'set' : ''}"><div id="pmap" class="pmap"></div><div class="pmap-bar"><span class="xs mut grow">${tr('mapHint')}</span><button type="button" class="btn btn-o btn-s" data-act="pf-me">${ic('target', 16, 2)} ${tr('myLocation')}</button><button type="button" class="btn btn-q btn-s pclr" data-act="pf-clear">${ic('x', 14, 2.2)} ${tr('clearLocation')}</button></div></div></div></div>
    <div class="fld pfi"><span class="lbl2">${tr('siteInfo')}</span><p class="xs mut">${tr('siteInfoSub')}</p><div id="pfd" class="pfd">${pfDetails()}</div></div>
    <div class="err" role="alert"></div>
    <div class="acts">${edit ? `<button class="btn btn-d" type="button" data-act="del-project" data-p="${p.id}" style="margin-right:auto">${ic('trash', 18)} ${tr('delete')}</button>` : ''}<button class="btn btn-q" type="button" data-act="close">${tr('cancel')}</button><button class="btn btn-p" type="submit">${edit ? tr('save') : tr('createProject')}</button></div>
  </form>`;
}

/* ---------- calendar ---------- */
function weekStart(off) { const d = today0(); return addD(d, -((d.getDay() + 6) % 7) + off * 7); }
function calendar(compact) {
  const ws = weekStart(compact ? 0 : ui.week), days = [0, 1, 2, 3, 4, 5, 6].map(i => addD(ws, i)), we = days[6], t0 = today0();
  const idx = d => Math.round((d - ws) / DAY);
  const endOf = p => (isLate(p) && t0 > pd(p.due_date)) ? t0 : pd(p.due_date);
  const vis = S.projects.filter(p => pd(p.start_date) <= we && endOf(p) >= ws).sort((a, b) => a.start_date.localeCompare(b.start_date) || a.name.localeCompare(b.name));
  const rowKey = p => p.team_id || (pmOf(p.id).length ? 'pm:' + [...pmOf(p.id)].sort().join(',') : null);
  const rows = S.teams.map(t => ({ id: t.id, name: t.name, sub: t.kind === 'subcontractor' ? tr('subcontractorL') : '' }));
  const seenK = new Set();
  vis.forEach(p => { const k = rowKey(p); if (k && k.startsWith('pm:') && !seenK.has(k)) { seenK.add(k); rows.push({ id: k, name: assignLabel(p), sub: tr('chosenPeople') }); } });
  if (vis.some(p => !rowKey(p))) rows.push({ id: null, name: tr('noTeam'), sub: '' });
  const ti = days.findIndex(d => sameDay(d, t0));
  const late = vis.filter(isLate).length, rev = vis.filter(p => p.status === 'review').length;
  const pct = p => { const g = prog(p); return g.total ? Math.round(g.done / g.total * 100) : 0; };
  const metaLine = p => { const g = prog(p); return `${esc(tr(ST[p.status][0]))}${isLate(p) && p.status !== 'review' ? ', ' + esc(trn('lateN', lateDays(p)).toLowerCase()) : ''} · ${g.done}/${g.total}`; };

  /* desktop: week grid, one row per team */
  let r = 2, body = '', lines = '';
  for (const row of rows) {
    const ps = vis.filter(p => rowKey(p) === row.id);
    const lanes = [];
    const placed = ps.map(p => {
      const s = Math.max(0, idx(pd(p.start_date))), e = Math.min(6, idx(endOf(p)));
      let li = lanes.findIndex(x => x < s); if (li < 0) { li = lanes.length; lanes.push(e); } else lanes[li] = e;
      return { p, s, e, li, cutL: pd(p.start_date) < ws, cutR: endOf(p) > we };
    });
    const n = Math.max(1, lanes.length);
    lines += `<div class="wk-line" style="grid-row:${r}/span ${n}"></div>`;
    body += `<div class="wk-team" style="grid-row:${r}/span ${n}"><b>${esc(row.name)}</b>${row.sub ? `<span>${esc(row.sub)}</span>` : ''}</div>`;
    placed.forEach(x => {
      const ov = placed.some(y => y !== x && y.p.status !== 'completed' && x.p.status !== 'completed' && y.s <= x.e && x.s <= y.e);
      body += `<a class="cb t-${tone(x.p)} ${x.cutL ? 'cl' : ''} ${x.cutR ? 'cr' : ''}" href="#/projekti/${x.p.id}" style="grid-row:${r + x.li};grid-column:${x.s + 2}/span ${x.e - x.s + 1}" title="${esc(x.p.name)}${x.p.address ? ', ' + esc(x.p.address) : ''}">
        <span class="cb-n">${ov ? `<i class="ovd" title="${esc(tr('overlap'))}"></i>` : ''}${esc(x.p.name)}</span><span class="cb-m">${metaLine(x.p)}</span><i class="cb-p"><i style="width:${pct(x.p)}%"></i></i></a>`;
    });
    if (!placed.length) body += `<div class="wk-free" style="grid-row:${r};grid-column:2/span 7">${tr('free')}</div>`;
    r += n;
  }
  const head = days.map((d, i) => `<div class="wk-dh ${i === ti ? 'td' : ''} ${i > 4 ? 'we' : ''}" style="grid-column:${i + 2}"><span>${esc(cap(fmt({ weekday: 'short' }).format(d)))}</span><b>${d.getDate()}</b></div>`).join('');
  const bands = days.map((d, i) => (i === ti || i > 4) ? `<div class="wk-band ${i === ti ? 'td' : 'we'}" style="grid-column:${i + 2};grid-row:1/span ${r - 1}"></div>` : '').join('');
  const legend = [['plan', 'st_planned'], ['prog', 'st_progress'], ['rev', 'st_review'], ['bad', 'late'], ['done', 'st_done']].map(([t, k]) => `<span><i class="lg t-${t}"></i>${esc(tr(k))}</span>`).join('');
  const grid = rows.length ? `<div class="wk-wrap"><div class="wk" style="grid-template-rows:auto repeat(${r - 2},minmax(58px,auto))">${bands}<div class="wk-corner"></div>${head}${lines}${body}</div></div><div class="wk-legend">${legend}</div>` : '';

  /* phone: pick a day, see that day's work */
  const sel = Math.min(6, Math.max(0, ui.calDay != null && ui.calWeek === (compact ? 0 : ui.week) ? ui.calDay : (ti >= 0 ? ti : 0)));
  const on = d => vis.filter(p => pd(p.start_date) <= d && endOf(p) >= d);
  const strip = days.map((d, i) => { const k = on(d).length; return `<button type="button" class="ds ${i === sel ? 'on' : ''} ${i === ti ? 'td' : ''}" data-act="calday" data-i="${i}" data-w="${compact ? 0 : ui.week}" aria-pressed="${i === sel}"><span>${esc(cap(fmt({ weekday: 'short' }).format(d)))}</span><b>${d.getDate()}</b><i>${k ? '<em></em>'.repeat(Math.min(3, k)) : ''}</i></button>`; }).join('');
  const sd = days[sel], list = on(sd);
  const cards = list.length ? list.map(p => {
    const len = Math.round((pd(p.due_date) - pd(p.start_date)) / DAY) + 1, dn = Math.round((sd - pd(p.start_date)) / DAY) + 1;
    const when = isLate(p) && sd > pd(p.due_date) ? `<span class="t-red b6">${esc(trn('lateN', lateDays(p)))}</span>` : sameDay(sd, pd(p.due_date)) ? `<span class="b6">${esc(tr('dueToday'))}</span>` : esc(tr('dayXofY', { x: dn, y: len }));
    return `<a class="dcard t-${tone(p)}" href="#/projekti/${p.id}"><div class="sb"><b class="nm">${esc(p.name)}</b>${pill(p)}</div>
      <div class="xs mut dmeta">${ic('team', 14)}<span>${esc(assignLabel(p))}</span>${p.address ? `${ic('pin', 14)}<span>${esc(p.address)}</span>` : ''}</div>
      <div class="segl">${segs(p)}<span class="cnt">${prog(p).done}/${prog(p).total}</span></div>
      <div class="xs mut sb"><span>${esc(fDay(p.start_date))} – ${esc(fDay(p.due_date))}</span><span>${when}</span></div></a>`;
  }).join('') : `<p class="dnone">${tr('noDayWork')}</p>`;
  const phone = `<div class="wkm"><div class="dstrip">${strip}</div><div class="dlist">${cards}</div></div>`;

  const sum = vis.length ? `<span class="wk-sum">${esc(trn('weekProjects', vis.length))}${late ? ` · <b class="t-red">${esc(trn('k_lateN', late))}</b>` : ''}${rev ? ` · <b class="t-amber">${esc(trn('k_revN', rev))}</b>` : ''}</span>` : '';
  const nav = compact ? `<a class="lnk sm" href="#/kalendar">${tr('nav_calendar')}</a>` : `<div class="wnav"><button class="ibtn" type="button" data-act="week" data-d="-1" aria-label="${esc(tr('prevWeek'))}">${ic('back', 18, 2)}</button><button class="btn btn-o btn-s" type="button" data-act="week" data-d="0" ${ui.week === 0 ? 'disabled' : ''}>${tr('today')}</button><button class="ibtn" type="button" data-act="week" data-d="1" aria-label="${esc(tr('nextWeek'))}">${ic('next', 18, 2)}</button></div>`;
  const title = `${fmt({ day: 'numeric', month: 'long' }).format(days[0])} – ${fmt({ day: 'numeric', month: 'long' }).format(days[6])}`;
  return `<section class="card sec calsec"><div class="sech"><div><h2>${compact ? tr('thisWeek') : esc(title)}</h2>${sum}</div>${nav}</div>
    ${rows.length || vis.length ? `${grid}${phone}` : `<div class="empty"><h3>${tr('noTeams')}</h3><a class="btn btn-o" href="#/tim">${tr('addTeam')}</a></div>`}</section>`;
}
const calendarPage = () => shell({ active: 'kalendar', title: tr('nav_calendar'), body: calendar(false), actions: newBtn(), mact: newIco() });

/* ---------- templates ---------- */
function templatesPage() {
  const body = S.templates.length ? `<div class="g3">${S.templates.map(t => `<a class="card tplc" href="#/sabloni/${t.id}"><div><h3>${esc(t.name)}</h3><div class="xs mut">${esc(trn('nTasks', t.template_tasks.length))}${t.scope ? ', ' + esc(t.scope) : ''}</div></div><ol>${t.template_tasks.slice(0, 4).map(x => `<li><span>${esc(x.title)}</span>${x.photo_required === false ? `<span class="nf" title="${esc(tr('noPhotoNeeded'))}">${ic('camoff', 15)}</span>` : ''}</li>`).join('')}</ol>${t.template_tasks.length > 4 ? `<span class="more">${tr('andMore', { n: t.template_tasks.length - 4 })}</span>` : ''}</a>`).join('')}</div>`
    : `<div class="card empty"><div class="eico">${ic('list', 24)}</div><h3>${tr('noTemplates')}</h3><p>${tr('templateExplain')}</p><a class="btn btn-p" href="#/sabloni/novi">${tr('createTemplate')}</a></div>`;
  return shell({ active: 'sabloni', title: tr('nav_templates'), body, actions: `<a class="btn btn-p" href="#/sabloni/novi">${ic('plus', 18, 2.2)} ${tr('newTemplate')}</a>`, mact: `<a class="ibtn dark" href="#/sabloni/novi" aria-label="${esc(tr('newTemplate'))}">${ic('plus', 20, 2.2)}</a>` });
}
function tplQuick(T) {
  const ind = S.org && S.org.industry, have = new Set(T.tasks.map(t => t.title.trim().toLowerCase()));
  let keys = STARTER.filter(x => x.ind.includes(ind)).map(x => x.k);
  if (!keys.length) keys = STARTER.map(x => x.k);
  const out = [], seen = new Set();
  keys.forEach(k => ((starter(k) || {}).tasks || []).forEach(([title, cl]) => { const l = title.toLowerCase(); if (!have.has(l) && !seen.has(l)) { seen.add(l); out.push([title, cl]); } }));
  return out.slice(0, 8);
}
function tplPreview() {
  const T = ui.tpl, i = Math.max(0, Math.min(ui.tplFocus || 0, T.tasks.length - 1)), t = T.tasks[i] || { title: '', cl: [], photo: true };
  const cl = t.cl.length ? t.cl : dict('defaultCl');
  return `<div class="pv-ph"><div class="pv-top"><span class="pv-k">${tr('xOfY', { i: i + 1, n: T.tasks.length })}${T.name ? ', ' + esc(T.name) : ''}</span><b class="${t.title.trim() ? '' : 'ph'}">${esc(t.title.trim() || tr('taskTitlePh'))}</b>${(t.after || []).length ? `<span class="pv-after">${ic('lock', 11, 2.4)} ${esc(tr('afterShort', { n: t.after.map(k => { const j = T.tasks.findIndex(x => x.k === k); return j < 0 ? '' : (T.tasks[j].title.trim() || (j + 1) + '.'); }).filter(Boolean).join(', ') }))}</span>` : ''}</div>
    <div class="pv-b"><div class="pv-cl"><span>${t.photo ? tr('mustShowW') : tr('checkWhat')}</span>${cl.map(c => `<i>${ic('check', 11, 3)}<em>${esc(c)}</em></i>`).join('')}</div>
    ${t.photo ? `<div class="pv-shot"><svg class="vf" viewBox="0 0 100 100" aria-hidden="true"><path d="M12 28V12h16M72 12h16v16M88 72v16H72M28 88H12V72" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>${ic('cam', 26, 1.8)}<span>${tr('tapToShoot')}</span></div>` : `<div class="pv-np">${ic('check', 24, 2.6)}<span>${tr('noPhotoNeeded')}</span></div>`}</div>
    <div class="pv-f"><span class="${t.photo ? '' : 'g'}">${t.photo ? ic('cam', 15, 2) + ' ' + tr('shoot') : ic('check', 15, 2.6) + ' ' + tr('markDone')}</span></div></div>`;
}
/* ---------- task order in templates ---------- */
const tkKey = () => Math.random().toString(36).slice(2, 10);
// Keep only prerequisites that are still earlier in the list.
function tplFixOrder(T) { const at = {}; T.tasks.forEach((t, i) => { at[t.k] = i; }); T.tasks.forEach((t, i) => { t.after = (t.after || []).filter(k => at[k] != null && at[k] < i); }); }
const tplIsSeq = T => T.tasks.length > 1 && T.tasks.every((t, i) => i === 0 ? !(t.after || []).length : (t.after || []).length === 1 && t.after[0] === T.tasks[i - 1].k);
function orderSel(T, t, i) {
  if (i === 0) return `<div class="tko first">${ic('flag', 15, 2)}<span>${tr('orderFirst')}</span></div>`;
  const cur = (t.after || [])[0] || '', more = (t.after || []).length > 1;
  return `<label class="tko">${ic('lock', 15, 2)}<span class="vh">${tr('orderLabel')}</span><select data-act="tafter" data-i="${i}" aria-label="${esc(tr('orderLabel'))}">${more ? `<option value="__keep" selected>${esc(tr('orderAfterN', { n: t.after.length }))}</option>` : ''}<option value="" ${!cur ? 'selected' : ''}>${esc(tr('orderAny'))}</option>${T.tasks.slice(0, i).map((x, j) => `<option value="${x.k}" ${!more && cur === x.k ? 'selected' : ''}>${esc(tr('orderAfter', { n: (j + 1) + '. ' + (x.title.trim() || tr('task')) }))}</option>`).join('')}</select></label>`;
}
function templateEditor(id) {
  const key = id || 'novi';
  if (ui.tplKey !== key) {
    const t = id && S.templates.find(x => x.id === id);
    const tt = t ? [...t.template_tasks].sort((a, b) => a.position - b.position) : [], keys = tt.map(() => tkKey()), byPos = {};
    tt.forEach((x, i) => { byPos[x.position] = keys[i]; });
    ui.tpl = t ? { id: t.id, name: t.name, scope: t.scope || '', tasks: tt.map((x, i) => ({ k: keys[i], title: x.title, cl: [...(x.checklist || [])], photo: x.photo_required !== false, after: (x.after_pos || []).map(pp => byPos[pp]).filter(Boolean) })) } : { id: null, name: '', scope: '', tasks: [{ k: tkKey(), title: '', cl: [], photo: true, after: [] }] };
    ui.tplKey = key; ui.tplFocus = 0; ui.tplNew = null;
  }
  const T = ui.tpl;
  if (id && !S.templates.find(x => x.id === id)) return shell({ active: 'sabloni', title: tr('template'), body: `<div class="card empty"><h3>${tr('tplNotFound')}</h3><a class="btn btn-o" href="#/sabloni">${tr('back')}</a></div>` });
  const sug = dict('clSuggest'), quick = tplQuick(T), nPhoto = T.tasks.filter(t => t.photo).length, nw = ui.tplNew; ui.tplNew = null;
  const card = (t, i) => {
    const free = sug.filter(x => !t.cl.includes(x)).slice(0, 5);
    return `<article class="tk ${ui.tplFocus === i ? 'focus' : ''} ${t.photo ? '' : 'nop'} ${nw === i ? 'new' : ''}" data-i="${i}">
    <div class="tkh"><span class="tkn">${i + 1}</span><input class="tkt" maxlength="200" aria-label="${esc(tr('task'))} ${i + 1}" data-b="tpl.tasks.${i}.title" data-tk="${i}" value="${esc(t.title)}" placeholder="${esc(tr('taskTitlePh'))}" autocomplete="off">
      <div class="tkc"><button type="button" data-act="tmove" data-i="${i}" data-d="-1" aria-label="${esc(tr('moveUp'))}" ${i === 0 ? 'disabled' : ''}>${ic('up', 18, 2)}</button><button type="button" data-act="tmove" data-i="${i}" data-d="1" aria-label="${esc(tr('moveDown'))}" ${i === T.tasks.length - 1 ? 'disabled' : ''}>${ic('down', 18, 2)}</button><button type="button" data-act="tdel" data-i="${i}" aria-label="${esc(tr('deleteTask'))}" ${T.tasks.length === 1 ? 'disabled' : ''}>${ic('trash', 18)}</button></div></div>
    <div class="tkb">
      <div class="tkl">${ic(t.photo ? 'cam' : 'list', 15, 2)} ${t.photo ? tr('mustShow') : tr('checkWhat')}</div>
      <div class="clc">${t.cl.map((c, j) => `<span class="clchip">${esc(c)}<button type="button" data-act="cl-del" data-i="${i}" data-j="${j}" aria-label="${esc(tr('remove'))}: ${esc(c)}">${ic('x', 13, 2.4)}</button></span>`).join('')}<input class="clin" maxlength="200" data-cl="${i}" placeholder="${esc(tr('clAddPh'))}" aria-label="${esc(tr('clAddPh'))}" autocomplete="off"></div>
      ${free.length ? `<div class="cls">${free.map(x => `<button type="button" data-act="cl-add" data-i="${i}" data-v="${esc(x)}">${ic('plus', 12, 2.6)} ${esc(x)}</button>`).join('')}</div>` : ''}
      <label class="sw"><input type="checkbox" data-act="tphoto" data-i="${i}" ${t.photo ? 'checked' : ''}><span class="swt" aria-hidden="true"></span><span class="swx"><b>${tr('photoReq')}</b><span class="xs mut">${t.photo ? tr('photoReqOn') : tr('photoReqOff')}</span></span>${ic(t.photo ? 'cam' : 'camoff', 20, 1.8)}</label>
      ${orderSel(T, t, i)}
    </div></article>`;
  };
  const body = `<a class="back" href="#/sabloni">${ic('back', 16, 2.2)} ${tr('nav_templates')}</a>
    <form class="tpled" data-form="tpl" novalidate><div class="tpcol">
      <section class="card tph"><input id="tn" maxlength="160" class="tpn" data-b="tpl.name" value="${esc(T.name)}" placeholder="${esc(tr('templateName'))}" aria-label="${esc(tr('templateName'))}" required autocomplete="off">
        <div class="tps"><label for="ts">${ic('list', 15, 2)} ${tr('workType')}</label><input id="ts" maxlength="80" data-b="tpl.scope" value="${esc(T.scope)}" placeholder="${esc(tr('workTypePh'))}" autocomplete="off"></div>
        <p class="xs mut">${tr('templateExplain')}</p></section>
      <div class="tpst"><h2>${tr('tasks')}</h2><span class="tpc2"><span>${ic('list', 14, 2)} ${esc(trn('nTasks', T.tasks.length))}</span><span>${ic('cam', 14, 2)} ${tr('tplStats', { p: nPhoto })}</span></span>${T.tasks.length > 1 ? `<button type="button" class="seqb ${tplIsSeq(T) ? 'on' : ''}" data-act="tseq" aria-pressed="${tplIsSeq(T)}">${ic('lock', 14, 2)} ${tr('orderAllSeq')}</button>` : ''}</div>
      <p class="xs mut tkohint">${tr('orderHint')}</p>
      <div class="tks">${T.tasks.map(card).join('')}<button type="button" class="addt" data-act="tadd">${ic('plus', 18, 2)} ${tr('addTask')}</button></div>
      ${quick.length ? `<section class="qa"><div class="qah">${ic('plus', 15, 2.4)} ${tr('quickAdd')}</div><div class="qal">${quick.map(([title], q) => `<button type="button" data-act="tquick" data-q="${q}">${esc(title)}</button>`).join('')}</div></section>` : ''}
      <div class="err" role="alert"></div>
      <div class="savebar">${T.id ? `<button class="btn btn-d" type="button" data-act="tpl-del" style="margin-right:auto">${ic('trash', 18)} ${tr('delete')}</button>` : ''}<a class="btn btn-q" href="#/sabloni">${tr('cancel')}</a><button class="btn btn-p" type="submit">${tr('saveTemplate')}</button></div>
    </div><aside class="tpv" aria-hidden="true"><div class="tpvh">${tr('previewH')}</div><div id="pv">${tplPreview()}</div></aside></form>`;
  return shell({ active: 'sabloni', title: T.id ? tr('editTemplate') : tr('newTemplate'), body });
}
const tplFocusEl = sel => setTimeout(() => { const x = app.querySelector(sel); if (x) { x.focus(); if (x.scrollIntoView && !x.closest('.tk.focus')) x.scrollIntoView({ block: 'nearest' }); } });
const tplAddTask = (at, title = '', cl = []) => { const T = ui.tpl, seq = tplIsSeq(T) && at === T.tasks.length; T.tasks.splice(at, 0, { k: tkKey(), title, cl: [...cl], photo: true, after: seq ? [T.tasks[at - 1].k] : [] }); ui.tplFocus = at; ui.tplNew = at; render(); tplFocusEl(title ? `.clin[data-cl="${at}"]` : `.tkt[data-tk="${at}"]`); };

/* ---------- team ---------- */
function teamPage() {
  const mrow = m => {
    const owner = m.role === 'owner';
    const st = m.user_id ? `<span class="st on">${tr('loggedIn')}</span>` : `<span class="st">${tr('notLoggedIn')}</span>`;
    return `<div class="mrow"><a href="#/radnik/${m.id}" class="mav" aria-label="${esc(tr('profile'))}: ${esc(m.name)}">${AV(m, 40)}</a><div class="grow"><div class="nm"><a class="mnl" href="#/radnik/${m.id}">${esc(m.name)}</a>${m.id === S.me.id ? ` <span class="xs mut">(${tr('you')})</span>` : ''}</div><div class="row" style="gap:10px">${owner ? `<span class="xs mut">${tr('r_owner')}</span>` : m.role === 'manager' ? `<span class="xs mut">${tr('r_manager')}</span>` : ''}${m.active ? (owner ? '' : st) : `<span class="xs t-red">${tr('accessOff')}</span>`}</div></div>
      ${!owner && m.active ? `<button class="btn btn-o btn-s" type="button" data-act="invite" data-m="${m.id}">${ic('link', 16)} <span class="only-d" style="display:inline">${tr('link')}</span></button>` : ''}
      ${isMgr() && !(owner && m.id !== S.me.id) ? `<button class="ibtn" type="button" data-act="edit-member" data-m="${m.id}" aria-label="${esc(tr('edit'))}: ${esc(m.name)}">${ic('edit', 18)}</button>` : ''}</div>`;
  };
  const mgmt = S.members.filter(m0 => !m0.erased_at).filter(m => m.role !== 'worker');
  const teams = S.teams.map(t => { const ms = S.members.filter(m0 => !m0.erased_at).filter(m => m.role === 'worker' && m.team_id === t.id); return `<section class="card sec"><div class="tmh"><h2>${esc(t.name)}${t.kind === 'subcontractor' ? `<span class="pill p-sub">${tr('subcontractor')}</span>` : ''}</h2><div class="acts"><button class="btn btn-q btn-s" type="button" data-act="add-member" data-team="${t.id}">${ic('plus', 16, 2.2)} ${tr('worker')}</button><button class="ibtn" type="button" data-act="edit-team" data-t="${t.id}" aria-label="${esc(tr('editTeam'))}: ${esc(t.name)}">${ic('edit', 18)}</button></div></div>${ms.length ? ms.map(mrow).join('') : `<p class="xs mut" style="padding:10px 0 2px">${tr('noWorkers')}</p>`}</section>`; }).join('');
  const loose = S.members.filter(m0 => !m0.erased_at).filter(m => m.role === 'worker' && !m.team_id);
  const body = `${teamTabs('ekipe')}<section class="card sec"><div class="tmh"><h2>${tr('management')}</h2></div>${mgmt.map(mrow).join('')}</section>${teams}${loose.length ? `<section class="card sec"><div class="tmh"><h2>${tr('noTeam')}</h2></div>${loose.map(mrow).join('')}</section>` : ''}`;
  return shell({ active: 'tim', title: tr('nav_team'), body, actions: `<button class="btn btn-o" type="button" data-act="edit-team">${ic('plus', 18, 2.2)} ${tr('team')}</button><button class="btn btn-p" type="button" data-act="add-member">${ic('plus', 18, 2.2)} ${tr('worker')}</button>`, mact: `<button class="ibtn dark" type="button" data-act="add-member" aria-label="${esc(tr('addWorker'))}">${ic('plus', 20, 2.2)}</button>` });
}
const teamTabs = cur => `<div class="tabs ttabs" role="navigation"><a href="#/tim" ${cur === 'ljudi' ? 'aria-current="page"' : ''}>${ic('user', 16)} ${tr('tab_people')} <span>${S.members.filter(m0 => !m0.erased_at).filter(m => m.active).length}</span></a><a href="#/tim/ekipe" ${cur === 'ekipe' ? 'aria-current="page"' : ''}>${ic('team', 16)} ${tr('tab_teams')} <span>${S.teams.length}</span></a></div>`;
function memStats(m) {
  const done = S.tasks.filter(t => t.done_by === m.id && t.done_at).sort((a, b) => b.done_at.localeCompare(a.done_at));
  const last = done[0] || null, t0 = today0();
  const today = done.filter(t => new Date(t.done_at) >= t0);
  const active = memProjects(m).filter(p => p.status !== 'completed');
  const st = !m.active ? 'off' : last && Date.now() - new Date(last.done_at) < 3 * 36e5 ? 'now' : today.length ? 'today' : 'idle';
  const gps = today.find(t => t.photo_lat != null);
  const open = S.sessions.find(s => s.member_id === m.id && !s.ended_at);
  return { done, last, today, active, st: open && m.active ? 'now' : st, gps, open };
}
const stLabel = (m, x) => x.open && x.st === 'now' ? tr('workingAt', { p: (P(x.open.project_id) || {}).name || '', t: fT(x.open.started_at) }) : x.st === 'off' ? tr('accessOff') : x.st === 'now' ? tr('activeNow') + ', ' + dur(x.last.done_at) : x.st === 'today' ? tr('lastSeen', { t: fDT(x.last.done_at) }) : x.last ? tr('lastSeen', { t: fDT(x.last.done_at) }) : (m.user_id ? tr('neverActive') : tr('notLoggedIn'));
function peoplePage() {
  const list = S.members.filter(m0 => !m0.erased_at).filter(m => !m.erased_at && (m.active || m.role !== 'owner')).map(m => ({ m, x: memStats(m) }));
  const ord = { now: 0, today: 1, idle: 2, off: 3 };
  list.sort((a, b) => ord[a.x.st] - ord[b.x.st] || a.m.name.localeCompare(b.m.name));
  const f = ui.pfilter || 'all', tf = ui.pteam || '';
  const shown = list.filter(({ m, x }) => (f === 'all' || (f === 'today' && (x.st === 'now' || x.st === 'today')) || (f === 'free' && m.active && !x.active.length)) && (!tf || m.team_id === tf));
  const nToday = list.filter(({ x }) => x.st === 'now' || x.st === 'today').length, nFree = list.filter(({ m, x }) => m.active && !x.active.length).length;
  const pins = list.filter(({ x }) => x.gps || (x.open && x.open.start_lat != null)).map(({ m, x }) => x.open && x.open.start_lat != null ? [x.open.start_lat, x.open.start_lng, initials(m.name), m.name, (P(x.open.project_id) || {}).name || ''] : [x.gps.photo_lat, x.gps.photo_lng, initials(m.name), m.name, (P(x.gps.project_id) || {}).name || '']);
  const chip = (k, l, n) => `<button type="button" class="chip" data-act="pfilter" data-v="${k}" aria-pressed="${f === k}">${tr(l)} <span class="cn">${n}</span></button>`;
  const card = ({ m, x }) => {
    const team = S.teams.find(t => t.id === m.team_id), now = !x.open && x.last && x.st !== 'idle' ? x.last : null;
    return `<a class="card pcard st-${x.st}" href="#/radnik/${m.id}" data-name="${esc(m.name.toLowerCase())}">
      <div class="pch">${AV(m, 48)}<span class="sdot" aria-hidden="true"></span><div class="grow"><div class="nm">${esc(m.name)}</div><div class="xs mut">${esc(m.position || roleName(m))}${team ? ' · ' + esc(team.name) : ''}</div></div></div>
      <div class="pst ${x.st}">${esc(stLabel(m, x))}</div>
      ${x.open ? `<div class="pnow live"><span class="ldot"></span><span><b>${esc((P(x.open.project_id) || {}).name || '')}</b><span data-since="${x.open.started_at}">${fDur(sessMs(x.open))}</span></span></div>` : ''}
      ${now ? `<div class="pnow">${ic('cam', 15, 2)}<span><b>${esc((P(now.project_id) || {}).name || '')}</b>${esc(now.title)}</span></div>` : ''}
      <div class="pproj">${x.active.length ? x.active.slice(0, 3).map(p => { const g = prog(p); return `<div class="ppr"><span class="grow">${esc(p.name)}</span><span class="mini"><i style="width:${g.total ? Math.round(g.done / g.total * 100) : 0}%"></i></span><span class="xs mut tn">${g.done}/${g.total}</span></div>`; }).join('') + (x.active.length > 3 ? `<div class="xs mut">${tr('andMore', { n: x.active.length - 3 })}</div>` : '') : `<div class="xs mut">${tr('noAssignedProj')}</div>`}</div>
      <div class="pfoot xs mut"><span>${trn('tasksToday', x.today.length)}</span>${m.phone ? `<span>${ic('call', 13, 2)} ${esc(m.phone)}</span>` : ''}</div></a>`;
  };
  const body = `${teamTabs('ljudi')}
    ${pins.length ? `<section class="card wmap"><div class="sech"><h2>${tr('whereToday')}</h2><span class="xs mut">${trn('onFieldN', pins.length)}</span></div><div class="mmap pmap2" data-pmap='${esc(JSON.stringify(pins))}'></div></section>` : ''}
    <div class="pbar"><div class="chips">${chip('all', 'allPeople', list.length)}${chip('today', 'activeToday', nToday)}${chip('free', 'noAssign', nFree)}</div>
      <div class="row pbr">${S.teams.length ? `<select class="inp sel" data-act="pteam" aria-label="${esc(tr('col_team'))}"><option value="">${tr('allTeams')}</option>${S.teams.map(t => `<option value="${t.id}" ${tf === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>` : ''}<label class="srch">${ic('search', 17, 2)}<input id="wq" type="search" placeholder="${esc(tr('searchPeople'))}" aria-label="${esc(tr('searchPeople'))}" value="${esc(ui.wq || '')}"></label></div></div>
    <div class="pgrid">${shown.map(card).join('') || `<div class="card empty"><p class="mut">${tr('nothingHere')}</p></div>`}</div>`;
  return shell({ active: 'tim', title: tr('nav_team'), body, actions: `<button class="btn btn-o" type="button" data-act="edit-team">${ic('plus', 18, 2.2)} ${tr('team')}</button><button class="btn btn-p" type="button" data-act="add-member">${ic('plus', 18, 2.2)} ${tr('worker')}</button>`, mact: `<button class="ibtn dark" type="button" data-act="add-member" aria-label="${esc(tr('addWorker'))}">${ic('plus', 20, 2.2)}</button>` });
}
const EMP = ['full', 'part', 'season', 'contract', 'sub'];
function profilePage(id) {
  const m = M(id);
  if (!m) return shell({ active: 'tim', title: tr('profile'), body: `<div class="card empty"><h3>${tr('profileNotFound')}</h3><a class="btn btn-o" href="#/tim">${tr('backToPeople')}</a></div>` });
  const x = memStats(m), d = S.profiles[m.id] || {}, team = S.teams.find(t => t.id === m.team_id), em = dict('emp');
  const mon = new Date(); mon.setDate(1); mon.setHours(0, 0, 0, 0);
  const nMonth = x.done.filter(t => new Date(t.done_at) >= mon).length;
  const digits = (m.phone || '').replace(/[^\d+]/g, '').replace(/^\+/, '');
  const row = (l, v) => v ? `<div><dt>${l}</dt><dd>${v}</dd></div>` : '';
  const lic = Array.isArray(d.lic) ? d.lic.filter(l => l && l.n) : [];
  const licH = lic.map(l => { const exp = l.exp ? pd(l.exp) : null, days = exp ? Math.round((exp - today0()) / DAY) : null; const cls = days == null ? '' : days < 0 ? 'p-late' : days <= 30 ? 'p-rev' : 'p-done'; return `<div class="lic"><span class="lici">${ic('badge', 18)}</span><div class="grow"><b>${esc(l.n)}</b>${l.no ? `<div class="xs mut">${esc(l.no)}</div>` : ''}</div>${exp ? `<span class="pill ${cls}">${days < 0 ? tr('expired') : days <= 30 ? tr('expSoon') : tr('validTo', { d: fDate(l.exp) })}</span>` : ''}</div>`; }).join('');
  const tags = a => (Array.isArray(a) ? a : []).filter(Boolean).map(t => `<span class="tag2">${esc(t)}</span>`).join('');
  const personal = [row(tr('f_phone'), m.phone ? `<a href="tel:${esc(m.phone.replace(/[^\d+]/g, ''))}">${esc(m.phone)}</a>` : ''), row(tr('email'), d.email ? `<a href="mailto:${esc(d.email)}">${esc(d.email)}</a>` : ''), row(tr('f_birth'), d.birth ? fDate(d.birth) : ''), row(tr('address'), esc([d.address, d.city].filter(Boolean).join(', ')))].join('');
  const job = [row(tr('f_position'), esc(m.position || '')), row(tr('col_team'), team ? esc(team.name) : ''), row(tr('role'), esc(roleName(m))), row(tr('f_emp'), d.emp ? esc(em[d.emp] || '') : ''), row(tr('f_since'), d.since ? fDate(d.since) : ''), row(tr('f_rate'), esc(d.rate || ''))].join('');
  const gear = [row(tr('f_top'), esc(d.top || '')), row(tr('f_pants'), esc(d.pants || '')), row(tr('f_shoes'), esc(d.shoes || ''))].join('');
  const ice = [row(tr('fullName'), esc(d.iceName || '')), row(tr('f_phone'), d.icePhone ? `<a href="tel:${esc(String(d.icePhone).replace(/[^\d+]/g, ''))}">${esc(d.icePhone)}</a>` : '')].join('');
  const sec = (icn, h, inner) => inner ? `<section class="card psec"><h3>${ic(icn, 18)} ${h}</h3>${inner}</section>` : '';
  const empty = !personal && !d.emp && !d.since && !lic.length && !(d.skills || []).length && !gear && !ice && !d.notes;
  const recent = x.done.slice(0, 8).map(t => { const p = P(t.project_id); return `<a class="rw" href="#/projekti/${t.project_id}">${t.photo_path ? `<span class="th">${img(t.photo_path, '', 'th')}</span>` : `<span class="th thc">${ic('check', 20, 2.6)}</span>`}<div class="grow"><div class="b6 sm">${esc(t.title)}</div><div class="xs mut">${esc(p ? p.name : '')}, ${fDT(t.done_at)}</div></div>${p && gpsInfo(p, t) ? `<span class="gps ${gpsInfo(p, t).cls}">${ic('pin', 14, 2)}<span>${esc(gpsInfo(p, t).text)}</span></span>` : ''}</a>`; }).join('');
  const projs = x.active.map(p => { const g = prog(p); return `<a class="ppj" href="#/projekti/${p.id}"><div class="sb"><b>${esc(p.name)}</b>${pill(p)}</div><div class="segl">${segs(p)}<span class="cnt">${g.done}/${g.total}</span></div><div class="xs mut">${p.address ? esc(p.address) + ', ' : ''}${tr('dueShort', { d: fDay(p.due_date) })}</div></a>`; }).join('');
  const body = `<a class="back" href="#/tim">${ic('back', 16, 2.2)} ${tr('tab_people')}</a>
    <section class="card phero st-${x.st}">
      <label class="pav" title="${esc(tr('changePhoto'))}">${AV(m, 96)}<span class="pavc">${ic('cam', 18, 2)}</span><input type="file" accept="image/*" class="vh" data-act="avatar" data-m="${m.id}" aria-label="${esc(tr('changePhoto'))}"></label>
      <div class="grow phi"><h2>${esc(m.name)}</h2><div class="mut">${esc([m.position, team && team.name, roleName(m)].filter(Boolean).join(' · '))}</div><div class="pst ${x.st}">${esc(stLabel(m, x))}</div></div>
      <div class="pacts">${m.phone ? `<a class="btn btn-o" href="tel:${esc(m.phone.replace(/[^\d+]/g, ''))}">${ic('call', 17, 2)} ${tr('call')}</a>` : ''}${digits ? `<a class="btn btn-o" href="https://wa.me/${esc(digits)}" target="_blank" rel="noopener">${WA} WhatsApp</a>` : ''}${m.role !== 'owner' && m.active ? `<button class="btn btn-o" type="button" data-act="invite" data-m="${m.id}">${ic('link', 17)} ${tr('link')}</button>` : ''}<button class="btn btn-p" type="button" data-act="edit-profile" data-m="${m.id}">${ic('edit', 17)} ${tr('editProfile')}</button>${!(m.role === 'owner' && m.id !== S.me.id) ? `<button class="ibtn" type="button" data-act="edit-member" data-m="${m.id}" aria-label="${esc(tr('accessTeam'))}" title="${esc(tr('accessTeam'))}">${ic('team', 18)}</button>` : ''}</div>
    </section>
    <div class="pkpi"><div><b data-count="${x.active.length}">${x.active.length}</b><span>${tr('st_activeProj')}</span></div><div><b data-count="${nMonth}">${nMonth}</b><span>${tr('st_month')}</span></div><div><b class="sm">${fDur(S.sessions.filter(s => s.member_id === m.id && new Date(s.started_at) >= weekStart(0)).reduce((a, s) => a + sessMs(s), 0))}</b><span>${tr('hoursWeek')}</span></div><div><b class="sm">${x.last ? fDT(x.last.done_at) : '—'}</b><span>${tr('st_last')}</span></div></div>
    <div class="pcols"><div class="stack">
      <section class="card psec"><h3>${ic('folder', 18)} ${tr('currentWork')}</h3>${projs || `<p class="xs mut">${tr('noAssignedProj')}</p>`}</section>
      <section class="card psec"><h3>${ic('cam', 18)} ${tr('recentWork')}</h3>${recent || `<p class="xs mut">${tr('noRecent')}</p>`}</section>
    </div><div class="stack">
      ${empty ? `<button type="button" class="card pempty" data-act="edit-profile" data-m="${m.id}">${ic('user', 26, 1.8)}<b>${tr('completeProfile')}</b><span class="xs mut">${tr('completeProfileP')}</span></button>` : ''}
      ${sec('user', tr('sec_personal'), personal && `<dl class="pdl">${personal}</dl>`)}
      ${sec('bolt', tr('sec_job'), job && `<dl class="pdl">${job}</dl>`)}
      ${sec('badge', tr('sec_quals'), (licH || (d.skills || []).length || (d.langs || []).length) && `${licH}${(d.skills || []).length ? `<div class="tgl"><span class="xs mut">${tr('sec_skills')}</span><div class="tgs">${tags(d.skills)}</div></div>` : ''}${(d.langs || []).length ? `<div class="tgl"><span class="xs mut">${tr('sec_langs')}</span><div class="tgs">${tags(d.langs)}</div></div>` : ''}`)}
      ${sec('shirt', tr('sec_gear'), gear && `<dl class="pdl g3c">${gear}</dl>`)}
      ${sec('heart', tr('sec_ice'), ice && `<dl class="pdl">${ice}</dl>`)}
      ${sec('file', tr('sec_notes'), d.notes && `<p class="pnotes">${esc(d.notes)}</p>`)}
    </div></div>`;
  return shell({ active: 'tim', title: m.name, sub: esc(tr('profile')), body });
}
function profileForm(m) {
  const P0 = ui.mp, d = P0.data, em = dict('emp');
  const f = (k, l, type = 'text', ph = '') => `<div class="fld"><label for="mp_${k}">${l}</label><input id="mp_${k}" type="${type}" data-b="mp.data.${k}" value="${esc(d[k] || '')}" ${ph ? `placeholder="${esc(ph)}"` : ''}></div>`;
  return `<form class="dlg" data-form="profile" data-m="${m.id}" novalidate><div class="row" style="gap:14px">${AV(m, 48)}<div><h2>${tr('editProfile')}</h2><div class="xs mut">${esc(m.name)}</div></div></div>
    <p class="sm mut pfopt">${esc(tr('pf_optional'))}</p>
    <fieldset class="pfs"><legend>${ic('user', 16)} ${tr('sec_personal')}</legend><div class="f3">
      <div class="fld"><label for="mp_pos">${tr('f_position')}</label><input id="mp_pos" data-b="mp.position" value="${esc(P0.position)}" placeholder="${esc(tr('f_positionPh'))}" list="posl"><datalist id="posl">${dict('positions').map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>
      <div class="fld"><label for="mp_ph">${tr('f_phone')}</label><input id="mp_ph" type="tel" data-b="mp.phone" value="${esc(P0.phone)}" placeholder="+387 61 …"></div>
      ${f('email', tr('email'), 'email')}${f('birth', tr('f_birth'), 'date')}${f('address', tr('address'))}${f('city', tr('f_city'))}</div></fieldset>
    <fieldset class="pfs"><legend>${ic('bolt', 16)} ${tr('sec_job')}</legend><div class="f3">
      <div class="fld"><label for="mp_emp">${tr('f_emp')}</label><select id="mp_emp" data-b="mp.data.emp"><option value="">—</option>${EMP.map(k => `<option value="${k}" ${d.emp === k ? 'selected' : ''}>${esc(em[k])}</option>`).join('')}</select></div>
      ${f('since', tr('f_since'), 'date')}${f('rate', tr('f_rate'), 'text', tr('f_ratePh'))}</div></fieldset>
    <fieldset class="pfs"><legend>${ic('badge', 16)} ${tr('sec_quals')}</legend><div id="mlic" class="licl">${licRows()}</div>
      <div class="f2"><div class="fld"><label for="mp_sk">${tr('sec_skills')}</label><input id="mp_sk" data-b="mp.skills" value="${esc(P0.skills)}" placeholder="${esc(tr('f_skillsPh'))}"></div><div class="fld"><label for="mp_lg">${tr('sec_langs')}</label><input id="mp_lg" data-b="mp.langs" value="${esc(P0.langs)}" placeholder="${esc(tr('f_langsPh'))}"></div></div></fieldset>
    <fieldset class="pfs"><legend>${ic('shirt', 16)} ${tr('sec_gear')}</legend><div class="f3">${f('top', tr('f_top'), 'text', 'L')}${f('pants', tr('f_pants'), 'text', '52')}${f('shoes', tr('f_shoes'), 'text', '43')}</div></fieldset>
    <fieldset class="pfs"><legend>${ic('heart', 16)} ${tr('sec_ice')}</legend><div class="f2">${f('iceName', tr('fullName'))}${f('icePhone', tr('f_phone'), 'tel')}</div></fieldset>
    <fieldset class="pfs"><legend>${ic('file', 16)} ${tr('sec_notes')}</legend><textarea class="inp" data-b="mp.data.notes" rows="3" aria-label="${esc(tr('sec_notes'))}" aria-describedby="mp_nh">${esc(d.notes || '')}</textarea><p id="mp_nh" class="xs mut">${esc(tr('pf_notesHint'))}</p></fieldset>
    <div class="err" role="alert"></div>
    <div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('cancel')}</button><button class="btn btn-p" type="submit">${tr('save')}</button></div></form>`;
}
const licRows = () => `${ui.mp.data.lic.map((l, i) => `<div class="licr"><input class="inp" data-b="mp.data.lic.${i}.n" value="${esc(l.n || '')}" placeholder="${esc(tr('f_lic'))}" aria-label="${esc(tr('f_lic'))}"><input class="inp" data-b="mp.data.lic.${i}.no" value="${esc(l.no || '')}" placeholder="${esc(tr('f_licNo'))}" aria-label="${esc(tr('f_licNo'))}"><label class="lexp"><span class="xs mut">${tr('f_licExp')}</span><input class="inp" type="date" data-b="mp.data.lic.${i}.exp" value="${esc(l.exp || '')}"></label><button type="button" class="ibtn" data-act="lic-del" data-i="${i}" aria-label="${esc(tr('remove'))}">${ic('x', 16, 2)}</button></div>`).join('')}<button type="button" class="chip" data-act="lic-add">${ic('plus', 14, 2.4)} ${tr('addLic')}</button>`;
function openProfileForm(m) {
  const d = JSON.parse(JSON.stringify(S.profiles[m.id] || {}));
  d.lic = Array.isArray(d.lic) ? d.lic : [];
  ui.mp = { id: m.id, position: m.position || '', phone: m.phone || '', skills: (d.skills || []).join(', '), langs: (d.langs || []).join(', '), data: d };
  modal(profileForm(m), 'wide');
}
async function mountPeopleMap() {
  const el = app.querySelector('[data-pmap]:not(.on)'); if (!el) return;
  el.classList.add('on');
  let L; try { L = await loadL(); } catch (_) { el.classList.add('fail'); return; }
  if (!document.body.contains(el)) return;
  const pins = JSON.parse(el.dataset.pmap);
  const m = L.map(el, { scrollWheelZoom: false, zoomControl: true, dragging: !TOUCH, tap: !TOUCH });
  m.attributionControl.setPrefix(false);
  L.tileLayer(TILE, { maxZoom: 19, attribution: ATTR }).addTo(m);
  const pts = pins.map(([a, b, ini, name, proj]) => { L.marker([a, b], { icon: L.divIcon({ className: 'ppin', html: `<span>${esc(ini)}</span>`, iconSize: [36, 36], iconAnchor: [18, 18] }), title: name }).bindTooltip(`<b>${esc(name)}</b><br>${esc(proj)}`, { direction: 'top', offset: [0, -16] }).addTo(m); return [a, b]; });
  if (pts.length === 1) m.setView(pts[0], 15); else m.fitBounds(L.latLngBounds(pts).pad(0.3), { maxZoom: 15 });
}
const inviteLink = tok => BASE + '#/poziv/' + tok;
function invitePanel(m, tok) {
  const link = inviteLink(tok), first = m.name.split(' ')[0], msg = tr('inviteMsg', { name: first, link });
  return `<div class="invite"><span class="sm">${tr('inviteHow', { name: esc(first) })}</span><code>${esc(link)}</code>
    <div class="acts"><button class="btn btn-p btn-s" type="button" data-act="copy" data-v="${esc(link)}">${ic('copy', 16)} ${tr('copy')}</button><a class="btn btn-o btn-s" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${WA} WhatsApp</a>${navigator.share ? `<button class="btn btn-o btn-s" type="button" data-act="share" data-v="${esc(link)}" data-n="${esc(first)}">${ic('share', 16)} ${tr('send')}</button>` : ''}</div></div>`;
}
function memberForm(m, teamId) {
  const edit = !!m, owner = S.me.role === 'owner';
  const role = edit ? m.role : 'worker';
  return `<form class="dlg" data-form="${edit ? 'edit-member' : 'add-member'}" ${edit ? `data-m="${m.id}"` : ''} novalidate>
    <h2>${edit ? tr('editMember') : tr('newWorker')}</h2>
    <div class="fld"><label for="mn">${tr('fullName')}</label><input id="mn" maxlength="120" name="name" required value="${edit ? esc(m.name) : ''}"></div>
    <div class="fld"><label for="mt">${tr('col_team')}</label><select id="mt" name="team"><option value="">${tr('noTeam')}</option>${S.teams.map(t => `<option value="${t.id}" ${(edit ? m.team_id : teamId) === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></div>
    ${(!edit || m.role !== 'owner') && owner ? `<div class="fld"><span class="lbl">${tr('role')}</span><div class="chips" role="radiogroup"><label class="tg big"><input type="radio" name="role" value="worker" ${role === 'worker' ? 'checked' : ''}> ${tr('worker')}</label><label class="tg big"><input type="radio" name="role" value="manager" ${role === 'manager' ? 'checked' : ''}> ${tr('r_manager')}</label></div></div>` : `<input type="hidden" name="role" value="${role}">`}
    ${edit && m.role !== 'owner' ? `<label class="tg big"><input type="checkbox" name="active" ${m.active ? 'checked' : ''}> ${tr('accessOn')}</label>` : ''}
    <div class="err" role="alert"></div>
    ${edit && m.role !== 'owner' && m.id !== S.me.id && (m.role === 'worker' || S.me.role === 'owner') ? `<button class="lnk-d" type="button" data-act="erase-member" data-m="${m.id}">${ic('trash', 16)} ${tr('eraseMember')}</button>` : ''}
    <div class="acts">${edit && m.role !== 'owner' && m.active ? `<button class="btn btn-q" type="button" data-act="reset-invite" data-m="${m.id}" style="margin-right:auto">${tr('newLink')}</button>` : ''}<button class="btn btn-q" type="button" data-act="close">${tr('cancel')}</button><button class="btn btn-p" type="submit">${edit ? tr('save') : tr('add')}</button></div>
  </form>`;
}
function teamForm(t) {
  return `<form class="dlg" data-form="team" ${t ? `data-t="${t.id}"` : ''} novalidate><h2>${t ? tr('editTeam') : tr('newTeam')}</h2>
    <div class="fld"><label for="tmn">${tr('teamName')}</label><input id="tmn" maxlength="120" name="name" required value="${t ? esc(t.name) : ''}" placeholder="${esc(tr('teamNamePh'))}"></div>
    <label class="tg big"><input type="checkbox" name="sub" ${t && t.kind === 'subcontractor' ? 'checked' : ''}> ${tr('externalSub')}</label>
    <div class="err" role="alert"></div>
    <div class="acts">${t ? `<button class="btn btn-d" type="button" data-act="del-team" data-t="${t.id}" style="margin-right:auto">${ic('trash', 18)} ${tr('delete')}</button>` : ''}<button class="btn btn-q" type="button" data-act="close">${tr('cancel')}</button><button class="btn btn-p" type="submit">${tr('save')}</button></div></form>`;
}

/* ---------- settings ---------- */
function settingsPage() {
  const owner = S.me.role === 'owner', email = S.session.user.email || '';
  const body = `${ui.isAdmin ? `<a class="card adm-link" href="#/admin">${ic('shield', 22, 2)}<span class="grow"><span class="b6">Proov Admin</span><span class="xs mut" style="display:block">${LANG === 'bs' ? 'Sve kompanije, korisnici i aktivnost na platformi' : 'All companies, users and activity on the platform'}</span></span>${ic('next', 18, 2)}</a>` : ''}<section class="card sec"><form class="stack" data-form="org" novalidate><h2 style="font-size:18px">${tr('company')}</h2>
      <div class="f2"><div class="fld"><label for="on">${tr('name')}</label><input id="on" name="name" value="${esc(S.org.name)}" ${owner ? '' : 'disabled'} required></div><div class="fld"><label for="oc">${tr('city')}</label><input id="oc" name="city" value="${esc(S.org.city || '')}" ${owner ? '' : 'disabled'}></div></div>
      <div class="fld"><label for="oi">${tr('industry')}</label><select id="oi" name="industry" ${owner ? '' : 'disabled'}>${IND_KEYS.map(i => `<option value="${i}" ${S.org.industry === i || S.org.industry === indName(i) ? 'selected' : ''}>${esc(indName(i))}</option>`).join('')}</select></div>
      <div class="err" role="alert"></div>${owner ? `<div class="acts"><button class="btn btn-p" type="submit">${tr('save')}</button></div>` : ''}</form>
      <div class="logoup"><div class="lgbox ${orgLogo() ? 'has' : ''}">${orgLogo() ? `<img src="${esc(orgLogo())}" alt="${esc(tr('logoH'))}">` : ic('upload', 26, 1.8)}</div><div class="grow"><div class="b6">${tr('logoH')}</div><p class="xs mut">${tr('logoP')}</p><div class="row" style="gap:8px;margin-top:10px"><label class="btn btn-o btn-s" for="logoin">${ic('upload', 16, 2)} ${S.org.logo_path ? tr('changeLogo') : tr('uploadLogo')}</label>${S.org.logo_path ? `<button class="btn btn-q btn-s" type="button" data-act="logo-del">${tr('removeLogo')}</button>` : ''}</div><input id="logoin" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="vh" data-act="logo"></div></div></section>
    <section class="card sec stack"><h2 style="font-size:18px">${tr('language')}</h2><div class="row">${langSel('wide')}</div><p class="xs mut">${tr('langNote')}</p></section>
    ${owner ? `<section class="card sec stack dsec" id="data"><h2 style="font-size:18px">${tr('sec_data')}</h2>
      <div class="drow"><div class="grow"><div class="b6">${tr('exportData')}</div><div class="xs mut">${tr('exportP')}</div></div><button class="btn btn-o" type="button" data-act="export">${ic('down', 18, 2)} JSON</button></div>
      <div class="drow"><div class="grow"><div class="b6">${tr('legalDocs')}</div>${legalLinks('inl')}</div></div>
      <div class="drow dz"><div class="grow"><div class="b6 t-red">${tr('deleteOrg')}</div><div class="xs mut">${tr('deleteOrgP')}</div></div><button class="btn btn-d" type="button" data-act="del-org">${ic('trash', 18)} ${tr('delete')}</button></div></section>` : `<section class="card sec">${legalLinks('inl')}</section>`}
    <section class="card sec stack intel-set"><div class="row" style="gap:14px">${INTEL(40, 'idle')}<div><h2 style="font-size:18px">Proov Intelligence</h2><p class="xs mut">${tr('intelSub')}</p></div></div>
      <ul class="ilist">${INTEL_FEATS.map(([k, i, on]) => `<li><span class="fi">${ic(i, 20)}</span><div class="grow"><div class="b6">${esc(intelF(k).t)}</div><div class="xs mut">${esc(intelF(k).p)}</div></div><span class="pill ${on ? 'p-done' : 'p-soon'}">${on ? tr('intelOn') : tr('intelSoon')}</span></li>`).join('')}</ul></section>
    <section class="card sec stack"><h2 style="font-size:18px">${tr('account')}</h2><div class="row"><span class="av">${esc(initials(S.me.name))}</span><div class="grow"><div class="b6">${esc(S.me.name)}</div>${email.includes('@radnik.proov.ba') ? '' : `<div class="xs mut">${esc(email)}</div>`}</div><button class="btn btn-o" type="button" data-act="logout">${ic('logout', 18)} ${tr('logout')}</button></div></section>
    <div class="row" style="justify-content:center;padding:8px 0 16px;gap:8px">${MARK(18)}${BYH()}</div>`;
  return shell({ active: 'postavke', title: tr('settings'), body });
}

/* ---------- report ---------- */
function reportPage(id) {
  const p = P(id);
  if (!p) return `<div class="rep-wrap"><p>${tr('projNotFound')} <a href="#/">${tr('back')}</a></p></div>`;
  const g = prog(p), ts = tasksOf(p.id), draft = p.status !== 'completed';
  const st = [[tr('stamp_created'), p.created_at], [tr('stamp_started'), p.started_at], [tr('stamp_submittedL'), p.submitted_at], [tr('stamp_approved'), p.approved_at]];
  return `<div class="rep-wrap"><div class="rep-bar noprint"><a class="btn btn-o" href="#/projekti/${p.id}">${ic('back', 16, 2.2)} ${tr('back')}</a><div class="acts">${langSel()}<button class="btn btn-p" type="button" data-act="print">${ic('file', 18)} ${tr('downloadPdf')}</button></div></div>
  <article class="rep">${draft ? `<div class="draft">${tr('draft')}</div>` : ''}
    <header class="rh"><div class="rhl">${orgLogo() ? `<img class="rlogo" src="${esc(orgLogo())}" alt="">` : ''}<div><div class="b6" style="font-size:18px">${esc(S.org.name)}</div><div class="xs mut">${esc(S.org.city || '')}</div></div></div><div class="xs mut">${tr('reportNo', { n: esc(p.id.slice(0, 8).toUpperCase()) })}<br>${fFull(new Date().toISOString())}</div></header>
    <h1>${tr('reportH')}</h1>
    <table class="ri"><tr><th>${tr('project')}</th><td>${esc(p.name)}</td><th>${tr('contractor')}</th><td>${esc(S.org.name)}</td></tr>
      <tr><th>${tr('workType')}</th><td>${esc(p.scope || '—')}</td><th>${tr('col_team')}</th><td>${esc(pmOf(p.id).length ? pmOf(p.id).map(memName).join(', ') : teamName(p.team_id))}</td></tr>
      <tr><th>${tr('address')}</th><td>${esc(p.address || '—')}</td><th>${tr('col_due')}</th><td>${fDate(p.due_date)}</td></tr>
      ${hasLoc(p) ? `<tr><th>${tr('location')}</th><td colspan="3">${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}</td></tr>` : ''}</table>
    <h2>${tr('timeline')}</h2>
    <table class="ri">${st.map(([l, v]) => `<tr><th>${l}</th><td>${v ? fFull(v) : '—'}</td></tr>`).join('')}${p.approved_by ? `<tr><th>${tr('approvedBy')}</th><td>${esc(memName(p.approved_by))}</td></tr>` : ''}</table>
    ${(() => { const ses = S.sessions.filter(x => x.project_id === p.id); if (!ses.length) return ''; const by = {}; ses.forEach(x => { (by[x.member_id] = by[x.member_id] || []).push(x); }); const tot = ses.reduce((a, x) => a + sessMs(x), 0);
      return `<h2>${tr('onSiteH')}</h2><table class="ri rtime"><tr><th>${tr('col_worker')}</th><th>${tr('col_first')}</th><th>${tr('col_last')}</th><th>${tr('col_total')}</th></tr>${Object.entries(by).map(([mid, l]) => { const a = [...l].sort((x, y) => x.started_at.localeCompare(y.started_at)); const e = l.filter(x => x.ended_at).sort((x, y) => y.ended_at.localeCompare(x.ended_at))[0]; return `<tr><td>${esc(memName(mid))}</td><td>${fFull(a[0].started_at)}</td><td>${e ? fFull(e.ended_at) : '—'}</td><td><b>${fDur(l.reduce((s, x) => s + sessMs(x), 0))}</b></td></tr>`; }).join('')}<tr class="tot"><td colspan="3">${tr('onSiteTotal', { d: '' })}</td><td><b>${fDur(tot)}</b></td></tr></table>`; })()}
    <h2>${tr('tasksProof', { d: g.done, t: g.total })}</h2>
    ${(() => { const fig = (t, i) => `<figure>${t.photo_path && t.status === 'done' ? (photoUrl(t.photo_path) ? `<img src="${esc(photoUrl(t.photo_path))}" alt="${esc(t.title)}">` : '<div class="photo"><span class="shimmer"></span></div>') : `<div class="photo none ${t.status === 'done' ? 'np yes' : ''}">${t.status === 'rejected' ? tr('inRework') : t.status === 'done' ? tr('confirmedNoPhoto') : tr('noPhoto')}</div>`}<figcaption><b>${i + 1}. ${esc(t.title)}</b><span>${t.done_at && t.status === 'done' ? fFull(t.done_at) : '—'}${t.done_by ? ', ' + esc(memName(t.done_by)) : ''}</span>${apvOf(t) ? `<span class="rg g-ok">${ic('check', 12, 3)} ${esc(apvOf(t).by ? tr('approvedByN', { n: memName(apvOf(t).by) }) : tr('tl_approved'))}</span>` : ''}${t.status === 'done' && gpsInfo(p, t) ? `<span class="rg ${gpsInfo(p, t).cls}">${ic('pin', 12, 2)} ${esc(gpsInfo(p, t).text)}${t.photo_lat != null ? ` (${t.photo_lat.toFixed(5)}, ${t.photo_lng.toFixed(5)})` : ''}</span>` : ''}</figcaption></figure>`; const gs = groupTasks(p.id, ts); let i = 0;
      return gs.length > 1 || (gs[0] && gs[0].s && secsOf(p.id).length > 1) ? gs.map(({ s: sec, ts: l }) => `<h3 class="rsec">${esc(sec ? sec.name : tr('otherTasks'))} <span>${l.filter(t => t.status === 'done').length}/${l.length}</span></h3><div class="rt">${l.map(t => fig(t, i++)).join('')}</div>`).join('') : `<div class="rt">${ts.map(fig).join('')}</div>`; })()}
    <div class="sign"><div><span></span>${tr('contractor')}</div><div><span></span>${tr('investor')}</div></div>
    <div class="rf"><span class="row" style="gap:8px">${MARK(18)}<span>${tr('reportFoot')}</span></span>${BYH()}</div>
  </article></div>`;
}

/* ================= worker ================= */
const offBanner = () => (!navigator.onLine || S.snapAt ? `<div class="banner b-amber">${ic('nosig')}<span>${tr('offline')}${S.snapAt ? ' ' + tr('snapFrom', { t: fDT(new Date(S.snapAt).toISOString()) }) : ''}</span></div>` : '');
function wHome() {
  const ord = { rework: 0, in_progress: 1, planned: 2, review: 3 };
  const list = S.projects.filter(p => p.status !== 'completed').sort((a, b) => ord[a.status] - ord[b.status] || a.due_date.localeCompare(b.due_date));
  const q = S.queue.filter(i => (!i.kind || i.kind === 'confirm') && !isFailed(i)).length;
  return `<div class="ws"><header class="wh"><div class="top"><div class="grow"><div class="ws2 row" style="gap:8px">${orgLogo() ? `<span class="wlogo"><img src="${esc(orgLogo())}" alt=""></span>` : MARK(18, true)}${esc(S.org.name)}</div><h1>${tr('hello', { name: esc(S.me.name.split(' ')[0]) })}</h1></div>${langSel('dk')}<button class="ibtn dk" type="button" data-act="logout" aria-label="${esc(tr('logout'))}">${ic('logout', 20)}</button></div></header>
    <div class="wb">${offBanner()}${failedBox()}${q ? `<div class="banner b-amber">${ic('nosig')}<span>${trn('queuedN', q)}</span></div>` : ''}
    ${list.length ? list.map(p => { const g = prog(p); const ms = mySess(p.id); return `<a class="card wp ${ms ? 'live' : ''}" href="#/p/${p.id}"><div class="sb"><span class="nm">${esc(p.name)}</span>${pill(p)}</div>${ms ? `<div class="wlive"><span class="ldot"></span>${tr('workInProgress')}</div>` : ''}${p.address ? `<div class="xs mut" style="margin-top:-6px">${esc(p.address)}</div>` : ''}<div class="segl">${segs(p)}<span class="cnt">${g.done}/${g.total}</span></div><div class="xs mut">${tr('dueShort', { d: fDay(p.due_date) })}</div></a>`; }).join('') : `<div class="card empty"><div class="eico">${ic('folder', 24)}</div><h3>${tr('noProjects')}</h3><p>${tr('noProjectsW')}</p></div>`}
    </div><div class="row wfoot">${legalLinks('sm')}${BYH()}</div></div>`;
}
function wTaskRow(p, t, locked) {
  const s = tStatus(t), href = `#/z/${p.id}/${t.id}`, x = v => xt(p.id, v);
  // A task assigned to someone else is shown, but only that person can do it.
  let tag; const other = isOthers(t); tag = other ? `<div class="xs mut wasg">${avStack(peopleOf(t), 18, 3)} ${esc(tr('assignedTo', { n: namesOf(peopleOf(t)) }))}</div>` : isMine(t) && peopleOf(t).length > 1 ? `<div class="xs wmine">${avStack(peopleOf(t), 18, 3)} ${esc(tr('withPeople', { n: namesOf(peopleOf(t).filter(id => id !== S.me.id)) }))}</div>` : isMine(t) && tasksOf(p.id).some(isOthers) ? `<div class="xs wmine">${ic('user', 13, 2)} ${tr('yourTask')}</div>` : '';
  const wait = !other && t.status !== 'done' && s !== 'pending' ? waitingFor(t) : [];
  if (wait.length) { locked = true; tag += `<div class="xs wwait">${ic('lock', 13, 2)} ${esc(tr('firstDo', { n: taskNames(p.id, wait) }))}</div>`; }
  if (other) locked = true;
  const opt = t.photo_required === false;
  const okBtn = `<button class="btn btn-g ${s === 'rejected' ? 'btn-lg' : ''}" type="button" data-act="wconfirm" data-p="${p.id}" data-t="${t.id}">${ic('check', 18, 2.6)} ${s === 'rejected' ? tr('markDone') : tr('done')}</button>`;
  if (s === 'rejected') return `<div class="card task rj"><div class="sb"><span class="nm tx">${esc(x(t.title))}</span><span class="pill p-rew">${tr('tl_rework')}</span></div>${tag}${t.reject_reason ? `<div class="sm t-red tx">${esc(x(t.reject_reason))}</div>` : ''}${locked ? '' : opt ? okBtn : `<a class="btn btn-r btn-lg" href="${href}">${ic('cam', 20, 2)} ${tr('reshoot')}</a>`}</div>`;
  if (s === 'done' || s === 'pending') { const path = s === 'pending' ? qItem(t.id).path : t.photo_path; return `<a class="card task" href="${href}">${path ? `<span class="th">${img(path, '', 'th')}</span>` : `<span class="th thc">${ic('check', 22, 2.6)}</span>`}<div class="grow"><div class="nm tx">${esc(x(t.title))}</div>${tag}<div class="xs mut">${s === 'pending' ? (isFailed(qItem(t.id)) ? tr('notSentShort') : tr('waitSignal')) : fDT(t.done_at) + (path ? '' : ', ' + tr('confirmed').toLowerCase())}</div>${s === 'done' ? apvLine(t, 'xs') : ''}</div>${s === 'pending' ? `<span class="okw" role="img" aria-label="${esc(tr('waitSignal'))}">${ic('nosig', 16, 2)}</span>` : `<span class="ok ${fresh(t.done_at) ? 'pop' : ''}" role="img" aria-label="${esc(tr('st_done'))}">${ic('check', 16, 3)}</span>`}</a>`; }
  if (opt) return `<div class="card task ${other ? 'oth' : ''} ${wait.length ? 'wt' : ''}"><a class="grow tl" href="${href}"><div class="nm tx">${esc(x(t.title))}</div>${tag}<div class="xs mut np">${ic('camoff', 14)} ${tr('noPhotoNeeded')}</div></a>${locked ? '' : okBtn}</div>`;
  return `<div class="card task ${other ? 'oth' : ''} ${wait.length ? 'wt' : ''}"><div class="grow"><div class="nm tx">${esc(x(t.title))}</div>${tag}</div>${locked ? '' : `<a class="btn btn-p" href="${href}">${ic('cam', 18, 2)} ${tr('shoot')}</a>`}</div>`;
}
function wProject(id) {
  const p = P(id);
  if (!p) return `<div class="ws"><div class="wb"><div class="card empty"><h3>${tr('projNA')}</h3><a class="btn btn-o" href="#/">${tr('back')}</a></div></div></div>`;
  const g = prog(p), pct = g.total ? Math.round(g.done / g.total * 100) : 0, locked = p.status === 'review' || p.status === 'completed';
  const ms = mySess(p.id), noStart = !locked && !ms;
  const f = ui.filter, ord = { rejected: 0, todo: 1, pending: 2, done: 3 };
  const mineN = tasksOf(p.id).filter(isMine).length;
  const shown = tasksOf(p.id).filter(t => { const s = tStatus(t); return f === 'all' || (f === 'mine' && isMine(t)) || (f === 'todo' && (s === 'todo' || s === 'pending')) || f === s; }).sort((a, b) => ord[tStatus(a)] - ord[tStatus(b)] || a.position - b.position);
  const grouped = f === 'all' || f === 'mine' ? groupTasks(p.id, shown.slice().sort((a, b) => a.position - b.position)) : null;
  const rows = grouped && (grouped.length > 1 || (grouped[0] && grouped[0].s && secsOf(p.id).length > 1))
    ? grouped.map(({ s: sec, ts }) => `<h3 class="wsech"><span class="tx">${esc(sec ? xt(p.id, sec.name) : tr('otherTasks'))}</span><span class="xs mut">${ts.filter(t => tStatus(t) === 'done').length}/${ts.length}</span></h3>${ts.map(t => wTaskRow(p, t, locked || noStart)).join('')}`).join('')
    : shown.map(t => wTaskRow(p, t, locked || noStart)).join('');
  const chip = (k, l, c, cls = '') => `<button type="button" class="chip ${cls}" data-act="filter" data-f="${k}" aria-pressed="${f === k}">${tr(l)} ${c}</button>`;
  const missing = g.todo + g.rej;
  let foot;
  if (p.status === 'review') foot = `<div class="banner b-blue">${ic('clock')}<span>${tr('submittedAt', { t: fDT(p.submitted_at) })}</span></div>`;
  else if (p.status === 'completed') foot = `<div class="banner b-green">${ic('check', 20, 2.4)}<span>${tr('approved')}</span></div>`;
  else if (noStart) foot = `<button class="btn btn-g btn-lg btn-w" type="button" data-act="wstart" data-p="${p.id}">${ic('play', 20, 2.4)} ${tr('startWork')}</button><div class="xs mut">${tr('startNote')}</div>`;
  else if (!missing && !g.pend) foot = `<button class="btn btn-g btn-lg btn-w glow" type="button" data-act="submit" data-p="${p.id}">${ic('check', 20, 2.6)} ${tr('submitProject')}</button>`;
  else foot = `<button class="btn btn-lg btn-w" type="button" disabled>${ic('lock', 18, 2)} ${tr('submitProject')}</button><div class="xs mut">${missing ? trn('missingN', missing) : trn('pendingN', g.pend)}</div>`;
  ensureTr(p.id);
  const x = v => xt(p.id, v), det = Array.isArray(p.details) ? p.details : [], imp = det.filter(d => d.b), rest = det.filter(d => !d.b);
  const fx = [ui.trFlash === p.id ? 'txa' : '', ui.trBusy === p.id ? 'txbusy' : ''].join(' ');
  const impCard = imp.length ? `<section class="card wimp"><div class="wimph">${ic('star', 16, 2.4)}<span>${tr('important')}</span></div>${imp.map(d => `<div class="wi">${d.l ? `<div class="wil tx">${esc(x(d.l))}</div>` : ''}<div class="tx">${linkify(x(d.v))}</div></div>`).join('')}</section>` : '';
  const siteCard = (hasLoc(p) || p.address) ? `<section class="card wsite">${hasLoc(p) ? `<div class="mmap" data-map data-lat="${p.lat}" data-lng="${p.lng}"></div>` : ''}<div class="wsr"><div class="grow"><div class="b6 sm">${esc(p.address || tr('location'))}</div>${hasLoc(p) ? `<div class="xs mut">${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}</div>` : ''}</div><a class="btn btn-p" href="${esc(navUrl(p))}" target="_blank" rel="noopener">${ic('nav', 18, 2)} ${tr('navigate')}</a></div></section>` : '';
  const meta = [[tr('col_team'), esc(pmOf(p.id).length ? pmOf(p.id).map(memName).join(', ') : teamName(p.team_id))], [tr('startDate'), fDate(p.start_date)], [tr('col_due'), fDate(p.due_date)]];
  if (p.scope) meta.push([tr('workType'), `<span class="tx">${esc(x(p.scope))}</span>`]);
  const info = `<details class="card wmore" ${ui.wopen ? 'open' : ''}><summary><span class="row" style="gap:10px">${ic('info', 18)}<b>${tr('projInfo')}</b></span>${ic('down', 18, 2)}</summary><dl class="dets">${meta.map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}${rest.map(d => `<div><dt class="tx">${esc(x(d.l) || '')}</dt><dd class="tx">${linkify(x(d.v))}</dd></div>`).join('')}</dl></details>`;
  return `<div class="ws"><header class="wh"><div class="top"><a class="ibtn dk" href="#/" aria-label="${esc(tr('back'))}">${ic('back', 20, 2.2)}</a><div class="grow"><h1>${esc(p.name)}</h1>${p.address ? `<div class="ws2">${esc(p.address)}</div>` : ''}</div></div>
      <div class="trrow">${trBtn(p.id)}</div>
      ${ms && Date.now() - new Date(ms.started_at) > 12 * 36e5 ? `<div class="banner b-amber wstale">${ic('clock')}<span>${tr('staleW')}</span></div>` : ''}
      ${ms ? `<div class="wsess"><span class="ldot"></span><span class="grow">${tr('workInProgress')}</span><button type="button" class="wstop" data-act="wstop" data-p="${p.id}">${ic('stop', 15, 2.2)} ${tr('stopWork')}</button></div>` : ''}
      <div><div class="sb sm"><span>${tr('withPhoto', { d: g.done, t: g.total })}</span><span class="pct">${pct}%</span></div><div style="display:flex;margin-top:8px">${segs(p)}</div></div></header>
    <div class="wb ${fx}">${offBanner()}${impCard}${siteCard}${info}
      <h2 class="wsec">${tr('tasks')}</h2>
      ${crewBoard(p, false)}
      <div class="chips wch">${chip('all', 'f_all', g.total)}${mineN ? chip('mine', 'f_mine', mineN) : ''}${chip('todo', 'f_todo', g.todo + g.pend)}${g.rej ? chip('rejected', 'tl_rework', g.rej, 'cr') : ''}${chip('done', 'f_done', g.done)}</div>
      ${rows || `<p class="mut sm" style="text-align:center;padding:20px">${tr('nothingHere')}</p>`}</div>
    <footer class="wf">${foot}</footer></div>`;
}
function wTask(pid, tid) {
  const p = P(pid), t = tasksOf(pid).find(x => x.id === tid);
  if (!p || !t) return `<div class="ws"><div class="wb"><div class="card empty"><h3>${tr('taskNA')}</h3><a class="btn btn-o" href="#/">${tr('back')}</a></div></div></div>`;
  const i = tasksOf(pid).indexOf(t) + 1, n = tasksOf(pid).length, d = ui.draft && ui.draft.tid === tid ? ui.draft : null;
  const other = isOthers(t), wait = t.status !== 'done' && tStatus(t) !== 'pending' ? waitingFor(t) : [];
  const locked = p.status === 'review' || p.status === 'completed' || other || wait.length > 0, s = tStatus(t), noStart = !locked && !mySess(pid);
  ensureTr(pid);
  const x = v => xt(pid, v), fx = [ui.trFlash === pid ? 'txa' : '', ui.trBusy === pid ? 'txbusy' : ''].join(' ');
  const opt = t.photo_required === false;
  const cl = (t.checklist && t.checklist.length ? t.checklist.map(x) : opt ? [] : dict('defaultCl')).map(c => `<li>${ic('check', 14, 3)}<span class="tx">${esc(c)}</span></li>`).join('');
  const curPath = s === 'pending' ? qItem(t.id).path : t.photo_path;
  let shot;
  if (d) {
    const gq = geoFresh();
    const gp = gq ? `<span class="gps g-ok">${ic('pin', 14, 2)}<span>${tr('gpsAcc', { m: gq.acc })}</span></span>` : ui.geoBusy ? `<span class="gps g-wait">${ic('pin', 14, 2)}<span>${tr('gpsWait')}</span></span>` : `<span class="gps g-none">${ic('pin', 14, 2)}<span>${tr('noGps')}</span></span>`;
    const q = d.issues.length ? `<div class="banner b-amber intelq">${INTEL(22)}<span><b>Proov Intelligence</b>${esc(d.issues.map(k => tr(k)).join('. '))}. ${tr('checkOrRetake')}</span></div>` : `<div class="banner b-intel intelq">${INTEL(22)}<span><b>Proov Intelligence</b>${tr('intelQOk')}</span></div>`;
    shot = `<div class="shot has fresh"><img src="${d.src}" alt="${esc(tr('newPhoto'))}"><span class="flash"></span><span class="shotgps">${gp}</span></div>${q}`;
  }
  else if (curPath) shot = `<div class="shot has ${s === 'rejected' ? 'old' : ''}">${img(curPath)}</div>`;
  else if (opt) shot = (s === 'done' || s === 'pending') ? `<div class="nps yes">${ic('check', 34, 2.6)}<b>${tr('confirmed')}</b><span>${s === 'pending' ? (isFailed(qItem(t.id)) ? tr('notSentShort') : tr('waitSignal')) : fDT(t.done_at)}</span></div>` : `<div class="nps">${ic('camoff', 30, 1.8)}<b>${tr('noPhotoNeeded')}</b><span>${tr('photoReqOff')}</span></div>`;
  else shot = `<label class="shot" for="cam"><svg class="vf" viewBox="0 0 100 100" aria-hidden="true"><path d="M12 28V12h16M72 12h16v16M88 72v16H72M28 88H12V72" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>${ic('cam', 40, 1.6)}<span>${tr('tapToShoot')}</span></label>`;
  let foot;
  if (other) foot = `<div class="banner b-blue">${ic('user', 18, 2)}<span>${esc(tr('assignedTo', { n: namesOf(peopleOf(t)) }))}. ${esc(dict('err').not_yours)}</span></div>`;
  else if (wait.length) foot = `<div class="banner b-amber">${ic('lock', 18, 2)}<span><b>${esc(tr('firstDo', { n: taskNames(pid, wait) }))}</b> ${tr('orderWhy')}</span></div>`;
  else if (locked) foot = `<div class="banner b-blue">${ic('lock', 18, 2)}<span>${tr('lockedNote')}</span></div>`;
  else if (noStart) foot = `<button class="btn btn-g btn-lg btn-w" type="button" data-act="wstart" data-p="${pid}">${ic('play', 20, 2.4)} ${tr('startWork')}</button><div class="xs mut">${tr('needStart')}</div>`;
  else if (d) foot = `<div class="frow"><label class="btn btn-o btn-lg" for="cam">${ic('cam', 18, 2)} ${tr('again')}</label><button class="btn btn-g btn-lg grow" type="button" data-act="confirm" data-p="${pid}" data-t="${tid}">${ic('check', 20, 2.6)} ${tr('confirm')}</button></div>`;
  else if (curPath && s !== 'rejected') foot = `<label class="btn btn-o btn-lg btn-w" for="cam">${ic('cam', 18, 2)} ${tr('replacePhoto')}</label>`;
  else if (opt && (s === 'done' || s === 'pending')) foot = `<label class="btn btn-o btn-lg btn-w" for="cam">${ic('cam', 18, 2)} ${tr('addPhotoOpt')}</label>`;
  else if (opt) foot = `<div class="frow"><label class="btn btn-o btn-lg" for="cam" aria-label="${esc(tr('addPhotoOpt'))}">${ic('cam', 20, 2)}</label><button class="btn btn-g btn-lg grow" type="button" data-act="wconfirm" data-p="${pid}" data-t="${tid}">${ic('check', 20, 2.6)} ${tr('markDone')}</button></div>`;
  else foot = `<label class="btn btn-p btn-lg btn-w" for="cam">${ic('cam', 20, 2)} ${s === 'rejected' ? tr('reshoot') : tr('shoot')}</label>`;
  return `<div class="ws"><header class="wh lt"><div class="top"><a class="ibtn" href="#/p/${pid}" aria-label="${esc(tr('back'))}">${ic('back', 20, 2.2)}</a><div class="grow"><div class="ws2">${tr('xOfY', { i, n })}, ${esc(p.name)}</div><h1 class="tx">${esc(x(t.title))}</h1></div></div><div class="trrow">${trBtn(pid, 'lt')}</div></header>
    <div class="wb ${fx}" style="gap:14px">${offBanner()}
      ${s === 'rejected' && !d && t.reject_reason ? `<div class="banner b-red"><span class="tx">${esc(x(t.reject_reason))}</span></div>` : ''}
      ${s === 'done' && !d && apvOf(t) ? apvLine(t, 'banner b-green') : ''}
      ${cl ? `<div class="card cl"><div class="sm b6 mut">${opt ? tr('checkWhat') : tr('mustShowW')}</div><ul>${cl}</ul></div>` : ''}
      ${shot}
      ${locked || noStart ? '' : `<input id="cam" class="vh" type="file" accept="image/*" capture="environment" data-act="file" data-t="${tid}">`}
    </div><footer class="wf">${foot}</footer></div>`;
}

/* ================= platform admin (#/admin): every company, user, project and event on Proov ================= */
const ADM_T = {
  bs: { title: 'Admin', back: 'Nazad u aplikaciju', upd: 'Ažurirano {t}', reload: 'Osvježi', loading: 'Učitavam podatke…', noAccess: 'Nemaš pristup admin pregledu.', noAccessP: 'Prijavi se nalogom koji ima admin pravo.', err: 'Podaci se nisu učitali.', retry: 'Pokušaj ponovo',
    kOrgs: 'Kompanije', kUsers: 'Korisnici', kActive: 'Aktivne (7 dana)', kProj: 'Projekti', kNewW: '+{n} ove sedmice', kLogin: '{n} sa prijavom', kOf: 'od {n}', kPhotos: '{n} slika',
    chart: 'Nove kompanije, zadnjih 30 dana', tOrgs: 'Kompanije', tUsers: 'Korisnici', tProj: 'Projekti', tAct: 'Aktivnost',
    search: 'Traži ime, mail, grad…', sNew: 'Najnovije', sAct: 'Zadnja aktivnost', sProj: 'Najviše projekata', sName: 'Ime A–Ž', showTest: 'Prikaži testne', csv: 'CSV',
    reg: 'Registrovano {d}', last: 'Zadnja aktivnost', never: 'nikad', owner: 'Vlasnik', members: 'Članovi', workers: 'Radnici', projects: 'Projekti', photos: 'Slike', ev7: 'Događaji 7d',
    test: 'test', verified: 'potvrđen mail', unverified: 'mail nije potvrđen', people: 'Ljudi', projList: 'Projekti', none: 'Ništa.', noRes: 'Nema rezultata za „{q}“.',
    lastIn: 'Zadnja prijava', created: 'Dodan', noLogin: 'nije se prijavio', erased: 'obrisan', inactive: 'deaktiviran', map: 'Lokacije projekata', noMap: 'Nijedan projekat nema lokaciju.', tasks: '{d}/{n} zadataka', total: 'ukupno {n}',
    team: 'Ekipa', managers: 'Menadžeri', ownersN: 'Vlasnik', manage: 'Upravljanje', edit: 'Uredi podatke', suspend: 'Suspenduj', unsuspend: 'Ponovo aktiviraj', del: 'Obriši kompaniju', suspended: 'Suspendovano',
    suspendedSince: 'Suspendovano {d}. Niko iz ove firme ne može koristiti Proov dok je ne aktiviraš.', reason: 'Razlog', reasonPh: 'Npr. neplaćena pretplata (vide ga korisnici firme)', suspendGo: 'Suspenduj firmu', suspendP: 'Svi članovi firme će vidjeti ekran da je pristup zaustavljen. Podaci ostaju, otvoreno vrijeme rada se zatvara.',
    cancel: 'Odustani', save: 'Sačuvaj', name: 'Naziv', city: 'Grad', industry: 'Djelatnost', delP: 'Ovo trajno briše firmu {org}: sve projekte, fotografije, ljude i njihove naloge koji nisu u drugoj firmi. Ne može se vratiti.', delType: 'Upiši naziv firme za potvrdu', delGo: 'Trajno obriši',
    deact: 'Deaktiviraj', act: 'Aktiviraj', okSusp: 'Firma je suspendovana.', okUnsusp: 'Firma je ponovo aktivna.', okSave: 'Podaci firme su sačuvani.', okDel: 'Firma {org} je obrisana.', okMemOff: '{n} je deaktiviran.', okMemOn: '{n} je ponovo aktivan.', failed: 'Nije uspjelo: {e}',
    onMap: 'Na mapi', due: 'Rok', start: 'Početak', started: 'Rad počeo', submitted: 'Predano', approved: 'Odobreno', lastAct: 'Zadnja aktivnost', nav: 'Navigacija', inProj: 'Na projektu', allSt: 'Svi', you: 'ti' },
  en: { title: 'Admin', back: 'Back to app', upd: 'Updated {t}', reload: 'Refresh', loading: 'Loading data…', noAccess: 'You don’t have access to the admin view.', noAccessP: 'Sign in with an account that has admin rights.', err: 'Data didn’t load.', retry: 'Try again',
    kOrgs: 'Companies', kUsers: 'Users', kActive: 'Active (7 days)', kProj: 'Projects', kNewW: '+{n} this week', kLogin: '{n} signed in', kOf: 'of {n}', kPhotos: '{n} photos',
    chart: 'New companies, last 30 days', tOrgs: 'Companies', tUsers: 'Users', tProj: 'Projects', tAct: 'Activity',
    search: 'Search name, email, city…', sNew: 'Newest', sAct: 'Last active', sProj: 'Most projects', sName: 'Name A–Z', showTest: 'Show test', csv: 'CSV',
    reg: 'Registered {d}', last: 'Last active', never: 'never', owner: 'Owner', members: 'Members', workers: 'Workers', projects: 'Projects', photos: 'Photos', ev7: 'Events 7d',
    test: 'test', verified: 'email confirmed', unverified: 'email not confirmed', people: 'People', projList: 'Projects', none: 'Nothing.', noRes: 'No results for “{q}”.',
    lastIn: 'Last sign-in', created: 'Added', noLogin: 'never signed in', erased: 'erased', inactive: 'deactivated', map: 'Project locations', noMap: 'No project has a location.', tasks: '{d}/{n} tasks', total: '{n} total',
    team: 'Team', managers: 'Managers', ownersN: 'Owner', manage: 'Manage', edit: 'Edit details', suspend: 'Suspend', unsuspend: 'Reactivate', del: 'Delete company', suspended: 'Suspended',
    suspendedSince: 'Suspended {d}. Nobody from this company can use Proov until you reactivate it.', reason: 'Reason', reasonPh: 'E.g. unpaid subscription (shown to the company’s users)', suspendGo: 'Suspend company', suspendP: 'Everyone in the company will see a screen saying access is paused. Data is kept and open work time is closed.',
    cancel: 'Cancel', save: 'Save', name: 'Name', city: 'City', industry: 'Industry', delP: 'This permanently deletes {org}: all projects, photos, people and their accounts that aren’t in another company. It can’t be undone.', delType: 'Type the company name to confirm', delGo: 'Delete permanently',
    deact: 'Deactivate', act: 'Activate', okSusp: 'Company suspended.', okUnsusp: 'Company reactivated.', okSave: 'Company details saved.', okDel: '{org} was deleted.', okMemOff: '{n} deactivated.', okMemOn: '{n} is active again.', failed: 'Didn’t work: {e}',
    onMap: 'On map', due: 'Due', start: 'Start', started: 'Work started', submitted: 'Submitted', approved: 'Approved', lastAct: 'Last activity', nav: 'Directions', inProj: 'On project', allSt: 'All', you: 'you' }
};
const at = (k, v) => fill((ADM_T[LANG] || ADM_T.en)[k] != null ? (ADM_T[LANG] || ADM_T.en)[k] : ADM_T.en[k], v);
const A = () => ui.adm || (ui.adm = { d: null, at: 0, loading: false, err: null, tab: 'orgs', q: '', sort: 'new', test: false, open: {}, mode: {}, busy: false, ms: '' });
async function admLoad() {
  const s = A(); if (s.loading) return;
  s.loading = true; s.err = null; if (!s.d) softRender();
  try { s.d = await rpc('admin_overview'); s.at = Date.now(); }
  catch (e) { s.err = /forbidden/i.test((e && e.message) || '') ? 'forbidden' : 'err'; }
  s.loading = false; if (parts()[0] === 'admin') softRender();
}
const ROLE_ORD = { owner: 0, manager: 1, worker: 2 };
const admRole = r => roleName({ role: r });
const admAgo = ts => ts ? fDT(ts) : at('never');
const admFold = (...xs) => fold(xs.filter(Boolean).join(' '));
const admOrg = id => A().d.orgs.find(o => o.id === id);
const byRole = (a, b) => (ROLE_ORD[a.role] ?? 3) - (ROLE_ORD[b.role] ?? 3) || (a.erased - b.erased) || String(a.name).localeCompare(String(b.name));
function admOrgs() {
  const s = A(), q = fold(s.q.trim());
  let list = s.d.orgs.filter(o => s.test || !o.test);
  if (q) list = list.filter(o => admFold(o.name, o.city, indName(o.industry), o.owner && o.owner.name, o.owner && o.owner.email, o.owner && o.owner.phone).includes(q)
    || s.d.users.some(u => u.org_id === o.id && admFold(u.name, u.email).includes(q)));
  const t = x => x ? Date.parse(x) : 0;
  const by = { new: (a, b) => t(b.created_at) - t(a.created_at), act: (a, b) => t(b.last_activity) - t(a.last_activity), proj: (a, b) => b.projects - a.projects || t(b.last_activity) - t(a.last_activity), name: (a, b) => a.name.localeCompare(b.name) }[s.sort];
  return list.sort(by);
}
const admTestIds = () => new Set(A().d.orgs.filter(o => o.test).map(o => o.id));
function admUsers() {
  const s = A(), q = fold(s.q.trim()), tst = admTestIds();
  return s.d.users.filter(u => (s.test || !tst.has(u.org_id)) && (!q || admFold(u.name, u.email, u.phone, u.org, u.team, admRole(u.role)).includes(q)));
}
function admProjects() {
  const s = A(), q = fold(s.q.trim()), tst = admTestIds();
  return s.d.projects.filter(p => (s.test || !tst.has(p.org_id)) && (!s.ms || p.status === s.ms) && (!q || admFold(p.name, p.org, p.address, p.team, ...(p.people || [])).includes(q)));
}
function admEvents() {
  const s = A(), q = fold(s.q.trim()), tst = admTestIds();
  return s.d.events.filter(e => (s.test || !tst.has(e.org_id)) && (!q || admFold(e.org, e.who, e.project, e.kind).includes(q)));
}
const mailA = e => e ? `<a href="mailto:${esc(e)}">${esc(e)}</a>` : '<span class="mut">—</span>';
const telA = p => p ? `<a href="tel:${esc(p.replace(/[^\d+]/g, ''))}">${esc(p)}</a>` : '';
const isMe = u => S.session && u.email && u.email === S.session.user.email;
function admMemberLi(u) {
  const can = !u.erased && !isMe(u), busy = A().busy;
  return `<li class="${u.active && !u.erased ? '' : 'adm-off'}"><span class="grow"><span class="b6">${esc(u.name)}</span> <span class="xs mut adm-um">${esc(admRole(u.role))}${u.position ? ', ' + esc(u.position) : ''}${u.team ? ', ' + esc(at('team')) + ' ' + esc(u.team) : ''}</span>${u.erased ? ` <span class="pill p-plan">${at('erased')}</span>` : !u.active ? ` <span class="pill p-rew">${at('inactive')}</span>` : ''}
    <br><span class="xs">${u.email ? mailA(u.email) : `<span class="mut">${at('noLogin')}</span>`}${u.phone ? ' ' + telA(u.phone) : ''}</span>
    ${u.last_sign_in ? `<br><span class="xs mut">${at('lastIn')}: ${esc(admAgo(u.last_sign_in))}</span>` : ''}</span>
    ${can ? `<button class="btn btn-o btn-s adm-mb ${u.active ? '' : 'on'}" type="button" data-adm="mem" data-v="${u.id}" data-on="${u.active ? 0 : 1}" ${busy ? 'disabled' : ''}>${at(u.active ? 'deact' : 'act')}</button>` : ''}</li>`;
}
function admManage(o) {
  const s = A(), m = s.mode[o.id], busy = s.busy ? 'disabled' : '';
  const btns = `<div class="acts adm-acts">
    <button class="btn btn-o btn-s" type="button" data-adm="mode" data-v="${o.id}" data-m="edit" aria-pressed="${m === 'edit'}">${ic('edit', 16, 2)} ${at('edit')}</button>
    ${o.suspended_at ? `<button class="btn btn-p btn-s" type="button" data-adm="unsusp" data-v="${o.id}" ${busy}>${ic('check', 16, 2)} ${at('unsuspend')}</button>`
      : `<button class="btn btn-o btn-s adm-warn" type="button" data-adm="mode" data-v="${o.id}" data-m="susp" aria-pressed="${m === 'susp'}">${ic('lock', 16, 2)} ${at('suspend')}</button>`}
    <button class="btn btn-o btn-s adm-dang" type="button" data-adm="mode" data-v="${o.id}" data-m="del" aria-pressed="${m === 'del'}">${ic('trash', 16, 2)} ${at('del')}</button></div>`;
  let form = '';
  if (m === 'edit') form = `<form class="adm-form" data-admf="edit" data-v="${o.id}"><div class="f2">
      <div class="fld"><label for="ae-n-${o.id}">${at('name')}</label><input id="ae-n-${o.id}" name="name" value="${esc(o.name)}" required minlength="2" maxlength="120"></div>
      <div class="fld"><label for="ae-c-${o.id}">${at('city')}</label><input id="ae-c-${o.id}" name="city" value="${esc(o.city || '')}" maxlength="120"></div></div>
      <div class="fld"><label for="ae-i-${o.id}">${at('industry')}</label><select id="ae-i-${o.id}" name="industry">${IND_KEYS.map(k => `<option value="${k}" ${o.industry === k ? 'selected' : ''}>${esc(indName(k))}</option>`).join('')}${IND_KEYS.includes(o.industry) ? '' : `<option value="${esc(o.industry || '')}" selected>${esc(o.industry || '—')}</option>`}</select></div>
      <div class="acts"><button class="btn btn-p btn-s" ${busy}>${at('save')}</button><button class="btn btn-o btn-s" type="button" data-adm="mode" data-v="${o.id}" data-m="">${at('cancel')}</button></div></form>`;
  else if (m === 'susp') form = `<form class="adm-form adm-fw" data-admf="susp" data-v="${o.id}"><p class="sm">${at('suspendP')}</p>
      <div class="fld"><label for="as-r-${o.id}">${at('reason')}</label><input id="as-r-${o.id}" name="reason" maxlength="500" placeholder="${esc(at('reasonPh'))}"></div>
      <div class="acts"><button class="btn btn-s adm-bw" ${busy}>${ic('lock', 16, 2)} ${at('suspendGo')}</button><button class="btn btn-o btn-s" type="button" data-adm="mode" data-v="${o.id}" data-m="">${at('cancel')}</button></div></form>`;
  else if (m === 'del') form = `<form class="adm-form adm-fd" data-admf="del" data-v="${o.id}"><p class="sm">${esc(at('delP', { org: o.name }))}</p>
      <div class="fld"><label for="ad-n-${o.id}">${at('delType')}: <b>${esc(o.name)}</b></label><input id="ad-n-${o.id}" name="confirm" autocomplete="off" data-admdel="${esc(o.name)}"></div>
      <div class="acts"><button class="btn btn-d btn-s" disabled>${ic('trash', 16, 2)} ${at('delGo')}</button><button class="btn btn-o btn-s" type="button" data-adm="mode" data-v="${o.id}" data-m="">${at('cancel')}</button></div></form>`;
  return `<section class="adm-mg"><h3>${at('manage')}</h3>
    ${o.suspended_at ? `<div class="banner b-red adm-sban">${ic('lock', 18, 2)}<span>${esc(at('suspendedSince', { d: fFull(o.suspended_at) }))}${o.suspended_reason ? `<br><b>${at('reason')}:</b> ${esc(o.suspended_reason)}` : ''}</span></div>` : ''}
    ${btns}${form}</section>`;
}
function admOrgCard(o) {
  const s = A(), open = !!s.open[o.id], ow = o.owner || {};
  const people = s.d.users.filter(u => u.org_id === o.id).sort(byRole), projs = s.d.projects.filter(p => p.org_id === o.id);
  const stat = (i, lab, n) => `<span class="adm-st">${ic(i, 15, 2)}${esc(lab)} <b class="tn">${n}</b></span>`;
  return `<article class="card adm-org ${open ? 'open' : ''} ${o.suspended_at ? 'susp' : ''}" id="ao-${o.id}">
    <button class="adm-oh" type="button" data-adm="open" data-v="${o.id}" aria-expanded="${open}">
      <span class="adm-av" aria-hidden="true">${esc(initials(o.name))}</span>
      <span class="grow"><span class="adm-on">${esc(o.name)}${o.test ? ` <span class="pill p-plan">${at('test')}</span>` : ''}${o.suspended_at ? ` <span class="pill p-rew">${at('suspended')}</span>` : ''}</span>
        <span class="xs mut adm-meta">${[indName(o.industry), o.city].filter(Boolean).map(esc).join(', ')}${o.city || o.industry ? '<br>' : ''}${at('reg', { d: fFull(o.created_at) })}</span></span>
      <span class="adm-last xs"><span class="mut">${at('last')}</span><b>${esc(admAgo(o.last_activity))}</b></span>
      <span class="adm-chev" aria-hidden="true">${ic('next', 18, 2)}</span>
    </button>
    <div class="adm-ob">
      <div class="adm-owner"><span class="xs mut">${at('owner')}</span><span class="b6">${esc(ow.name || '—')}</span>${mailA(ow.email)}${telA(ow.phone)}<span class="pill ${ow.verified ? 'p-done' : 'p-rev'}">${at(ow.verified ? 'verified' : 'unverified')}</span></div>
      <div class="adm-sts">${stat('team', at('members'), o.members)}${stat('user', at('workers'), o.workers)}${stat('folder', at('projects'), o.projects)}${stat('cam', at('photos'), o.photos)}${stat('hist', at('ev7'), o.events_7d)}</div>
    </div>
    ${open ? `<div class="adm-x">
      ${admManage(o)}
      <h3>${at('people')} <span class="mut">${people.length}</span></h3>
      <ul class="adm-mini">${people.map(admMemberLi).join('') || `<li class="mut">${at('none')}</li>`}</ul>
      <h3>${at('projList')} <span class="mut">${projs.length}</span></h3>
      <ul class="adm-mini">${projs.map(p => admProjLi(p, false)).join('') || `<li class="mut">${at('none')}</li>`}</ul>
    </div>` : ''}
  </article>`;
}
function admProjLi(p, withOrg) {
  const st = ST[p.status] || ['', 'plan'], pct = p.tasks ? Math.round(p.done / p.tasks * 100) : 0, has = p.lat != null && p.lng != null;
  return `<li><span class="grow"><span class="b6">${esc(p.name)}</span>${withOrg ? ` <span class="xs mut">${esc(p.org)}</span>` : ''}<br><span class="xs mut">${p.address ? esc(p.address) : '—'}</span></span>
    <span class="adm-r"><span class="pill p-${st[1]}">${esc(st[0] ? tr(st[0]) : p.status)}</span><span class="xs mut tn">${at('tasks', { d: p.done, n: p.tasks })}</span><span class="adm-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>
    ${withOrg && has ? `<button class="btn btn-o btn-s adm-fly" type="button" data-adm="fly" data-v="${p.id}">${ic('pin', 15, 2)} ${at('onMap')}</button>` : ''}</span></li>`;
}
function admUsersView(l) {
  const groups = new Map();
  l.forEach(u => { if (!groups.has(u.org_id)) groups.set(u.org_id, []); groups.get(u.org_id).push(u); });
  const orgs = A().d.orgs, ord = [...groups.keys()].sort((a, b) => { const x = orgs.find(o => o.id === a), y = orgs.find(o => o.id === b); return Date.parse((y || {}).created_at || 0) - Date.parse((x || {}).created_at || 0); });
  return ord.map(id => {
    const us = groups.get(id).sort(byRole), o = orgs.find(x => x.id === id) || { name: us[0].org };
    const cnt = r => us.filter(u => u.role === r).length;
    const sub = [[cnt('owner'), 'ownersN'], [cnt('manager'), 'managers'], [cnt('worker'), 'workers']].filter(x => x[0]).map(([n, k]) => `${at(k)} ${n}`).join(', ');
    return `<section class="card adm-grp"><button class="adm-gh" type="button" data-adm="goorg" data-v="${id}"><span class="adm-av sm" aria-hidden="true">${esc(initials(o.name))}</span><span class="grow"><span class="b6">${esc(o.name)}</span>${o.suspended_at ? ` <span class="pill p-rew">${at('suspended')}</span>` : ''}<br><span class="xs mut">${esc(sub)}${o.city ? ', ' + esc(o.city) : ''}</span></span>${ic('next', 16, 2)}</button>
      <ul class="adm-mini adm-gl">${us.map(admMemberLi).join('')}</ul></section>`;
  }).join('');
}
function admList() {
  const s = A(), q = s.q.trim();
  const empty = `<div class="card adm-empty mut">${q ? esc(at('noRes', { q })) : at('none')}</div>`;
  if (s.tab === 'orgs') { const l = admOrgs(); return l.length ? l.map(admOrgCard).join('') : empty; }
  if (s.tab === 'users') { const l = admUsers(); return l.length ? admUsersView(l) : empty; }
  if (s.tab === 'proj') {
    const l = admProjects(), pins = l.filter(p => p.lat != null && p.lng != null).map(p => p.id);
    const sts = ['in_progress', 'review', 'rework', 'planned', 'completed'].filter(k => s.d.projects.some(p => p.status === k));
    return `<section class="card adm-mapc"><div class="sb"><h3>${at('map')}</h3><span class="xs mut">${pins.length}/${l.length}</span></div>
      <div class="adm-msf">${[['', at('allSt')], ...sts.map(k => [k, tr(ST[k][0])])].map(([k, lab]) => `<button class="chip adm-sc ${k ? 'p-' + ST[k][1] : ''}" type="button" data-adm="ms" data-v="${k}" aria-pressed="${s.ms === k}">${esc(lab)}</button>`).join('')}</div>
      ${pins.length ? `<div class="adm-map" data-admmap="${esc(JSON.stringify(pins))}"></div>` : `<p class="mut sm">${at('noMap')}</p>`}</section>
      ${l.length ? `<ul class="card adm-mini adm-pl">${l.map(p => admProjLi(p, true)).join('')}</ul>` : empty}`;
  }
  const l = admEvents(); if (!l.length) return empty;
  return `<ul class="card adm-mini adm-ev">${l.map(e => `<li><span class="adm-evt xs mut tn">${esc(fDT(e.at))}</span><span class="grow sm">${esc(evText({ kind: e.kind, meta: e.meta, text: e.text, project_id: e.project ? 1 : null, _who: e.who || '' }) || e.kind)}<br><span class="xs mut">${esc(e.org)}${e.project ? ' / ' + esc(e.project) : ''}</span></span></li>`).join('')}</ul>`;
}
function admChart(d) {
  const days = [], t = today0(), m = Object.fromEntries((d.signups || []).map(x => [x.d, x.n]));
  for (let i = 29; i >= 0; i--) { const x = addD(t, -i); days.push([x, m[isoD(x)] || 0]); }
  const max = Math.max(1, ...days.map(x => x[1])), tot = days.reduce((a, x) => a + x[1], 0);
  const bars = days.map(([x, n]) => `<span class="adm-col ${n ? 'on' : ''}" title="${esc(fDate(isoD(x)))}: ${n}">${n ? `<em class="tn">${n}</em>` : ''}<i style="height:${n ? Math.max(8, n / max * 100) : 3}%"></i></span>`).join('');
  return `<section class="card adm-chart"><div class="adm-ch"><h3>${at('chart')}</h3><span class="xs mut tn">${esc(fDay(isoD(days[0][0])))} – ${esc(fDay(isoD(t)))} <b class="adm-tot">${at('total', { n: tot })}</b></span></div><div class="adm-cols" role="img" aria-label="${esc(at('chart'))}: ${tot}">${bars}</div></section>`;
}
function adminPage() {
  const s = A();
  if (!s.d && !s.err && !s.loading) admLoad();
  else if (s.d && !s.loading && !s.busy && Date.now() - s.at > 60e3) admLoad();
  const top = `<header class="adm-top"><a class="logo adm-logo" href="#/" aria-label="Proov">${LOGO(20, true)}</a><span class="adm-tag">${at('title')}</span><span class="grow"></span>
    ${s.d ? `<span class="xs adm-upd">${at('upd', { t: fT(s.at) })}</span><button class="ibtn adm-ib" type="button" data-adm="reload" aria-label="${esc(at('reload'))}" title="${esc(at('reload'))}">${ic('refresh', 19, 2)}</button>` : ''}
    <a class="btn btn-s adm-back" href="#/">${ic('back', 16, 2)}<span>${at('back')}</span></a></header>`;
  let body;
  if (s.err === 'forbidden') body = `<div class="card adm-empty"><h2>${at('noAccess')}</h2><p class="mut">${at('noAccessP')}</p></div>`;
  else if (s.err && !s.d) body = `<div class="card adm-empty"><h2>${at('err')}</h2><button class="btn btn-p" type="button" data-adm="reload">${at('retry')}</button></div>`;
  else if (!s.d) body = `<div class="adm-empty mut" role="status">${at('loading')}</div>`;
  else {
    const d = s.d, tst = admTestIds(), orgs = d.orgs.filter(o => s.test || !o.test), users = d.users.filter(u => s.test || !tst.has(u.org_id));
    const wk = Date.now() - 7 * DAY, newW = orgs.filter(o => Date.parse(o.created_at) > wk).length;
    const logins = users.filter(u => u.email).length, active = orgs.filter(o => o.events_7d > 0 || (o.last_activity && Date.parse(o.last_activity) > wk)).length;
    const projs = d.projects.filter(p => s.test || !tst.has(p.org_id)), photos = orgs.reduce((n, o) => n + o.photos, 0);
    const kpi = (lab, n, sub) => `<div class="card adm-k"><span class="xs mut">${lab}</span><b class="tn">${n}</b><span class="xs">${sub}</span></div>`;
    const tabs = [['orgs', at('tOrgs'), orgs.length], ['users', at('tUsers'), users.length], ['proj', at('tProj'), projs.length], ['act', at('tAct'), null]];
    const hid = d.orgs.length - orgs.length;
    body = `<div class="adm-ks">${kpi(at('kOrgs'), orgs.length, at('kNewW', { n: newW }))}${kpi(at('kUsers'), users.length, at('kLogin', { n: logins }))}${kpi(at('kActive'), active, at('kOf', { n: orgs.length }))}${kpi(at('kProj'), projs.length, at('kPhotos', { n: photos }))}</div>
      ${admChart(d)}
      <div class="adm-tabs" role="tablist">${tabs.map(([k, l, n]) => `<button class="chip" type="button" role="tab" data-adm="tab" data-v="${k}" aria-pressed="${s.tab === k}" aria-selected="${s.tab === k}">${l}${n != null ? ` <span class="adm-n">${n}</span>` : ''}</button>`).join('')}</div>
      <div class="adm-bar2">
        <label class="adm-q">${ic('search', 18, 2)}<input id="admq" type="search" value="${esc(s.q)}" placeholder="${esc(at('search'))}" aria-label="${esc(at('search'))}" autocomplete="off"></label>
        ${s.tab === 'orgs' ? `<select id="adms" aria-label="${esc(at('sNew'))}">${[['new', 'sNew'], ['act', 'sAct'], ['proj', 'sProj'], ['name', 'sName']].map(([k, l]) => `<option value="${k}" ${s.sort === k ? 'selected' : ''}>${at(l)}</option>`).join('')}</select>` : ''}
        <label class="adm-ck"><input id="admt" type="checkbox" ${s.test ? 'checked' : ''}><span>${at('showTest')}${!s.test && hid ? ` <span class="mut">(${hid})</span>` : ''}</span></label>
        ${s.tab === 'orgs' || s.tab === 'users' ? `<button class="btn btn-o btn-s" type="button" data-adm="csv">${ic('download', 16, 2)} ${at('csv')}</button>` : ''}
      </div>
      <div id="admlist" class="adm-list">${admList()}</div>`;
  }
  return `<div class="adm">${top}<main class="adm-main"><h1 class="vh">Proov ${at('title')}</h1>${body}</main></div>`;
}
function admCsv() {
  const s = A(), q = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  let rows, name;
  if (s.tab === 'users') { name = 'korisnici'; rows = [['company', 'role', 'name', 'email', 'phone', 'team', 'active', 'added', 'last_sign_in'], ...admUsers().sort((a, b) => String(a.org).localeCompare(String(b.org)) || byRole(a, b)).map(u => [u.org, u.role, u.name, u.email, u.phone, u.team, u.active && !u.erased ? 'yes' : 'no', u.created_at, u.last_sign_in])]; }
  else { name = 'kompanije'; rows = [['company', 'industry', 'city', 'registered', 'suspended', 'owner', 'email', 'phone', 'members', 'workers', 'projects', 'photos', 'last_activity'], ...admOrgs().map(o => [o.name, indName(o.industry), o.city, o.created_at, o.suspended_at || '', o.owner && o.owner.name, o.owner && o.owner.email, o.owner && o.owner.phone, o.members, o.workers, o.projects, o.photos, o.last_activity])]; }
  const blob = new Blob(['﻿' + rows.map(r => r.map(q).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `proov-${name}-${isoD(new Date())}.csv`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function admRelist() { const el = document.getElementById('admlist'); if (el) { el.innerHTML = admList(); mountAdmMap(); } }
/* map: coloured pin per status, popup with the project's key facts, list buttons fly to a pin */
const ADM_PIN = { planned: '#64685F', in_progress: '#2F5FC4', review: '#E7A93B', rework: '#B3261E', completed: '#2F7A18' };
let ADM_MAP = null;
function admPopup(p) {
  const st = ST[p.status] || ['', 'plan'], pct = p.tasks ? Math.round(p.done / p.tasks * 100) : 0, o = admOrg(p.org_id) || {}, ow = o.owner || {};
  const row = (k, v) => v ? `<div class="adm-pr"><span>${esc(k)}</span><b>${v}</b></div>` : '';
  const day = x => x ? esc(fDate(x)) : '', dt = x => x ? esc(fDT(x)) : '';
  return `<div class="adm-pop"><div class="adm-pt">${esc(p.name)}</div><div class="adm-po">${esc(p.org)}</div>
    <div class="adm-pp"><span class="pill p-${st[1]}">${esc(st[0] ? tr(st[0]) : p.status)}</span><span class="tn">${esc(at('tasks', { d: p.done, n: p.tasks }))}</span></div>
    <span class="adm-bar wide" aria-hidden="true"><i style="width:${pct}%"></i></span>
    ${p.address ? `<div class="adm-pa">${ic('pin', 14, 2)} ${esc(p.address)}</div>` : ''}
    ${row(at('photos'), String(p.photos))}${row(at('start'), day(p.start_date))}${row(at('due'), day(p.due_date))}${row(at('started'), dt(p.started_at))}${row(at('submitted'), dt(p.submitted_at))}${row(at('approved'), dt(p.approved_at))}${row(at('lastAct'), dt(p.last_activity))}
    ${row(at('team'), p.team ? esc(p.team) : '')}${row(at('inProj'), (p.people || []).length ? esc(p.people.join(', ')) : '')}
    ${row(at('owner'), ow.name ? `${esc(ow.name)}${ow.email ? `<br><a href="mailto:${esc(ow.email)}">${esc(ow.email)}</a>` : ''}` : '')}
    <div class="adm-pb"><a class="btn btn-o btn-s" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}" target="_blank" rel="noopener">${ic('pin', 14, 2)} ${at('nav')}</a><button class="btn btn-o btn-s" type="button" data-adm="goorg" data-v="${p.org_id}">${esc(at('tOrgs'))}</button></div></div>`;
}
async function mountAdmMap() {
  const el = app.querySelector('[data-admmap]:not(.on)'); if (!el) return;
  el.classList.add('on');
  let L; try { L = await loadL(); } catch (_) { el.classList.add('fail'); return; }
  if (!document.body.contains(el)) return;
  const ids = JSON.parse(el.dataset.admmap), ps = ids.map(id => A().d.projects.find(p => p.id === id)).filter(Boolean);
  const m = L.map(el, { scrollWheelZoom: false, zoomControl: true, dragging: true, tap: true, worldCopyJump: true });
  m.attributionControl.setPrefix(false);
  L.tileLayer(TILE, { maxZoom: 19, attribution: ATTR }).addTo(m);
  m.on('click focus', () => m.scrollWheelZoom.enable()); m.on('mouseout blur', () => m.scrollWheelZoom.disable());
  const mk = {};
  const pts = ps.map(p => {
    const c = ADM_PIN[p.status] || ADM_PIN.planned;
    mk[p.id] = L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'ppin adm-pin', html: `<span style="background:${c}">${esc(initials(p.org))}</span>`, iconSize: [36, 36], iconAnchor: [18, 18], popupAnchor: [0, -16] }), title: p.name, keyboard: true })
      .bindPopup(() => admPopup(p), { maxWidth: 300, minWidth: 240, autoPanPaddingTopLeft: [56, 16], autoPanPaddingBottomRight: [16, 16], className: 'adm-lp' })
      .bindTooltip(`<b>${esc(p.name)}</b><br>${esc(p.org)}`, { direction: 'top', offset: [0, -16] }).addTo(m);
    return [p.lat, p.lng];
  });
  if (pts.length === 1) m.setView(pts[0], 12); else m.fitBounds(L.latLngBounds(pts).pad(0.25), { maxZoom: 12 });
  ADM_MAP = { m, mk };
}
function admFly(id) {
  const el = app.querySelector('.adm-map'); if (!el || !ADM_MAP || !ADM_MAP.mk[id]) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const k = ADM_MAP.mk[id]; ADM_MAP.m.flyTo(k.getLatLng(), 14, { duration: .6 }); setTimeout(() => k.openPopup(), 650);
}
async function admRun(fn, okMsg) {
  const s = A(); if (s.busy) return; s.busy = true; admRelist();
  try { await fn(); toast(okMsg); s.busy = false; s.at = 0; await admLoad(); }
  catch (e) { s.busy = false; admRelist(); toast(at('failed', { e: (e && e.message) || '?' }), null, null, true); }
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-adm]'); if (!el) return;
  const s = A(), k = el.dataset.adm, v = el.dataset.v;
  if (k === 'reload') { s.err = null; admLoad(); }
  else if (k === 'tab') { if (s.tab !== v) { s.tab = v; render(); } }
  else if (k === 'open') { s.open[v] = !s.open[v]; admRelist(); const b = app.querySelector(`[data-adm="open"][data-v="${v}"]`); if (b) b.focus({ preventScroll: true }); }
  else if (k === 'csv') admCsv();
  else if (k === 'ms') { s.ms = v; admRelist(); }
  else if (k === 'fly') admFly(v);
  else if (k === 'goorg') { s.tab = 'orgs'; s.q = ''; s.open[v] = true; const o = admOrg(v); if (o && o.test) s.test = true; render(); requestAnimationFrame(() => { const c = document.getElementById('ao-' + v); if (c) c.scrollIntoView({ block: 'start' }); }); }
  else if (k === 'mode') { const m = el.dataset.m || null; s.mode[v] = s.mode[v] === m ? null : m; admRelist(); const f = app.querySelector(`[data-admf][data-v="${v}"] input`); if (f) f.focus(); }
  else if (k === 'unsusp') admRun(() => rpc('admin_suspend_org', { p_org: v, p_on: false, p_reason: null }), at('okUnsusp'));
  else if (k === 'mem') { const u = s.d.users.find(x => x.id === v), on = el.dataset.on === '1'; admRun(() => rpc('admin_set_member_active', { p_member: v, p_on: on }), at(on ? 'okMemOn' : 'okMemOff', { n: u ? u.name : '' })); }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-admf]'); if (!f) return;
  e.preventDefault(); e.stopPropagation();
  const s = A(), v = f.dataset.v, o = admOrg(v), fd = new FormData(f), kind = f.dataset.admf;
  if (kind === 'edit') admRun(async () => { await rpc('admin_update_org', { p_org: v, p_name: fd.get('name'), p_city: fd.get('city'), p_industry: fd.get('industry') }); s.mode[v] = null; }, at('okSave'));
  else if (kind === 'susp') admRun(async () => { await rpc('admin_suspend_org', { p_org: v, p_on: true, p_reason: fd.get('reason') }); s.mode[v] = null; }, at('okSusp'));
  else if (kind === 'del' && o && String(fd.get('confirm')).trim() === o.name.trim()) admRun(async () => { await acct({ action: 'admin_delete_org', org_id: v, confirm: fd.get('confirm') }); s.mode[v] = null; delete s.open[v]; }, at('okDel', { org: o.name }));
}, true);
document.addEventListener('input', e => {
  if (e.target.id === 'admq') { A().q = e.target.value; admRelist(); }
  const dn = e.target.dataset && e.target.dataset.admdel;
  if (dn != null) { const b = e.target.form.querySelector('.btn-d'); if (b) b.disabled = e.target.value.trim() !== dn.trim(); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'adms') { A().sort = e.target.value; admRelist(); }
  else if (e.target.id === 'admt') { A().test = e.target.checked; render(); }
});

/* ================= router ================= */
function render() {
  // On a static page every app route (sign-up, login, legal...) lives at the root.
  if (STATIC_PAGE) { if (location.hash.replace(/^#\/?/, '')) location.href = '/' + location.hash; return; }
  dirty = false;
  const r = parts(), [a, b, c] = r, key = r.join('/');
  const changed = key !== ui.last;
  if (changed) { if (a !== 'lozinka') ui.forgotSent = null; ui.rejecting = null; if (a !== 'z') { if (ui.draft) URL.revokeObjectURL(ui.draft.src); ui.draft = null; } if (a === 'z' && c) restoreDraft(c); if (a !== 'p') ui.filter = 'all'; if (a !== 'sabloni') ui.tplKey = null; }
  let html, isLanding = false;
  if (S.booting) html = loadingView();
  else if (LEGAL_ROUTES[a]) html = legalPage(LEGAL_ROUTES[a]);
  else if (a === 'potvrda' && b) html = confirmView(b);
  else if (a === 'nova-lozinka' && b) html = resetView(b);
  else if (a === 'lozinka' && !S.session) html = forgotView();
  else if (!S.session) {
    if (a === 'start') { if (!ui.wiz || ui.wiz.step > 1) ui.wiz = { step: 1, teams: [{ name: tr('team') + ' 1', sub: false }] }; html = wizard(); }
    else if (a === 'prijava') html = login();
    else { html = landing(); isLanding = true; }
  } else if (a === 'admin') html = adminPage();
  else if (needsVerify()) html = verifyGate();
  else if (!S.me) {
    if (a === 'start' || !(S.session.user.user_metadata || {}).invited) { if (!ui.wiz || ui.wiz.step < 2) ui.wiz = Object.assign(ui.wiz || {}, { step: 2, teams: [{ name: tr('team') + ' 1', sub: false }] }); html = wizard(); }
    else html = noAccess();
  } else if (S.org && S.org.suspended_at) html = suspendedView();
  else if (a === 'start' && ui.wiz && ui.wiz.step >= 3) html = wizard();
  else if (S.me.role !== 'owner' && !S.me.privacy_ack_at) html = privacyGate();
  else if (isMgr()) {
    if (a === 'izvjestaj' && b) html = reportPage(b);
    else if (a === 'projekti') html = b ? projectPage(b) : projectsPage();
    else if (a === 'kalendar') html = calendarPage();
    else if (a === 'historija') html = historyPage();
    else if (a === 'sabloni') html = b ? templateEditor(b === 'novi' ? null : b) : templatesPage();
    else if (a === 'tim') html = b === 'ekipe' ? teamPage() : peoplePage();
    else if (a === 'radnik' && b) html = profilePage(b);
    else if (a === 'postavke') html = settingsPage();
    else html = dashboard();
  } else {
    if (a === 'p' && b) html = wProject(b);
    else if (a === 'z' && b && c) html = wTask(b, c);
    else html = wHome();
  }
  app.innerHTML = `<div class="${changed ? 'view' : ''}">${html}</div>`;
  mountMaps(); mountPeopleMap(); mountAdmMap();
  if (ui.wq) filterPeople(ui.wq);
  if (ui.trFlash) ui.trFlash = null;
  if (changed) {
    ui.last = key; window.scrollTo(0, 0);
    const h = app.querySelector('.head h1') || app.querySelector('h1');
    document.title = isLanding ? tr('metaTitle') : (h && S.session ? h.textContent.trim() + ' · ' : '') + 'Proov';
    const md = document.querySelector('meta[name=description]'); if (md) md.setAttribute('content', tr('metaDesc'));
    if (!isLanding) countUp();
  }
  if (isLanding && changed) runLanding();
  else if (isLanding) app.querySelectorAll('.rv').forEach(x => x.classList.add('in'));
}
function filterPeople(q) { const k = q.trim().toLowerCase(); app.querySelectorAll('.pcard').forEach(c => { c.hidden = !!k && !c.dataset.name.includes(k); }); }
function countUp() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  app.querySelectorAll('[data-count]').forEach(el => {
    const n = +el.dataset.count; if (!n) return;
    const t0 = performance.now(), d = 650;
    const step = now => { const k = Math.min(1, (now - t0) / d); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step);
  });
}

/* ================= actions ================= */
async function logout(localOnly) {
  if (chan) { sb.removeChannel(chan); chan = null; }
  await sb.auth.signOut(localOnly ? { scope: 'local' } : undefined).catch(() => {});
  clearTimeout(snapT); await DB.del('snap').catch(() => {});
  Object.assign(S, { session: null, me: null, org: null, loaded: false, projects: [], tasks: [], events: [], members: [], teams: [], templates: [], queue: [] });
  ui.wiz = null; location.hash = '#/'; render();
}
function inviteSwitch(token) {
  const who = (S.me && S.me.name) || (S.session && S.session.user && S.session.user.email) || '';
  app.innerHTML = `<div class="split">${sideHtml(0)}<div class="formwrap"><div class="form">${formTop()}<span class="aico">${ic('alert', 26, 1.8)}</span><h1>${tr('invSwitchH')}</h1><p class="sub">${tr('invSwitchP', { name: `<b>${esc(who)}</b>` })}</p>
    <button class="btn btn-p btn-lg btn-w" type="button" data-act="inv-go" data-token="${esc(token)}">${tr('invSwitchGo')}</button>
    <button class="btn btn-o btn-lg btn-w" type="button" data-act="inv-stay">${tr('invSwitchStay')}</button></div></div></div>`;
}
async function redeem(token) {
  app.innerHTML = loadingView(tr('signingIn'));
  try {
    await sb.auth.signOut({ scope: 'local' }).catch(() => {});
    const d = await fn({ action: 'redeem', token });
    setRemember(true);
    let r = await sb.auth.verifyOtp({ token_hash: d.token_hash, type: 'magiclink' });
    if (r.error) r = await sb.auth.verifyOtp({ token_hash: d.token_hash, type: 'email' });
    if (r.error) throw r.error;
    S.session = r.data.session;
    await loadMembership();
    history.replaceState(null, '', '#/'); ui.last = null; render();
    toast(tr('signedInTip'));
  } catch (e) {
    S.session = null;
    app.innerHTML = `<div class="split">${sideHtml(0)}<div class="formwrap"><div class="form">${formTop()}<h1>${tr('linkBroken')}</h1><p class="sub">${esc(errMsg(e))} ${tr('askNewLink')}</p><a class="btn btn-o btn-lg btn-w" href="#/">${tr('home')}</a></div></div></div>`;
  }
}
async function approve(id) {
  try { await rpc('approve_project', { p_id: id }); await refresh(); toast(tr('approvedToast'), `#/izvjestaj/${id}`, tr('report')); }
  catch (e) { toast(errMsg(e)); softRender(); }
}
async function confirmShot(pid, tid) {
  const p = P(pid), t = tasksOf(pid).find(x => x.id === tid), d = ui.draft;
  if (!p || !t || !d) return;
  const path = `${p.org_id}/${p.id}/${t.id}/${Date.now()}.jpg`;
  localUrls[path] = d.src;
  const btn = app.querySelector('[data-act=confirm]'); if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin sm light"></span>'; }
  let g = geoFresh();
  if (!g && ui.geoP) g = await Promise.race([ui.geoP, new Promise(res => setTimeout(() => res(null), 4000))]);
  const item = { id: path, path, taskId: t.id, projectId: p.id, orgId: p.org_id, blob: d.blob, title: t.title, createdAt: Date.now(), lat: g ? g.lat : null, lng: g ? g.lng : null, acc: g ? g.acc : null };
  ui.draft = null;
  let queued = false;
  if (navigator.onLine) {
    try { await uploadItem(item); }
    catch (e) { if (netErr(e)) queued = true; else { toast(errMsg(e)); if (btn) btn.disabled = false; ui.draft = d; render(); return; } }
  } else queued = true;
  let stored = true;
  if (queued) { stored = await persist(item); S.queue.push(item); }
  else Object.assign(t, { status: 'done', photo_path: path, done_at: new Date().toISOString(), done_by: S.me.id, reject_reason: null }); // shown as done right away, the refresh below confirms it
  if (stored) dropDraft(t.id);
  go(`#/p/${pid}`);
  toast(!queued ? tr('taskConfirmed') : stored ? tr('savedOffline') : tr('notStored'), null, null, !stored);
  if (!queued) await refresh();
}
async function workAction(kind, pid, el) {
  const p = P(pid); if (!p) return;
  if (el) { el.disabled = true; el.innerHTML = `<span class="spin sm ${kind === 'start' ? 'light' : ''}"></span>`; }
  warmGeo();
  let g = geoFresh();
  if (!g && ui.geoP) g = await Promise.race([ui.geoP, new Promise(res => setTimeout(() => res(null), 3000))]);
  const item = { id: kind + '-' + pid + '-' + Date.now(), kind, projectId: pid, orgId: p.org_id, title: p.name, createdAt: Date.now(), lat: g ? g.lat : null, lng: g ? g.lng : null, acc: g ? g.acc : null };
  let queued = !navigator.onLine;
  if (!queued) {
    try { await uploadItem(item); }
    catch (e) { if (netErr(e)) queued = true; else { toast(errMsg(e)); render(); return; } }
  }
  let stored = true;
  if (queued) { stored = await persist(item); S.queue.push(item); applyQueuedSessions(); }
  toast(!stored ? tr('notStored') : kind === 'start' ? tr('workStarted') : tr('workStopped'), null, null, !stored);
  if (!queued) await refresh(); else render();
}
async function confirmNoPhoto(pid, tid, el) {
  const p = P(pid), t = tasksOf(pid).find(x => x.id === tid);
  if (!p || !t) return;
  if (el) { el.disabled = true; el.innerHTML = '<span class="spin sm light"></span>'; }
  warmGeo();
  let g = geoFresh();
  if (!g && ui.geoP) g = await Promise.race([ui.geoP, new Promise(res => setTimeout(() => res(null), 2500))]);
  const item = { id: 'c-' + t.id + '-' + Date.now(), kind: 'confirm', taskId: t.id, projectId: p.id, orgId: p.org_id, title: t.title, createdAt: Date.now(), lat: g ? g.lat : null, lng: g ? g.lng : null, acc: g ? g.acc : null };
  let queued = !navigator.onLine;
  if (!queued) {
    try { await uploadItem(item); }
    catch (e) { if (netErr(e)) queued = true; else { toast(errMsg(e)); render(); return; } }
  }
  let stored = true;
  if (queued) { stored = await persist(item); S.queue.push(item); }
  else Object.assign(t, { status: 'done', photo_path: null, done_at: new Date().toISOString(), done_by: S.me.id, reject_reason: null });
  if (parts()[0] === 'z') go(`#/p/${pid}`);
  toast(!queued ? tr('taskConfirmed') : stored ? tr('savedOffline') : tr('notStored'), null, null, !stored);
  if (!queued) await refresh(); else render();
}
async function saveWizard(form) {
  const w = ui.wiz, fd = new FormData(form);
  if (w.step === 1) {
    const name = String(fd.get('name') || '').trim(), email = String(fd.get('email') || '').trim(), password = String(fd.get('password') || '');
    Object.assign(w, { name, email });
    if (!name) throw U('e_name');
    if (fd.get('terms') !== 'on') throw U('e_terms');
    await fn({ action: 'signup', email, password, name, terms: true, lang: LANG });
    setRemember(true);
    const r = await sb.auth.signInWithPassword({ email, password }); if (r.error) throw r.error;
    S.session = r.data.session; w.step = 2; return;
  }
  if (w.step === 2) {
    w.org = String(fd.get('org') || '').trim(); w.city = String(fd.get('city') || '').trim();
    if (w.org.length < 2) throw U('e_company');
    if (!w.industry) throw U('e_industry');
    const owner = (S.session.user.user_metadata && S.session.user.user_metadata.name) || w.name || 'Owner';
    await rpc('create_organization', { p_name: w.org, p_industry: w.industry, p_city: w.city, p_owner_name: owner });
    // Load the new company first, so step 3 never runs before the membership exists.
    await loadMembership(); w.step = 3; location.hash = '#/start'; return;
  }
  if (w.step === 3) {
    const rows = w.teams.map(t => ({ org_id: S.me.org_id, name: String(t.name || '').trim(), kind: t.sub ? 'subcontractor' : 'internal' })).filter(t => t.name);
    if (!rows.length) throw U('e_team');
    const { error } = await sb.from('teams').insert(rows); if (error) throw error;
    w.step = 4; return;
  }
  if (w.step === 4) {
    // Safe to retry: templates already saved (in this run or an earlier, interrupted one) are skipped.
    w.saved = w.saved || [];
    const ex = await sb.from('templates').select('name').eq('org_id', S.me.org_id); if (ex.error) throw ex.error;
    const have = new Set((ex.data || []).map(x => x.name));
    for (const k of w.picks || []) {
      const s = starter(k); if (!s || w.saved.includes(k) || have.has(s.name)) continue;
      await rpc('save_template', { p_org: S.me.org_id, p_id: null, p_name: s.name, p_scope: s.scope, p_tasks: s.tasks.map(([title, checklist, photo], i) => ({ title, checklist, photo: photo !== false, after: (STARTER_ORDER[k] || {})[i] || [] })) });
      w.saved.push(k); have.add(s.name);
    }
    await loadAll(); ui.wiz = null; location.hash = '#/'; toast(tr('welcome'));
  }
}

/* ================= events ================= */
document.addEventListener('click', async e => {
  if (e.target.closest('label[for=cam]')) warmGeo();
  const tr0 = e.target.closest('tr[data-href]');
  if (tr0 && !e.target.closest('a,button')) { location.hash = tr0.dataset.href; return; }
  if (e.target.closest('[data-keep-email]')) { const le = document.getElementById('le'); if (le && le.value.trim()) ui.forgotEmail = le.value.trim(); }
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'INPUT' || el.tagName === 'SELECT') return;
  const a = el.dataset.act;
  try {
    switch (a) {
      case 'close': closeModal(); break;
      case 'gs-open': gsOpen(); break;
      case 'hmore': histLoad(!!ui.hist.err && !ui.hist.rows.length); break;
      case 'hclear': ui.hist.f = { m: '', p: '', k: '', from: '', to: '' }; histLoad(true); break;
      case 'hcsv': el.disabled = true; try { await histCsv(); } finally { el.disabled = false; } break;
      case 'logout': await logout(); break;
      case 'inv-go': await redeem(el.dataset.token); break;
      case 'inv-stay': history.replaceState(null, '', '#/'); ui.last = null; render(); break;
      case 'pweye': { const inp = document.getElementById(el.dataset.for); if (!inp) break; const show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; el.setAttribute('aria-pressed', String(show)); el.setAttribute('aria-label', tr(show ? 'hidePw' : 'showPw')); el.innerHTML = ic(show ? 'eyeoff' : 'eye', 18, 2); break; }
      case 'qretry': { el.disabled = true; try { await flushQueue(true); } finally { softRender(); } break; }
      case 'qdrop': await discardItem(el.dataset.id); break;
      case 'rail': { const mini = !railMini(); try { localStorage.setItem('proov-rail', mini ? 'mini' : 'full'); } catch (_) { /* ignore */ } const sh = app.querySelector('.shell'); if (sh) sh.classList.toggle('rmini', mini); el.setAttribute('aria-expanded', String(!mini)); const lbl = tr(mini ? 'showMenu' : 'hideMenu'); el.title = lbl; el.setAttribute('aria-label', lbl); break; }
      case 'resend-verify': { el.disabled = true; try { await fn({ action: 'resend_verify', lang: LANG }); toast(tr('mailSent')); } catch (e) { toast(errMsg(e)); } finally { el.disabled = false; } break; }
      case 'check-verify': { el.disabled = true; try { await checkVerified(true); } finally { el.disabled = false; } break; }
      case 'scroll': { const x = document.getElementById(el.dataset.to); if (x) x.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); break; }
      case 'ind': ui.wiz.industry = el.dataset.v; ui.wiz.picks = null; app.querySelectorAll('[data-act=ind]').forEach(b => b.setAttribute('aria-pressed', b === el)); break;
      case 'wteam-add': ui.wiz.teams.push({ name: tr('team') + ' ' + (ui.wiz.teams.length + 1), sub: false }); render(); break;
      case 'wteam-del': ui.wiz.teams.splice(+el.dataset.i, 1); render(); break;
      case 'new-project': openProjectForm(null); break;
      case 'edit-project': openProjectForm(P(el.dataset.p)); break;
      case 'pf-geocode': await geocode(); break;
      case 'pf-me': { el.disabled = true; const g = await getPos(); el.disabled = false; if (g && pk) pk.set(g.lat, g.lng, 17); else if (!g) toast(tr('geoDenied')); break; }
      case 'pf-clear': if (pk) pk.clear(); break;
      case 'pf-star': { const d = ui.pf.details[+el.dataset.i]; d.b = !d.b; el.setAttribute('aria-pressed', d.b); el.closest('.pdi').classList.toggle('imp', d.b); break; }
      case 'pf-del': ui.pf.details.splice(+el.dataset.i, 1); pfRedraw(); break;
      case 'pf-add': ui.pf.details.push({ l: el.dataset.l || '', v: '', b: false }); pfRedraw(true); break;
      case 'tr': await toggleTr(el.dataset.p); break;
      case 'pf-mode': { ui.pf.mode = el.dataset.v; dlg.querySelectorAll('[data-act=pf-mode]').forEach(b => b.setAttribute('aria-pressed', b === el)); dlg.querySelector('.pf-team').hidden = ui.pf.mode !== 'team'; dlg.querySelector('.pf-people').hidden = ui.pf.mode !== 'people'; break; }
      case 'pfilter': ui.pfilter = el.dataset.v; render(); break;
      case 'edit-profile': openProfileForm(M(el.dataset.m)); break;
      case 'lic-add': ui.mp.data.lic.push({ n: '', no: '', exp: '' }); dlg.querySelector('#mlic').innerHTML = licRows(); { const ins = dlg.querySelectorAll('#mlic .licr input'); if (ins.length) ins[ins.length - 3].focus(); } break;
      case 'lic-del': ui.mp.data.lic.splice(+el.dataset.i, 1); dlg.querySelector('#mlic').innerHTML = licRows(); break;
      case 'logo-del': await rpc('set_org_logo', { p_org: S.me.org_id, p_path: null }); await refresh(); toast(tr('saved')); break;
      case 'del-project': modal(`<div class="dlg"><h2>${tr('delProjectQ')}</h2><p class="mut">${tr('delProjectP')}</p><div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('cancel')}</button><button class="btn btn-r" type="button" data-act="del-project-yes" data-p="${el.dataset.p}">${tr('delete')}</button></div></div>`); break;
      case 'people-task': { const t = S.tasks.find(x => x.id === el.dataset.t); if (t) peoplePickerDlg(el.dataset.p, [t.id], t.title); break; }
      case 'people-sec': { const sec = (S.sections || []).find(x => x.id === el.dataset.s); if (sec) peoplePickerDlg(el.dataset.p, S.tasks.filter(t => t.section_id === sec.id).map(t => t.id), sec.name + ' · ' + trn('nTasks', S.tasks.filter(t => t.section_id === sec.id).length)); break; }
      case 'sec-add': {
        const have = new Set(secsOf(el.dataset.p).map(x => x.template_id));
        modal(`<form class="dlg" data-form="addtpl" data-p="${el.dataset.p}" novalidate><h2>${tr('addTemplate')}</h2><p class="sub mut">${tr('addTemplateP')}</p>
          <div class="tplms">${S.templates.map((x, i) => `<label class="tpc sm2"><input type="radio" name="tpl" value="${x.id}" ${i === 0 ? 'checked' : ''}><span class="grow"><b>${esc(x.name)}</b><span class="xs mut">${esc(trn('nTasks', x.template_tasks.length))}${have.has(x.id) ? ' · ' + esc(tr('alreadyOnProject')) : ''}</span></span></label>`).join('')}</div>
          <div class="err" role="alert"></div><div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('cancel')}</button><button class="btn btn-p" type="submit">${tr('addTemplate')}</button></div></form>`);
        break;
      }
      case 'sec-del': {
        const sec = (S.sections || []).find(x => x.id === el.dataset.s); if (!sec) break;
        modal(`<div class="dlg"><h2>${tr('removeTplQ', { n: esc(sec.name) })}</h2><p class="mut">${tr('removeTplP')}</p><div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('cancel')}</button><button class="btn btn-r" type="button" data-act="sec-del-yes" data-s="${sec.id}">${tr('removeTemplate')}</button></div></div>`);
        break;
      }
      case 'sec-del-yes': { el.disabled = true; const kept = await rpc('remove_project_section', { p_section: el.dataset.s }); closeModal(); await refresh(); toast(kept ? tr('tplRemovedKept') : tr('tplRemoved')); break; }
      case 'task-add':
        modal(`<form class="dlg" data-form="addtask" data-s="${el.dataset.s}" novalidate><h2>${tr('addTask')}</h2>
          <div class="fld"><label for="at_t">${tr('taskTitle')}</label><input id="at_t" name="title" maxlength="200" required></div>
          <label class="tg"><input type="checkbox" name="photo" checked> <span>${tr('photoRequired')}</span></label>
          <div class="err" role="alert"></div><div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('cancel')}</button><button class="btn btn-p" type="submit">${tr('addTask')}</button></div></form>`);
        break;
      case 'task-del': {
        const t = S.tasks.find(x => x.id === el.dataset.t); if (!t) break;
        modal(`<div class="dlg"><h2>${tr('deleteTaskQ', { n: esc(t.title) })}</h2><p class="mut">${tr('deleteTaskP')}</p><div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('cancel')}</button><button class="btn btn-r" type="button" data-act="task-del-yes" data-t="${t.id}">${tr('deleteTask')}</button></div></div>`);
        break;
      }
      case 'task-del-yes': { el.disabled = true; await rpc('delete_project_task', { p_task: el.dataset.t }); closeModal(); await refresh(); toast(tr('taskDeleted')); break; }
      case 'del-project-yes': { el.disabled = true; await acct({ action: 'delete_project', project_id: el.dataset.p }); closeModal(); await refresh(); go('#/projekti'); toast(tr('projectDeleted')); break; }
      case 'ack-privacy': { el.disabled = true; await rpc('ack_privacy', { p_org: S.me.org_id }); const at = new Date().toISOString(); S.me.privacy_ack_at = at; const mm = S.members.find(x => x.id === S.me.id); if (mm) mm.privacy_ack_at = at; ui.last = null; render(); break; }
      case 'accept-terms': { el.disabled = true; const { data, error } = await sb.auth.updateUser({ data: { terms_version: '2026-12-09', terms_accepted_at: new Date().toISOString() } }); if (error) throw error; if (data && data.user && S.session) S.session.user = data.user; render(); toast(tr('saved')); break; }
      case 'export': exportData(); toast(tr('exported')); break;
      case 'del-org': modal(`<form class="dlg" data-form="del-org" novalidate><h2>${tr('deleteOrgQ')}</h2><p class="mut">${tr('deleteOrgP')}</p><div class="fld"><label for="dorg">${tr('typeName', { name: esc(S.org.name) })}</label><input id="dorg" name="confirm" autocomplete="off" required></div><div class="err" role="alert"></div><div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('cancel')}</button><button class="btn btn-r" type="submit">${ic('trash', 18)} ${tr('deleteOrg')}</button></div></form>`); break;
      case 'erase-member': { const m = M(el.dataset.m); modal(`<div class="dlg"><h2>${tr('eraseQ', { name: esc(m.name) })}</h2><p class="mut">${tr('eraseP')}</p><div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('cancel')}</button><button class="btn btn-r" type="button" data-act="erase-yes" data-m="${m.id}">${tr('eraseMember')}</button></div></div>`); break; }
      case 'erase-yes': { el.disabled = true; await acct({ action: 'erase_member', member_id: el.dataset.m }); closeModal(); await refresh(); go('#/tim'); toast(tr('erased')); break; }
      case 'approve': el.disabled = true; await approve(el.dataset.p); break;
      case 'extend': { const p = P(el.dataset.p); const due = isoD(addD(today0() > pd(p.due_date) ? today0() : pd(p.due_date), 3)); await rpc('update_project', { p_id: p.id, p_name: p.name, p_address: p.address, p_team: p.team_id, p_start: p.start_date, p_due: due }); await refresh(); toast(tr('newDue', { d: fDay(due) })); break; }
      case 'rej': ui.rejecting = el.dataset.t; render(); setTimeout(() => { const x = document.getElementById('rr'); if (x) x.focus(); }); break;
      case 'rej-cancel': ui.rejecting = null; render(); break;
      case 'tf': ui.tf = el.dataset.f; render(); break;
      case 'rv-open': { const p = P(el.dataset.p); if (!p) break; const ids = reviewList(p).map(t => t.id); if (!ids.length) break; ui.rv = { pid: p.id, ids, i: 0, ok: 0, back: 0, rej: false }; rvShow(); break; }
      case 'rv-go': rvGo(+el.dataset.d); break;
      case 'rv-ok': await rvApprove(el.dataset.t); break;
      case 'rv-rej': ui.rv.rej = true; rvShow(); break;
      case 'rv-rej-x': ui.rv.rej = false; rvShow(); break;
      case 'tok': case 'tunok': { const on = a === 'tok', t = S.tasks.find(x => x.id === el.dataset.t); if (!t) break; const prev = { at: t.approved_at, by: t.approved_by }; t.approved_at = on ? new Date().toISOString() : null; t.approved_by = on ? (S.me && S.me.id) : null; render(); try { await rpc('approve_task', { p_task: t.id, p_on: on }); if (on) toast(tr('approvedToast')); await refresh(); } catch (e) { t.approved_at = prev.at; t.approved_by = prev.by; render(); toast(errMsg(e)); } break; }
      case 'zoom': { const t = S.tasks.find(x => x.id === el.dataset.t); const u = t && photoUrl(t.photo_path); if (u) modal(`<img src="${esc(u)}" alt="${esc(t.title)}"><div class="zc"><span><b>${esc(t.title)}</b><span style="color:#8FA398"> · ${t.done_by ? esc(memName(t.done_by)) + ', ' : ''}${t.done_at ? fDT(t.done_at) : ''}</span> ${gpsChip(P(t.project_id) || {}, t)}</span><button class="btn btn-o btn-s" type="button" data-act="close">${tr('close')}</button></div>`, 'zoom'); break; }
      case 'ptab': ui.ptab = el.dataset.v; render(); break;
      case 'week': ui.week = el.dataset.d === '0' ? 0 : ui.week + Number(el.dataset.d); render(); break;
      case 'calday': ui.calDay = Number(el.dataset.i); ui.calWeek = Number(el.dataset.w); render(); break;
      case 'tadd': tplAddTask(ui.tpl.tasks.length); break;
      case 'tquick': { const q = tplQuick(ui.tpl)[+el.dataset.q]; if (!q) break; const T = ui.tpl.tasks; if (T.length === 1 && !T[0].title.trim() && !T[0].cl.length) T.splice(0, 1); tplAddTask(T.length, q[0], q[1]); break; }
      case 'tdel': ui.tpl.tasks.splice(+el.dataset.i, 1); tplFixOrder(ui.tpl); ui.tplFocus = Math.max(0, Math.min(ui.tplFocus, ui.tpl.tasks.length - 1)); render(); break;
      case 'tmove': { const i = +el.dataset.i, j = i + Number(el.dataset.d), T = ui.tpl.tasks; if (j >= 0 && j < T.length) { [T[i], T[j]] = [T[j], T[i]]; tplFixOrder(ui.tpl); ui.tplFocus = j; render(); } break; }
      case 'tseq': { const T = ui.tpl, on = tplIsSeq(T); T.tasks.forEach((t, i) => { t.after = !on && i > 0 ? [T.tasks[i - 1].k] : []; }); render(); toast(on ? tr('orderCleared') : tr('orderSet')); break; }
      case 'cl-add': { const i = +el.dataset.i; ui.tpl.tasks[i].cl.push(el.dataset.v); ui.tplFocus = i; render(); if (!TOUCH) tplFocusEl(`.clin[data-cl="${i}"]`); break; }
      case 'cl-del': { const i = +el.dataset.i; ui.tpl.tasks[i].cl.splice(+el.dataset.j, 1); ui.tplFocus = i; render(); if (!TOUCH) tplFocusEl(`.clin[data-cl="${i}"]`); break; }
      case 'wconfirm': await confirmNoPhoto(el.dataset.p, el.dataset.t, el); break;
      case 'wstart': await workAction('start', el.dataset.p, el); break;
      case 'wstop': await workAction('stop', el.dataset.p, el); break;
      case 'tpl-del': modal(`<div class="dlg"><h2>${tr('delTplQ')}</h2><p class="mut">${tr('delTplP')}</p><div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('cancel')}</button><button class="btn btn-r" type="button" data-act="tpl-del-yes">${tr('delete')}</button></div></div>`); break;
      case 'tpl-del-yes': { const { error } = await sb.from('templates').delete().eq('id', ui.tpl.id); if (error) throw error; closeModal(); await refresh(); go('#/sabloni'); toast(tr('tplDeleted')); break; }
      case 'add-member': modal(memberForm(null, el.dataset.team || '')); break;
      case 'edit-member': modal(memberForm(S.members.find(m => m.id === el.dataset.m))); break;
      case 'edit-team': modal(teamForm(el.dataset.t ? S.teams.find(t => t.id === el.dataset.t) : null)); break;
      case 'del-team': { const { error } = await sb.from('teams').delete().eq('id', el.dataset.t); if (error) throw error; closeModal(); await refresh(); toast(tr('teamDeleted')); break; }
      case 'invite': { const m = S.members.find(x => x.id === el.dataset.m); let tok = S.invites[m.id]; if (!tok) { tok = await rpc('reset_invite', { p_member: m.id }); S.invites[m.id] = tok; } modal(`<div class="dlg"><h2>${tr('linkFor', { name: esc(m.name) })}</h2>${invitePanel(m, tok)}<div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('done')}</button></div></div>`); break; }
      case 'reset-invite': { const m = S.members.find(x => x.id === el.dataset.m); const tok = await rpc('reset_invite', { p_member: m.id }); S.invites[m.id] = tok; modal(`<div class="dlg"><h2>${tr('newLinkFor', { name: esc(m.name) })}</h2><p class="xs mut">${tr('oldLinkDead')}</p>${invitePanel(m, tok)}<div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('done')}</button></div></div>`); break; }
      case 'copy': await navigator.clipboard.writeText(el.dataset.v).then(() => toast(tr('copied')), () => toast(tr('copyManually'))); break;
      case 'share': navigator.share({ title: 'Proov', text: tr('inviteMsg', { name: el.dataset.n, link: '' }).trim(), url: el.dataset.v }).catch(() => {}); break;
      case 'filter': ui.filter = el.dataset.f; render(); break;
      case 'submit': el.disabled = true; await rpc('submit_project', { p_id: el.dataset.p }); await refresh(); toast(tr('submittedToast')); break;
      case 'confirm': await confirmShot(el.dataset.p, el.dataset.t); break;
      case 'print': { const ims = [...app.querySelectorAll('.rep img')]; await Promise.all(ims.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); window.print(); break; }
    }
  } catch (err) { toast(errMsg(err)); if (el.disabled !== undefined) el.disabled = false; }
});
document.addEventListener('input', e => {
  const rk = e.target.dataset && e.target.dataset.sv;
  if (rk) { const x = e.target, v = Number(x.value); sv[rk] = v; x.style.setProperty('--f', ((v - x.min) / (x.max - x.min) * 100) + '%'); const o = document.getElementById('svo_' + rk); if (o) o.textContent = svFmt(rk, v); svUpdate(true); return; }
  if (e.target.id === 'wq') { ui.wq = e.target.value; filterPeople(ui.wq); return; }
  const b = e.target.dataset && e.target.dataset.b; if (!b) return;
  const path = b.split('.'), root = path.shift();
  let o = ui[root]; while (path.length > 1) o = o[path.shift()];
  o[path[0]] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  if (root === 'tpl') { const pv = document.getElementById('pv'); if (pv) pv.innerHTML = tplPreview(); }
});
document.addEventListener('focusin', e => {
  const k = e.target.closest && e.target.closest('.tk'); if (!k || !ui.tpl) return;
  const i = +k.dataset.i; if (ui.tplFocus === i) return;
  ui.tplFocus = i; app.querySelectorAll('.tk').forEach(x => x.classList.toggle('focus', x === k));
  const pv = document.getElementById('pv'); if (pv) pv.innerHTML = tplPreview();
});
document.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset.act === 'lang') {
    if (STATIC_PAGE) { const alt = document.querySelector(`link[rel="alternate"][hreflang="${el.value}"]`); location.href = alt ? alt.href : '/' + el.value + '/'; return; }
    LANG = el.value; localStorage.setItem('proov-lang', LANG); document.documentElement.lang = LANG;
    const y = window.scrollY; ui.last = null; render(); window.scrollTo(0, y); return;
  }
  if (el.dataset.act === 'pf-person') { const id = el.value, a = ui.pf.people; if (el.checked) { if (!a.includes(id)) a.push(id); } else a.splice(a.indexOf(id), 1); const n = dlg.querySelector('#ppn'); if (n) n.textContent = tr('pickedN', { n: a.length }); return; }
  if (el.dataset.act === 'pteam') { ui.pteam = el.value; render(); return; }
  if (el.dataset.act === 'hf') { ui.hist.f[el.dataset.k] = el.value; histLoad(true); return; }
  if (el.dataset.act === 'avatar' && el.files && el.files[0]) {
    const m = M(el.dataset.m);
    try { const blob = await resizeImg(el.files[0], 400, 'image/jpeg', true); const path = `${m.org_id}/avatars/${m.id}/${Date.now()}.jpg`; await uploadMedia(path, blob, 'image/jpeg'); await rpc('set_member_avatar', { p_member: m.id, p_path: path }); await refresh(); toast(tr('photoUpdated')); }
    catch (err) { toast(errMsg(err)); }
    return;
  }
  if (el.dataset.act === 'logo' && el.files && el.files[0]) {
    try { const blob = await resizeImg(el.files[0], 600, 'image/png', false); const path = `${S.me.org_id}/logo/${Date.now()}.png`; await uploadMedia(path, blob, 'image/png'); await rpc('set_org_logo', { p_org: S.me.org_id, p_path: path }); await refresh(); toast(tr('logoSaved')); }
    catch (err) { toast(errMsg(err)); }
    return;
  }
  if (el.dataset.act === 'tafter') { if (el.value === '__keep') return; const t = ui.tpl.tasks[+el.dataset.i]; t.after = el.value ? [el.value] : []; ui.tplFocus = +el.dataset.i; render(); return; }
  if (el.dataset.act === 'tafter-p') {
    if (el.value === '__keep') return; el.disabled = true;
    try { await rpc('set_task_order', { p_task: el.dataset.t, p_after: el.value ? [el.value] : [] }); await refresh(); toast(el.value ? tr('orderSaved') : tr('orderCleared')); }
    catch (err) { toast(errMsg(err)); el.disabled = false; }
    return;
  }
  if (el.dataset.act === 'tphoto') { ui.tpl.tasks[+el.dataset.i].photo = el.checked; ui.tplFocus = +el.dataset.i; render(); return; }
  if (el.dataset.act === 'pick') { ui.wiz.picks = [...app.querySelectorAll('[data-act=pick]:checked')].map(x => x.value); }
  if (el.dataset.act === 'file' && el.files && el.files[0]) {
    warmGeo();
    try { const r = await compress(el.files[0]); if (ui.draft) URL.revokeObjectURL(ui.draft.src); ui.draft = Object.assign({ tid: el.dataset.t }, r); render(); const zp = parts(); if (zp[0] === 'z') saveDraft(el.dataset.t, zp[1], r); }
    catch (_) { toast(tr('photoLoadErr')); }
  }
});
document.addEventListener('submit', async e => {
  const f = e.target, k = f.dataset.form; if (!k) return;
  e.preventDefault(); setErr(f, ''); busy(f, true);
  const fd = new FormData(f), v = n => String(fd.get(n) || '').trim();
  try {
    if (k === 'login') {
      const email = v('email'), pw = String(fd.get('password') || '');
      ui.loginEmail = email;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { f.querySelector('#le').focus(); throw new Error('bad_email'); }
      if (!pw) { f.querySelector('#lp').focus(); throw U('e_pwEmpty'); }
      setRemember(fd.get('remember') === 'on');
      const r = await sb.auth.signInWithPassword({ email, password: pw });
      if (r.error) throw r.error;
      S.session = r.data.session; await loadMembership(); location.hash = '#/'; ui.last = null; render(); return;
    }
    if (k === 'wiz') { await saveWizard(f); ui.last = null; render(); return; }
    if (k === 'forgot') {
      const email = v('email').toLowerCase(); ui.forgotEmail = email;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('bad_email');
      await fn({ action: 'forgot', email, lang: LANG });
      ui.forgotSent = email; ui.last = null; render(); return;
    }
    if (k === 'reset') {
      const pw = String(fd.get('password') || ''), pw2 = String(fd.get('password2') || '');
      if (pw.length < 8) throw new Error('weak_password');
      if (pw !== pw2) throw U('e_pwMatch');
      let d;
      try { d = await fn({ action: 'reset', token: f.dataset.token, password: pw }); }
      catch (e) { const m = String(e && e.message); if (/invalid_link|link_expired/.test(m)) { ui.reset = { token: f.dataset.token, state: /expired/.test(m) ? 'expired' : 'bad' }; ui.last = null; render(); return; } throw e; }
      await sb.auth.signOut({ scope: 'local' }).catch(() => {});
      setRemember(true);
      const r = await sb.auth.signInWithPassword({ email: d.email, password: pw }); if (r.error) throw r.error;
      S.session = r.data.session; ui.reset = null; await loadMembership();
      history.replaceState(null, '', '#/'); ui.last = null; render(); toast(tr('rpDone')); return;
    }
    if (k === 'new-project' || k === 'edit-project') {
      if (!v('name')) throw U('e_projName');
      if (v('due') < v('start')) throw new Error('projects_due_check');
      if (ui.pf.mode === 'people' && !ui.pf.people.length) throw U('e_people');
      const team = ui.pf.mode === 'team' ? (v('team') || null) : null, people = ui.pf.mode === 'people' ? ui.pf.people : [];
      if (k === 'new-project') {
        const tpls = fd.getAll('tpl'); if (!tpls.length) throw U('e_templates');
        const id = await rpc('create_project_multi', { p_org: S.me.org_id, p_name: v('name'), p_address: v('address'), p_team: team, p_templates: tpls, p_start: v('start'), p_due: v('due') });
        if (people.length) await rpc('set_project_people', { p_id: id, p_members: people });
        await rpc('set_project_site', { p_id: id, p_lat: ui.pf.lat, p_lng: ui.pf.lng, p_details: ui.pf.details.filter(d => d.v.trim()) });
        closeModal(); await refresh(); go('#/projekti/' + id); toast(tr('projectCreated'));
      } else {
        await rpc('update_project', { p_id: f.dataset.p, p_name: v('name'), p_address: v('address'), p_team: team, p_start: v('start'), p_due: v('due') });
        await rpc('set_project_people', { p_id: f.dataset.p, p_members: people });
        await rpc('set_project_site', { p_id: f.dataset.p, p_lat: ui.pf.lat, p_lng: ui.pf.lng, p_details: ui.pf.details.filter(d => d.v.trim()) });
        closeModal(); await refresh(); toast(tr('saved'));
      }
      return;
    }
    if (k === 'rv-reject') { const reason = v('reason'); if (!reason) throw new Error('reason_required'); await rpc('reject_task', { p_task: f.dataset.t, p_reason: reason }); const t = S.tasks.find(x => x.id === f.dataset.t); if (t) { t.status = 'rejected'; t.reject_reason = reason; } ui.rv.back++; rvGo(1); refresh(); return; }
    if (k === 'reject') { const reason = v('reason'); if (!reason) throw new Error('reason_required'); await rpc('reject_task', { p_task: f.dataset.t, p_reason: reason }); ui.rejecting = null; await refresh(); toast(tr('sentBackToast')); return; }
    if (k === 'people') {
      const ids = fd.getAll('m');
      await rpc('set_task_people', { p_project: ui.pp.pid, p_tasks: ui.pp.tasks, p_members: ids }); closeModal(); await refresh();
      toast(ids.length ? tr('assignedOk', { n: namesOf(ids) }) : tr('unassignedOk')); return;
    }
    if (k === 'addtpl') {
      const t = fd.get('tpl'); if (!t) throw U('e_templates');
      await rpc('add_project_template', { p_project: f.dataset.p, p_template: t }); closeModal(); await refresh(); toast(tr('tplAdded')); return;
    }
    if (k === 'addtask') {
      if (!v('title')) throw U('e_taskTitle');
      await rpc('add_project_task', { p_section: f.dataset.s, p_title: v('title'), p_photo: fd.get('photo') === 'on' }); closeModal(); await refresh(); toast(tr('taskAdded')); return;
    }
    if (k === 'tpl') {
      const T = ui.tpl;
      app.querySelectorAll('.clin').forEach(inp => { const v = inp.value.trim(); if (v) { T.tasks[+inp.dataset.cl].cl.push(v); inp.value = ''; } });
      if (!T.name.trim()) throw U('e_tplName');
      const kept = T.tasks.filter(t => t.title.trim()), idx = {}; kept.forEach((t, i) => { idx[t.k] = i; });
      const tasks = kept.map((t, i) => ({ title: t.title.trim(), checklist: t.cl.map(x => x.trim()).filter(Boolean), photo: t.photo, after: (t.after || []).map(k => idx[k]).filter(j => j != null && j < i) }));
      if (!tasks.length) throw new Error('tasks_required');
      await rpc('save_template', { p_org: S.me.org_id, p_id: T.id, p_name: T.name, p_scope: T.scope, p_tasks: tasks });
      await refresh(); ui.tplKey = null; go('#/sabloni'); toast(tr('tplSaved')); return;
    }
    if (k === 'add-member') {
      if (!v('name')) throw U('e_name');
      const res = await rpc('add_member', { p_org: S.me.org_id, p_name: v('name'), p_role: v('role') || 'worker', p_team: v('team') || null, p_phone: null });
      await refresh(); S.invites[res.member_id] = res.token;
      const m = S.members.find(x => x.id === res.member_id) || { name: v('name'), role: v('role') };
      modal(`<div class="dlg"><div class="okbig">${ic('check', 26, 3)}</div><h2>${tr('memberAdded', { name: esc(m.name) })}</h2>${invitePanel(m, res.token)}<div class="acts"><button class="btn btn-q" type="button" data-act="close">${tr('done')}</button></div></div>`);
      return;
    }
    if (k === 'edit-member') {
      const m = S.members.find(x => x.id === f.dataset.m);
      await rpc('update_member', { p_member: m.id, p_name: v('name'), p_role: v('role') || m.role, p_team: v('team') || null, p_active: m.role === 'owner' ? true : fd.get('active') === 'on' });
      closeModal(); await refresh(); toast(tr('saved')); return;
    }
    if (k === 'team') {
      const row = { name: v('name'), kind: fd.get('sub') === 'on' ? 'subcontractor' : 'internal' };
      if (!row.name) throw U('e_teamName');
      const q = f.dataset.t ? sb.from('teams').update(row).eq('id', f.dataset.t) : sb.from('teams').insert(Object.assign({ org_id: S.me.org_id }, row));
      const { error } = await q; if (error) throw error;
      closeModal(); await refresh(); toast(tr('saved')); return;
    }
    if (k === 'del-org') {
      if (v('confirm') !== S.org.name.trim()) throw new Error('confirm_mismatch');
      await acct({ action: 'delete_org', org_id: S.me.org_id, confirm: v('confirm') });
      closeModal(); await logout(true); toast(tr('orgDeleted')); return;
    }
    if (k === 'profile') {
      const P0 = ui.mp, d = Object.assign({}, P0.data);
      const list = s => String(s || '').split(/[,;\n]/).map(x => x.trim()).filter(Boolean).slice(0, 30);
      d.skills = list(P0.skills); d.langs = list(P0.langs);
      d.lic = (d.lic || []).filter(l => l.n && l.n.trim()).map(l => ({ n: l.n.trim(), no: (l.no || '').trim(), exp: l.exp || '' }));
      Object.keys(d).forEach(x => { if (d[x] === '' || d[x] == null) delete d[x]; });
      await rpc('save_member_profile', { p_member: P0.id, p_position: P0.position, p_phone: P0.phone, p_data: d });
      closeModal(); await refresh(); toast(tr('profileSaved')); return;
    }
    if (k === 'org') { await rpc('update_organization', { p_org: S.me.org_id, p_name: v('name'), p_industry: v('industry'), p_city: v('city') }); await refresh(); toast(tr('saved')); return; }
  } catch (err) {
    const m = err && err.user ? err.message : errMsg(err);
    setErr(f, m); if (!f.querySelector('.err')) toast(m);
  } finally { busy(f, false); }
});
document.addEventListener('keydown', e => {
  const t = e.target;
  if (e.key === 'Enter' && t.id === 'pa' && dlg.contains(t)) { e.preventDefault(); geocode(); return; }
  if (t.classList && t.classList.contains('clin')) {
    const i = +t.dataset.cl, cl = ui.tpl.tasks[i].cl, v = t.value.trim();
    if (e.key === 'Enter') { e.preventDefault(); if (v) { cl.push(v); render(); tplFocusEl(`.clin[data-cl="${i}"]`); } }
    else if (e.key === 'Backspace' && !t.value && cl.length) { e.preventDefault(); cl.pop(); render(); tplFocusEl(`.clin[data-cl="${i}"]`); }
    return;
  }
  if (e.key === 'Enter' && t.classList && t.classList.contains('tkt')) { e.preventDefault(); tplAddTask(+t.dataset.tk + 1); }
});
document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('wmore')) ui.wopen = e.target.open; }, true);
window.addEventListener('hashchange', () => { closeModal(); render(); });
window.addEventListener('online', () => { if (S.snapAt && S.session) { loadMembership().then(() => { ui.last = null; render(); }).catch(() => {}); return; } flushQueue(); softRender(); });
window.addEventListener('offline', softRender);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.session && needsVerify()) checkVerified(false); if (!document.hidden && S.me) { flushQueue(); refresh(); } });
// Another tab (e.g. the one opened from the confirmation e-mail) updated the session: pick it up here.
window.addEventListener('storage', e => { if (e.key === 'proov-auth' && S.session && needsVerify()) checkVerified(false); });
setInterval(() => { if (S.queue.length) flushQueue(); }, 30000);
setInterval(() => { app.querySelectorAll('[data-since]').forEach(el => { el.textContent = fDur((+el.dataset.base || 0) + Date.now() - new Date(el.dataset.since)); }); }, 20000);

/* ================= boot ================= */
/* Proov moved from hostio.ba/proov/ and proov.hostio.ba to proovsite.com. An old address hands the session over once,
   after any photos waiting offline have been sent, so nobody has to sign in again or loses work. */
function moveHome(session) {
  const q = new URLSearchParams();
  if (session && session.refresh_token) q.set('rt', session.refresh_token);
  q.set('l', LANG);
  const h = location.hash.replace(/^#/, '');
  if (h && h !== '/') q.set('n', h);
  authStore.removeItem('proov-auth');
  location.replace('https://' + HOME_HOST + '/#/prenos?' + q.toString());
}
async function arrive() {
  const q = new URLSearchParams(location.hash.slice('#/prenos?'.length));
  const l = q.get('l'); if (l && D[l]) { LANG = l; try { localStorage.setItem('proov-lang', l); } catch (_) { /* ignore */ } document.documentElement.lang = l; }
  const rt = q.get('rt');
  history.replaceState(null, '', '#' + (q.get('n') || '/'));
  if (rt) { const cur = await sb.auth.getSession().catch(() => null); if (!(cur && cur.data && cur.data.session)) await sb.auth.refreshSession({ refresh_token: rt }).catch(() => {}); }
}
let movePending = false;
// Keeps the app shell on the phone so it opens without signal (only on the app's own host).
if (location.hostname === HOME_HOST && 'serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
(async () => {
  if (STATIC_PAGE) { S.booting = false; runLanding(); return; }
  if (ON_OLD_HOST) {
    const r0 = parts();
    if (r0[0] === 'poziv' || LEGAL_ROUTES[r0[0]] || r0[0] === 'potvrda' || r0[0] === 'nova-lozinka') { location.replace('https://' + HOME_HOST + '/' + location.hash); return; }
    const { data } = await sb.auth.getSession().catch(() => ({ data: {} }));
    const waiting = ((await DB.all().catch(() => [])) || []).filter(isWork).length;
    if (!waiting || !data || !data.session) { moveHome(data && data.session); return; }
    movePending = true; // photos still waiting: send them from here first, then move
  }
  if (location.hash.startsWith('#/prenos?')) await arrive();
  const r = parts();
  if (r[0] === 'poziv' && r[1]) {
    S.booting = false;
    // Someone is already signed in on this device (often the owner testing a worker's link):
    // ask before signing them out instead of doing it silently.
    const cur = await sb.auth.getSession().catch(() => null), ss = cur && cur.data && cur.data.session;
    if (ss) { S.session = ss; await loadMembership().catch(() => {}); inviteSwitch(r[1]); } else await redeem(r[1]);
  }
  else {
    render();
    // Without signal (or with a very slow one) the app opens straight away with the last data saved on
    // this device for the signed-in person; fresh data replaces it as soon as it arrives.
    // Everything done in the meantime waits in the queue until the signal returns.
    const fromDisk = async () => {
      const prev = S.session;
      try { const st = JSON.parse(authStore.getItem('proov-auth') || 'null'), ss = st && (st.currentSession || st); if (ss && ss.user) { S.session = ss; if (await useSnap()) return true; } } catch (_) { /* nothing saved */ }
      S.session = prev; return false;
    };
    if (!(!navigator.onLine && await fromDisk())) {
      const work = (async () => { const { data } = await sb.auth.getSession(); S.session = data.session; if (S.session) await loadMembership(); })();
      try {
        const first = await Promise.race([work.then(() => 'ok'), new Promise(res => setTimeout(() => res('slow'), 5000))]);
        if (first === 'slow') {
          if (await fromDisk()) work.catch(() => {}).then(async () => { if (!S.me || !S.loaded) await fromDisk(); ui.last = null; render(); });
          else await work;
        }
      } catch (e) { if (navigator.onLine) toast(errMsg(e)); }
      if (!S.session && !navigator.onLine) await fromDisk();
    }
    S.booting = false; ui.last = null; render();
  }
  sb.auth.onAuthStateChange((ev, session) => {
    if (ev === 'SIGNED_OUT' && S.session) { S.session = null; S.me = null; render(); }
    else if (session) S.session = session;
  });
})();
})();
