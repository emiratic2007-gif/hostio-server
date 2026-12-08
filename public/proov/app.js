/* Proov, product by Hostio */
(() => {
'use strict';

const CFG = { url: 'https://agfaoeszwcxodafhifdu.supabase.co', key: 'sb_publishable_wdKtoCjemI6MA_vQcn90lA_Bza5ZD0x' };
const sb = window.supabase.createClient(CFG.url, CFG.key, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'proov-auth', detectSessionInUrl: false }
});
const app = document.getElementById('app');
const BASE = location.origin + '/proov/';

/* ================= helpers ================= */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAY = 864e5;
const pad = n => String(n).padStart(2, '0');
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const pd = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const isoD = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fDay = s => { const d = pd(s); return d.getDate() + '.' + (d.getMonth() + 1) + '.'; };
const fT = ts => { const d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const fDT = ts => { const d = new Date(ts); const t = today0(); if (sameDay(d, t)) return 'danas u ' + fT(ts); if (sameDay(d, addD(t, -1))) return 'jučer u ' + fT(ts); return d.getDate() + '.' + (d.getMonth() + 1) + '. u ' + fT(ts); };
const fFull = ts => { const d = new Date(ts); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() + '. u ' + fT(ts); };
const DN = ['Ned', 'Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub'];
const DL = ['Nedjelja', 'Ponedjeljak', 'Utorak', 'Srijeda', 'Četvrtak', 'Petak', 'Subota'];
const MN = ['januar', 'februar', 'mart', 'april', 'maj', 'juni', 'juli', 'august', 'septembar', 'oktobar', 'novembar', 'decembar'];
const longDate = d => DL[d.getDay()] + ', ' + d.getDate() + '. ' + MN[d.getMonth()];
const pl = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11) ? a : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? b : c;
const dur = ts => { const m = Math.max(1, Math.round((Date.now() - new Date(ts)) / 6e4)); if (m < 60) return m + ' min'; const h = Math.floor(m / 60); return h < 24 ? h + ' h' : Math.floor(h / 24) + ' ' + pl(Math.floor(h / 24), 'dan', 'dana', 'dana'); };
const initials = s => String(s || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const parts = () => location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
const go = h => { if (location.hash === h) render(); else location.hash = h; };

/* ================= icons ================= */
const I = {
  grid: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17"/>',
  team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
  back: '<path d="M15 18l-6-6 6-6"/>', next: '<path d="M9 6l6 6-6 6"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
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
  img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'
};
const ic = (n, s = 20, w = 1.8) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;
const LOGO = '<span class="lw">proov</span><i>.</i>';
const BYH = (dk) => `<a class="byh ${dk ? 'dk' : ''}" href="https://hostio.ba/" target="_blank" rel="noopener">product by <b>hostio<i>.</i></b></a>`;
const WA = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.6-.1 1.2z"/></svg>';

/* ================= data ================= */
const INDUSTRIES = ['Elektroinstalacije', 'Vodoinstalacije', 'Klima i grijanje', 'Keramika', 'Fasade', 'Građevina', 'Ostalo'];
const STARTER = [
  { k: 'el', ind: ['Elektroinstalacije'], name: 'Elektroinstalacije stana', scope: 'Elektroinstalacije', tasks: [['Razvod kablova', ['Trase kablova vidljive prije zatvaranja']], ['Kutije za prekidače i utičnice', []], ['Montaža razvodne table', ['Tabla sa otvorenim poklopcem', 'Čitljive oznake osigurača']], ['Uzemljenje', ['Spoj i oznaka kabla vidljivi']], ['Utičnice i prekidači', ['Poklopci montirani']], ['Rasvjeta', []], ['Zapisnik mjerenja izolacije', ['Cijeli zapisnik čitljiv', 'Potpis i pečat']]] },
  { k: 'vo', ind: ['Vodoinstalacije', 'Građevina'], name: 'Vodovod i kanalizacija', scope: 'Vodoinstalacije', tasks: [['Razvod hladne i tople vode', ['Cijevi vidljive prije zatvaranja']], ['Odvodi i padovi', []], ['Tlačna proba', ['Manometar čitljiv']], ['Ventili i vodomjer', []], ['Sanitarije', []], ['Zatvaranje šliceva', []]] },
  { k: 'kl', ind: ['Klima i grijanje'], name: 'Ugradnja klima uređaja', scope: 'Klima uređaji', tasks: [['Unutrašnja jedinica', ['Jedinica u libeli']], ['Vanjska jedinica', ['Nosači i vijci vidljivi']], ['Cijevi i izolacija', []], ['Odvod kondenzata', ['Pad odvoda vidljiv']], ['Probni rad i pritisak', ['Manometar čitljiv']], ['Čišćenje i predaja', []]] },
  { k: 'ks', ind: ['Klima i grijanje'], name: 'Servis klime', scope: 'Servis', tasks: [['Stanje prije servisa', []], ['Čišćenje filtera', []], ['Provjera pritiska', ['Manometar čitljiv']], ['Zapisnik o servisu', ['Potpis klijenta']]] },
  { k: 'kp', ind: ['Keramika', 'Građevina'], name: 'Kupatilo, keramika', scope: 'Keramika', tasks: [['Hidroizolacija', ['Uglovi i prodori vidljivi']], ['Podne pločice', []], ['Zidne pločice', []], ['Fugovanje', []], ['Sanitarije i silikon', []]] },
  { k: 'fa', ind: ['Fasade', 'Građevina'], name: 'Fasada', scope: 'Fasada', tasks: [['Skela i zaštita', []], ['Termoizolacija', ['Tiplovi vidljivi']], ['Mrežica i ljepilo', []], ['Završni sloj', []], ['Okapnice i limarija', []], ['Čišćenje i predaja', []]] },
  { k: 'ad', ind: ['Građevina'], name: 'Adaptacija prostora', scope: 'Adaptacija', tasks: [['Stanje prije radova', []], ['Rušenje i demontaža', []], ['Instalacije prije zatvaranja', []], ['Gipsani zidovi', []], ['Glet i krečenje', []], ['Podovi', []], ['Čišćenje i predaja', []]] },
  { k: 'op', ind: ['*'], name: 'Opći radni nalog', scope: 'Opći radovi', tasks: [['Stanje prije rada', []], ['Izvedeni rad', []], ['Čišćenje i predaja', []]] }
];
const DEFAULT_CL = ['Cijeli rad je u kadru', 'Slika je oštra i svijetla'];
const ST = { planned: ['Planirano', 'plan'], in_progress: ['U toku', 'prog'], review: ['Čeka provjeru', 'rev'], rework: ['Dorada', 'rew'], completed: ['Završeno', 'done'] };
const ERR = {
  forbidden: 'Nemaš dozvolu za ovo.', locked: 'Projekat je zaključan.', tasks_missing: 'Svi zadaci moraju imati fotografiju.',
  not_in_review: 'Projekat nije predan na provjeru.', reason_required: 'Upiši šta treba popraviti.', tasks_required: 'Dodaj barem jedan zadatak.',
  bad_template: 'Izaberi šablon.', template_empty: 'Šablon nema zadataka.', photo_missing: 'Fotografija nije stigla. Pokušaj ponovo.',
  email_taken: 'Taj email već ima račun.', weak_password: 'Lozinka mora imati najmanje 8 znakova.', bad_email: 'Email nije ispravan.',
  name_required: 'Upiši naziv.', invalid_link: 'Link više ne važi. Zatraži novi od poslodavca.', bad_token: 'Link nije ispravan.',
  inactive: 'Tvoj pristup je isključen.', 'Invalid login credentials': 'Pogrešan email ili lozinka.', projects_due_check: 'Rok ne može biti prije početka.'
};
const U = m => Object.assign(new Error(m), { user: true });
const errMsg = e => { const m = String((e && (e.message || e.error)) || e || ''); for (const k in ERR) if (m.includes(k)) return ERR[k]; if (/check constraint/i.test(m)) return 'Provjeri unesene podatke.'; if (/fetch|network/i.test(m)) return 'Nema veze s internetom.'; return 'Nešto nije uspjelo. Pokušaj ponovo.'; };

/* ================= state ================= */
const S = { session: null, me: null, org: null, teams: [], members: [], invites: {}, templates: [], projects: [], tasks: [], events: [], queue: [], loaded: false, booting: true };
const ui = { last: null, wiz: null, filter: 'all', ptab: 'active', week: 0, rejecting: null, draft: null, tpl: null, tplKey: null };
let tasksBy = {};
const isMgr = () => !!S.me && (S.me.role === 'owner' || S.me.role === 'manager');
const P = id => S.projects.find(p => p.id === id);
const teamName = id => { const t = S.teams.find(x => x.id === id); return t ? t.name : 'Bez ekipe'; };
const teamOf = id => S.teams.find(x => x.id === id);
const memName = id => { const m = S.members.find(x => x.id === id); return m ? m.name : ''; };
const tasksOf = pid => tasksBy[pid] || [];
const qItem = tid => S.queue.find(q => q.taskId === tid);
const tStatus = t => (t.status !== 'done' && qItem(t.id)) ? 'pending' : t.status;
function prog(p) {
  const g = { done: 0, rej: 0, pend: 0, todo: 0, total: 0 };
  tasksOf(p.id).forEach(t => { g.total++; const s = tStatus(t); if (s === 'done') g.done++; else if (s === 'rejected') g.rej++; else if (s === 'pending') g.pend++; else g.todo++; });
  return g;
}
const isLate = p => p.status !== 'completed' && pd(p.due_date) < today0();
const daysLate = p => { const n = Math.round((today0() - pd(p.due_date)) / DAY); return n + ' ' + pl(n, 'dan', 'dana', 'dana'); };
const pill = p => `<span class="pills"><span class="pill p-${ST[p.status][1]}">${ST[p.status][0]}</span>${isLate(p) && p.status !== 'review' ? '<span class="pill p-late">Kasni</span>' : ''}</span>`;
const SORD = { done: 0, rejected: 1, pending: 2, todo: 3 };
function segs(p) {
  const ts = tasksOf(p.id), g = prog(p);
  return `<div class="seg" role="img" aria-label="${g.done} od ${g.total} zadataka s fotografijom">${ts.map(tStatus).sort((a, b) => SORD[a] - SORD[b]).map(s => `<i class="s-${s}"></i>`).join('')}</div>`;
}
const tone = p => p.status === 'completed' ? 'done' : p.status === 'review' ? 'rev' : (p.status === 'rework' || isLate(p)) ? 'bad' : p.status === 'planned' ? 'plan' : 'prog';

/* ================= photos ================= */
const urls = {}, localUrls = {}, needUrls = new Set();
let urlT;
function photoUrl(path) {
  if (!path) return null;
  if (localUrls[path]) return localUrls[path];
  const c = urls[path];
  if (c && c.exp > Date.now()) return c.u;
  if (!c || c.exp <= Date.now()) { needUrls.add(path); clearTimeout(urlT); urlT = setTimeout(fetchUrls, 20); }
  return null;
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
const img = (path, alt = '', cls = '') => { const u = photoUrl(path); return u ? `<img src="${esc(u)}" alt="${esc(alt)}" class="${cls}" loading="lazy">` : `<span class="shimmer"></span>`; };

/* ================= offline queue (IndexedDB) ================= */
const DB = {
  p: null,
  open() { return this.p || (this.p = new Promise((res, rej) => { const r = indexedDB.open('proov', 1); r.onupgradeneeded = () => r.result.createObjectStore('queue', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); },
  async tx(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('queue', mode); const out = fn(t.objectStore('queue')); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); }); },
  all() { return this.tx('readonly', s => s.getAll()); },
  put(v) { return this.tx('readwrite', s => s.put(v)); },
  del(id) { return this.tx('readwrite', s => s.delete(id)); }
};
async function loadQueue() {
  try { const items = (await DB.all()) || []; S.queue = items.filter(i => S.me && i.orgId === S.me.org_id); S.queue.forEach(i => { if (!localUrls[i.path]) localUrls[i.path] = URL.createObjectURL(i.blob); }); } catch (_) { S.queue = []; }
}
const netErr = e => !navigator.onLine || /fetch|network|timeout|Load failed/i.test(String(e && (e.message || e)));
async function uploadItem(it) {
  const up = await sb.storage.from('photos').upload(it.path, it.blob, { contentType: 'image/jpeg', upsert: false });
  if (up.error && !/exists|duplicate/i.test(up.error.message || '')) throw up.error;
  const r = await sb.rpc('complete_task', { p_task: it.taskId, p_photo_path: it.path });
  if (r.error) throw r.error;
}
let flushing = false;
async function flushQueue() {
  if (flushing || !navigator.onLine || !S.queue.length) return;
  flushing = true; let n = 0;
  try {
    for (const it of [...S.queue]) {
      try { await uploadItem(it); n++; }
      catch (e) { if (netErr(e)) break; toast(`„${it.title}“ nije poslano: ${errMsg(e)}`); }
      await DB.del(it.id).catch(() => {});
      S.queue = S.queue.filter(x => x.id !== it.id);
    }
  } finally { flushing = false; }
  if (n) { toast(`Poslano ${n} ${pl(n, 'fotografija', 'fotografije', 'fotografija')}`); await refresh(); }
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
  if (sum / (w * h) < 45) out.push('Slika je pretamna');
  if (n && s2 / n - (s1 / n) ** 2 < 12) out.push('Slika je možda mutna');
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
    return { blob, src: URL.createObjectURL(blob), issues: quality(c), size: blob.size, orig: file.size };
  } finally { URL.revokeObjectURL(url); }
}

/* ================= data loading ================= */
async function loadMembership() {
  S.me = null; S.org = null; S.loaded = false;
  if (!S.session) return;
  const { data, error } = await sb.from('members').select('*, organizations(*)').eq('user_id', S.session.user.id).eq('active', true).order('created_at');
  if (error) throw error;
  const pref = localStorage.getItem('proov-org');
  const m = (data || []).find(x => x.org_id === pref) || (data || [])[0];
  if (!m) return;
  S.me = m; S.org = m.organizations;
  await loadAll(); await loadQueue(); subscribe(); flushQueue();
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
    isMgr() ? sb.from('member_invites').select('member_id, token').eq('org_id', o) : Promise.resolve({ data: [] })
  ]);
  const bad = r.find(x => x.error); if (bad) throw bad.error;
  S.org = r[0].data; S.teams = r[1].data; S.members = r[2].data;
  S.templates = r[3].data.map(t => Object.assign(t, { template_tasks: (t.template_tasks || []).sort((a, b) => a.position - b.position) }));
  S.projects = r[4].data; S.tasks = r[5].data; S.events = r[6].data;
  S.invites = Object.fromEntries((r[7].data || []).map(i => [i.member_id, i.token]));
  S.me = S.members.find(m => m.id === S.me.id) || S.me;
  tasksBy = {}; S.tasks.forEach(t => { (tasksBy[t.project_id] = tasksBy[t.project_id] || []).push(t); });
  S.loaded = true;
}
async function refresh() { try { await loadAll(); } catch (e) { /* keep old data */ } softRender(); }
let chan, rtT;
function subscribe() {
  if (chan) sb.removeChannel(chan);
  const f = `org_id=eq.${S.me.org_id}`;
  chan = sb.channel('org-' + S.me.org_id);
  ['projects', 'tasks', 'events'].forEach(t => chan.on('postgres_changes', { event: '*', schema: 'public', table: t, filter: f }, () => { clearTimeout(rtT); rtT = setTimeout(refresh, 350); }));
  chan.subscribe();
}
async function fn(body) {
  const { data, error } = await sb.functions.invoke('auth', { body });
  if (error) { let j = null; try { j = await error.context.json(); } catch (_) { /* ignore */ } throw new Error((j && j.error) || error.message); }
  return data;
}
async function rpc(name, args) { const { data, error } = await sb.rpc(name, args); if (error) throw error; return data; }

/* ================= toast & modal ================= */
let toastT;
function toast(msg, href, label) {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = `<span>${esc(msg)}</span>` + (href ? `<a href="${href}">${esc(label)}</a>` : '');
  el.classList.add('show'); clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('show'), href ? 6500 : 3200);
}
const dlg = document.createElement('dialog');
document.body.appendChild(dlg);
let dirty = false;
function modal(html, cls = '') {
  dlg.className = cls; dlg.innerHTML = html;
  if (!dlg.open) dlg.showModal();
  const f = dlg.querySelector('[autofocus],input:not([type=hidden]):not([type=checkbox]),textarea');
  if (f) setTimeout(() => f.focus(), 40);
}
const closeModal = () => { if (dlg.open) dlg.close(); };
dlg.addEventListener('close', () => { dlg.innerHTML = ''; if (dirty) render(); });
dlg.addEventListener('click', e => { if (e.target === dlg) closeModal(); });
function softRender() {
  const a = document.activeElement;
  if (dlg.open || (a && app.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) { dirty = true; return; }
  render();
}
function busy(form, on) {
  const b = form && form.querySelector('[type=submit]');
  if (!b) return;
  if (on) { b.dataset.t = b.innerHTML; b.disabled = true; b.innerHTML = '<span class="spin" style="width:18px;height:18px;border-width:2px;border-top-color:currentColor"></span>'; }
  else if (b.dataset.t) { b.disabled = false; b.innerHTML = b.dataset.t; }
}
const setErr = (form, msg) => { const e = form.querySelector('.err'); if (e) e.textContent = msg || ''; };

/* ================= public pages ================= */
function landing() {
  const tasks = ['Razvod kablova', 'Montaža razvodne table', 'Zapisnik mjerenja'];
  return `<div class="pub">
  <header class="pub-top"><a class="logo" href="#/">${LOGO}</a><a class="btn btn-o" href="#/prijava">Prijava</a></header>
  <main class="hero">
    <div>
      <h1>Posao je gotov kad postoji dokaz.</h1>
      <p class="lead">Projekti, raspored i foto-dokaz za terenske ekipe. Projekat se ne može zatvoriti dok svaki zadatak nema fotografiju.</p>
      <div class="acts"><a class="btn btn-p btn-lg" href="#/start">Registruj firmu</a><a class="btn btn-q btn-lg" href="#/prijava">Imam račun</a></div>
    </div>
    <div class="demo" aria-hidden="true">
      <div class="sb"><div><div class="dt">Stan 7, elektroinstalacije</div><div style="color:#8FA398;font-size:14px;margin-top:2px">Ekipa A</div></div><div class="dt" id="dcnt" style="color:var(--green-b)">5/8</div></div>
      <div class="seg" id="dseg">${Array.from({ length: 8 }, (_, i) => `<i class="${i < 5 ? 'on' : ''}"></i>`).join('')}</div>
      <div class="dl">${tasks.map(t => `<div class="di"><span class="ck">${ic('check', 14, 3)}</span>${t}</div>`).join('')}</div>
      <div class="lockb" id="dlock">${ic('lock', 18, 2)} Završi projekat</div>
    </div>
  </main>
  <footer class="pub-foot"><span>Proov</span>${BYH()}</footer></div>`;
}
let demoT;
function runDemo() {
  clearTimeout(demoT);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let n = 5;
  const step = () => {
    const seg = document.getElementById('dseg'); if (!seg) return;
    if (n < 8) {
      seg.children[n].classList.add('on'); document.querySelectorAll('.demo .di')[n - 5].classList.add('on');
      n++; document.getElementById('dcnt').textContent = n + '/8';
      if (n === 8) { const l = document.getElementById('dlock'); l.classList.add('go'); l.innerHTML = ic('check', 18, 2.6) + ' Predaj projekat'; }
      demoT = setTimeout(step, 900);
    }
  };
  demoT = setTimeout(step, 1100);
}
function sideHtml(cur) {
  const steps = ['Tvoj račun', 'Firma', 'Ekipe', 'Šabloni'];
  return `<aside class="side"><a class="logo dk" href="#/">${LOGO}</a>
    ${cur ? `<ol class="steps">${steps.map((s, i) => `<li class="${i + 1 < cur ? 'done' : i + 1 === cur ? 'cur' : ''}"><span class="n">${i + 1 < cur ? ic('check', 14, 3) : i + 1}</span>${s}</li>`).join('')}</ol>` : ''}
    <div class="grow"></div><p class="quote">Posao je gotov kad postoji dokaz.</p>${BYH(true)}</aside>`;
}
function login() {
  return `<div class="split">${sideHtml(0)}<div class="formwrap"><form class="form" data-form="login" novalidate>
    <a class="logo mlogo" href="#/">${LOGO}</a>
    <h1>Prijava</h1>
    <div class="fld"><label for="le">Email</label><input id="le" name="email" type="email" autocomplete="email" required></div>
    <div class="fld"><label for="lp">Lozinka</label><input id="lp" name="password" type="password" autocomplete="current-password" required></div>
    <div class="err" role="alert"></div>
    <button class="btn btn-p btn-lg btn-w" type="submit">Prijavi se</button>
    <p class="foot">Nemaš račun? <a href="#/start">Registruj firmu</a></p>
    <p class="hint" style="text-align:center">Radnici se prijavljuju preko linka koji dobiju od poslodavca.</p>
  </form></div></div>`;
}
function wizard() {
  const w = ui.wiz, st = w.step;
  const ms = `<div class="mstep" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div>`;
  let b;
  if (st === 1) b = `<h1>Registruj firmu</h1>
    <div class="fld"><label for="w1n">Ime i prezime</label><input id="w1n" name="name" autocomplete="name" required value="${esc(w.name || '')}"></div>
    <div class="fld"><label for="w1e">Email</label><input id="w1e" name="email" type="email" autocomplete="email" required value="${esc(w.email || '')}"></div>
    <div class="fld"><label for="w1p">Lozinka</label><input id="w1p" name="password" type="password" autocomplete="new-password" minlength="8" required><span class="hint">Najmanje 8 znakova</span></div>
    <div class="err" role="alert"></div>
    <button class="btn btn-p btn-lg btn-w" type="submit">Nastavi</button>
    <p class="foot">Već imaš račun? <a href="#/prijava">Prijavi se</a></p>`;
  else if (st === 2) b = `<h1>Tvoja firma</h1>
    <div class="fld"><label for="w2n">Naziv firme</label><input id="w2n" name="org" autocomplete="organization" required value="${esc(w.org || '')}"></div>
    <div class="fld"><span class="lbl" id="indl">Djelatnost</span><div class="chips" role="group" aria-labelledby="indl">${INDUSTRIES.map(i => `<button type="button" class="chip" data-act="ind" data-v="${esc(i)}" aria-pressed="${w.industry === i}">${esc(i)}</button>`).join('')}</div></div>
    <div class="fld"><label for="w2c">Grad</label><input id="w2c" name="city" autocomplete="address-level2" value="${esc(w.city || '')}"></div>
    <div class="err" role="alert"></div>
    <button class="btn btn-p btn-lg btn-w" type="submit">Nastavi</button>`;
  else if (st === 3) b = `<h1>Ekipe</h1><p class="sub">Radnici vide samo projekte svoje ekipe.</p>
    <div class="stack" style="gap:10px">${w.teams.map((t, i) => `<div class="trow"><input class="inp" aria-label="Naziv ekipe ${i + 1}" data-b="wiz.teams.${i}.name" value="${esc(t.name)}" placeholder="Naziv ekipe"><label class="tg"><input type="checkbox" data-b="wiz.teams.${i}.sub" ${t.sub ? 'checked' : ''}> Podizvođač</label>${w.teams.length > 1 ? `<button type="button" class="ibtn" data-act="wteam-del" data-i="${i}" aria-label="Ukloni ekipu">${ic('x', 18)}</button>` : ''}</div>`).join('')}</div>
    <button type="button" class="addt" data-act="wteam-add">${ic('plus', 18, 2)} Dodaj ekipu</button>
    <div class="err" role="alert"></div>
    <button class="btn btn-p btn-lg btn-w" type="submit">Nastavi</button>`;
  else {
    const match = s => s.ind.includes(w.industry) || s.ind.includes('*');
    const list = STARTER.slice().sort((a, b) => match(b) - match(a));
    if (!w.picks) w.picks = list.filter(match).map(s => s.k);
    b = `<h1>Šabloni zadataka</h1><p class="sub">Svaki zadatak traži fotografiju. Šablone kasnije možeš mijenjati.</p>
      <div class="tplpick">${list.map(s => `<label class="tpc"><input type="checkbox" data-act="pick" value="${s.k}" ${w.picks.includes(s.k) ? 'checked' : ''}><span class="grow"><b>${esc(s.name)}</b><span class="xs mut">${s.tasks.length} zadataka: ${esc(s.tasks.slice(0, 3).map(t => t[0]).join(', '))}…</span></span></label>`).join('')}</div>
      <div class="err" role="alert"></div>
      <button class="btn btn-g btn-lg btn-w" type="submit">${ic('check', 20, 2.4)} Otvori Proov</button>`;
  }
  return `<div class="split">${sideHtml(st)}<div class="formwrap"><form class="form" data-form="wiz" novalidate><a class="logo mlogo" href="#/">${LOGO}</a>${ms}${b}</form></div></div>`;
}
function noAccess() {
  return `<div class="split">${sideHtml(0)}<div class="formwrap"><div class="form"><a class="logo mlogo" href="#/">${LOGO}</a>
    <h1>Nemaš pristup</h1><p class="sub">Ovaj račun nije član nijedne firme.</p>
    <a class="btn btn-p btn-lg btn-w" href="#/start">Registruj firmu</a><button class="btn btn-o btn-lg btn-w" data-act="logout">Odjavi se</button></div></div></div>`;
}
const loadingView = (t = '') => `<div class="loading"><span class="logo">${LOGO}</span><span class="spin"></span>${t ? `<span>${esc(t)}</span>` : ''}</div>`;

/* ================= manager shell ================= */
const NAV = [['', 'Pregled', 'grid'], ['projekti', 'Projekti', 'folder'], ['kalendar', 'Kalendar', 'cal'], ['sabloni', 'Šabloni', 'list'], ['tim', 'Tim', 'team']];
function shell({ active, title, sub, body, actions, mact }) {
  const rc = S.projects.filter(p => p.status === 'review').length;
  const nav = NAV.map(([k, l, i]) => `<a href="#/${k}" title="${l}" ${k === active ? 'aria-current="page"' : ''}>${ic(i)}<span class="rl">${l}</span>${k === '' && rc ? `<span class="badge rl">${rc}</span>` : ''}</a>`).join('');
  const tabs = NAV.map(([k, l, i]) => `<a href="#/${k}" ${k === active ? 'aria-current="page"' : ''}>${ic(i, 22)}<span>${l}</span>${k === '' && rc ? `<em>${rc}</em>` : ''}</a>`).join('');
  return `<div class="shell">
  <aside class="rail"><a class="logo" href="#/" aria-label="Proov">${LOGO}</a><nav class="nav" aria-label="Glavni meni">${nav}</nav>
    <a class="orgb" href="#/postavke" title="Postavke" ${active === 'postavke' ? 'aria-current="page"' : ''}><span class="av">${esc(initials(S.org.name))}</span><span class="grow rl"><span class="on" style="display:block">${esc(S.org.name)}</span><span class="xs mut">${esc(S.me.name)}</span></span></a></aside>
  <main class="main">
    <div class="mtop"><h1>${esc(title)}</h1><div class="acts">${mact || ''}<a class="av" href="#/postavke" aria-label="Postavke" style="text-decoration:none">${esc(initials(S.org.name))}</a></div></div>
    <div class="head only-d"><div>${sub ? `<div class="dt">${sub}</div>` : ''}<h1>${esc(title)}</h1></div>${actions ? `<div class="acts">${actions}</div>` : ''}</div>
    ${body}
    <nav class="tabbar" aria-label="Glavni meni">${tabs}</nav>
  </main></div>`;
}
const newBtn = (cls = 'btn btn-p') => `<button class="${cls}" type="button" data-act="new-project">${ic('plus', 18, 2.2)} Novi projekat</button>`;
const newIco = () => `<button class="ibtn" type="button" data-act="new-project" aria-label="Novi projekat" style="background:var(--forest);color:#fff;border-color:var(--forest)">${ic('plus', 20, 2.2)}</button>`;

/* ---------- dashboard ---------- */
function setupCard() {
  const tpl = S.templates.length > 0, wk = S.members.some(m => m.role === 'worker'), pr = S.projects.length > 0;
  if (tpl && wk && pr) return '';
  const item = (ok, label, btn) => `<li class="${ok ? 'dn' : ''}"><span class="grow">${label}</span>${ok ? '' : btn}</li>`;
  return `<section class="card setup"><div class="stack" style="gap:8px"><h2>Postavi Proov</h2><p class="mut">Tri koraka i ekipa može na teren.</p></div>
    <ol class="sl">${item(tpl, 'Napravi šablon zadataka', '<a class="btn btn-o btn-s" href="#/sabloni/novi">Napravi</a>')}
    ${item(wk, 'Dodaj radnike', '<button class="btn btn-o btn-s" type="button" data-act="add-member">Dodaj</button>')}
    ${item(pr, 'Pokreni prvi projekat', '<button class="btn btn-p btn-s" type="button" data-act="new-project">Pokreni</button>')}</ol></section>`;
}
function kpis() {
  const act = S.projects.filter(p => p.status !== 'completed'), rev = S.projects.filter(p => p.status === 'review'), late = act.filter(isLate);
  const ws = weekStart(0);
  const done = S.projects.filter(p => p.status === 'completed' && p.approved_at && new Date(p.approved_at) >= ws).length;
  const oldest = rev.map(p => p.submitted_at).sort()[0];
  const k = (l, v, s, cls = '') => `<div class="kpi"><div class="l">${l}</div><div class="v ${cls}">${v}</div><div class="s">${esc(s)}</div></div>`;
  return `<div class="card kpis">${k('Aktivni projekti', act.length, act.filter(p => p.status === 'in_progress').length + ' u toku')}
    ${k('Čeka provjeru', rev.length, oldest ? 'najduže ' + dur(oldest) : 'ništa ne čeka', rev.length ? 't-amber' : '')}
    ${k('Kasni', late.length, late.length ? late.map(p => p.name).join(', ') : 'sve u roku', late.length ? 't-red' : '')}
    ${k('Završeno ove sedmice', done, 'sa foto-dokazom', 't-green')}</div>`;
}
function attCard(p) {
  const g = prog(p), ts = tasksOf(p.id).filter(t => t.photo_path);
  if (p.status === 'review') {
    const th = ts.slice(0, 3).map(t => `<span>${img(t.photo_path)}</span>`).join('') + (ts.length > 3 ? `<span class="more">+${ts.length - 3}</span>` : '');
    const oldH = (Date.now() - new Date(p.submitted_at)) > 4 * 36e5;
    return `<div class="card att"><div class="sb"><span class="pill p-rev">Čeka provjeru</span><span class="xs ${oldH ? 't-amber b6' : 'mut'}">${fDT(p.submitted_at)}</span></div>
      <div><div class="t">${esc(p.name)}</div><div class="xs mut">${esc(teamName(p.team_id))}${p.address ? ', ' + esc(p.address) : ''}</div></div>
      <div class="thumbs">${th}</div>
      <div class="acts"><a class="btn btn-p grow" href="#/projekti/${p.id}">Pregledaj ${g.total} ${pl(g.total, 'dokaz', 'dokaza', 'dokaza')}</a></div></div>`;
  }
  return `<div class="card att late"><div class="sb"><span class="pill p-late">Kasni ${daysLate(p)}</span><span class="xs mut">rok ${fDay(p.due_date)}</span></div>
    <div><div class="t">${esc(p.name)}</div><div class="xs mut">${esc(teamName(p.team_id))}</div></div>
    <div class="segl">${segs(p)}<span class="cnt">${g.done}/${g.total}</span></div>
    <div class="acts"><a class="btn btn-o grow" href="#/projekti/${p.id}">Otvori</a><button class="btn btn-o" type="button" data-act="extend" data-p="${p.id}">+3 dana</button></div></div>`;
}
function attention() {
  const rev = S.projects.filter(p => p.status === 'review').sort((a, b) => a.submitted_at.localeCompare(b.submitted_at));
  const late = S.projects.filter(p => isLate(p) && p.status !== 'review');
  if (!rev.length && !late.length) return '';
  return `<section class="stack"><h2 style="font-size:18px">Treba tvoju odluku</h2><div class="g3">${rev.concat(late).map(attCard).join('')}</div></section>`;
}
function projTable(list) {
  if (!list.length) return `<div class="empty"><div class="eico">${ic('folder', 24)}</div><h3>Nema projekata</h3>${isMgr() ? newBtn() : ''}</div>`;
  const rows = list.map(p => { const g = prog(p); return `<tr class="click" data-href="#/projekti/${p.id}"><td><a class="nm" href="#/projekti/${p.id}">${esc(p.name)}</a>${p.address ? `<div class="sub">${esc(p.address)}</div>` : ''}</td><td class="c2">${esc(teamName(p.team_id))}</td><td style="width:240px"><div class="segl">${segs(p)}<span class="cnt">${g.done}/${g.total}</span></div></td><td class="tn ${isLate(p) ? 't-red b6' : 'c2'}">${fDay(p.due_date)}</td><td>${pill(p)}</td></tr>`; }).join('');
  const cards = list.map(p => { const g = prog(p); return `<a class="pc" href="#/projekti/${p.id}"><div class="sb"><span class="nm">${esc(p.name)}</span>${pill(p)}</div><div class="segl">${segs(p)}<span class="cnt">${g.done}/${g.total}</span></div><div class="sb xs mut"><span>${esc(teamName(p.team_id))}</span><span class="${isLate(p) ? 't-red b6' : ''}">rok ${fDay(p.due_date)}</span></div></a>`; }).join('');
  return `<table class="tb rsp"><thead><tr><th>Projekat</th><th>Ekipa</th><th>Foto-dokazi</th><th>Rok</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table><div class="cards">${cards}</div>`;
}
function activity(n) {
  const ev = S.events.slice(0, n);
  return `<section class="card sec"><div class="sech"><h2>Aktivnost</h2></div>${ev.length ? ev.map(e => { const p = e.project_id && P(e.project_id); const who = memName(e.member_id); const txt = (e.kind === 'photo' || e.kind === 'submit') ? e.text : (who && e.kind !== 'reject' ? who + ': ' : '') + e.text; return `${p ? `<a class="li" href="#/projekti/${p.id}">` : '<div class="li">'}<span class="dot d-${e.kind}"></span><div class="grow"><div class="sm">${esc(txt)}</div><div class="xs mut">${p ? esc(p.name) + ', ' : ''}${fDT(e.created_at)}</div></div>${p ? '</a>' : '</div>'}`; }).join('') : '<p class="mut sm">Još nema aktivnosti.</p>'}</section>`;
}
function dashboard() {
  const act = S.projects.filter(p => p.status !== 'completed');
  const has = S.projects.length > 0;
  const body = setupCard() + (has ? kpis() + attention() + `<section class="card sec"><div class="sech"><h2>Projekti u toku</h2><a class="lnk sm" href="#/projekti">Svi</a></div>${projTable(act)}</section><div class="two">${calendar(true)}${activity(7)}</div>` : '');
  return shell({ active: '', title: 'Pregled', sub: longDate(new Date()), body, actions: newBtn(), mact: newIco() });
}

/* ---------- projects ---------- */
function projectsPage() {
  const groups = { active: S.projects.filter(p => p.status !== 'completed' && p.status !== 'review'), review: S.projects.filter(p => p.status === 'review'), done: S.projects.filter(p => p.status === 'completed').sort((a, b) => (b.approved_at || '').localeCompare(a.approved_at || '')) };
  const t = ui.ptab;
  const tab = (k, l) => `<button type="button" data-act="ptab" data-v="${k}" aria-pressed="${t === k}">${l} ${groups[k].length}</button>`;
  const body = `<div class="tabs" role="group" aria-label="Filter">${tab('active', 'Aktivni')}${tab('review', 'Na provjeri')}${tab('done', 'Završeni')}</div><section class="card sec">${projTable(groups[t])}</section>`;
  return shell({ active: 'projekti', title: 'Projekti', body, actions: newBtn(), mact: newIco() });
}
function projectPage(id) {
  const p = P(id);
  if (!p) return shell({ active: 'projekti', title: 'Projekat', body: `<div class="card empty"><h3>Projekat nije pronađen</h3><a class="btn btn-o" href="#/projekti">Nazad na projekte</a></div>` });
  const g = prog(p), ts = tasksOf(p.id);
  const canApprove = p.status === 'review' && g.done === g.total;
  let actions = '';
  if (p.status === 'completed') actions = `<a class="btn btn-g" href="#/izvjestaj/${p.id}">${ic('file', 18)} PDF izvještaj</a>`;
  else {
    actions = `<button class="btn btn-q" type="button" data-act="edit-project" data-p="${p.id}">${ic('edit', 18)} Uredi</button>`;
    if (p.status === 'review') actions += `<button class="btn btn-g" type="button" data-act="approve" data-p="${p.id}" ${canApprove ? '' : 'disabled'}>${ic('check', 18, 2.4)} Odobri projekat</button>`;
  }
  const st = [['Kreirano', p.created_at], ['Početak rada', p.started_at], ['Predano', p.submitted_at], ['Odobreno', p.approved_at]];
  let banner = '';
  if (p.status === 'review') banner = `<div class="banner b-amber">${ic('cam')}<span>Predano ${fDT(p.submitted_at)}. Pregledaj fotografije i odobri, ili vrati zadatak na doradu.</span></div>`;
  else if (p.status === 'rework') banner = `<div class="banner b-red">${ic('cam')}<span>${g.rej} ${pl(g.rej, 'zadatak čeka', 'zadatka čekaju', 'zadataka čeka')} doradu.</span></div>`;
  else if (p.status === 'completed') banner = `<div class="banner b-green">${ic('check', 20, 2.4)}<span>Odobreno ${fDT(p.approved_at)}${p.approved_by ? ', ' + esc(memName(p.approved_by)) : ''}.</span></div>`;
  const canRej = isMgr() && ['review', 'in_progress', 'rework'].includes(p.status);
  const cards = ts.map((t, i) => {
    const s = t.status;
    const pic = t.photo_path ? `<button type="button" class="photo" data-act="zoom" data-t="${t.id}" aria-label="Uvećaj: ${esc(t.title)}">${img(t.photo_path)}</button>` : `<div class="photo none">${ic('cam', 22)}<span>Čeka fotografiju</span></div>`;
    const lab = { done: ['Dokaz', 'p-done'], rejected: ['Dorada', 'p-rew'], todo: ['Čeka', 'p-plan'] }[s];
    const form = ui.rejecting === t.id ? `<form class="rejf" data-form="reject" data-t="${t.id}"><label class="lbl" for="rr">Šta treba popraviti?</label><textarea id="rr" class="inp" name="reason" required placeholder="Npr. slikaj izbliza, ne vidi se spoj"></textarea><div class="err" role="alert"></div><div class="acts"><button class="btn btn-r btn-s" type="submit">Vrati na doradu</button><button class="btn btn-q btn-s" type="button" data-act="rej-cancel">Odustani</button></div></form>` : '';
    return `<div class="card tc ${s === 'rejected' ? 'rj' : ''}">${pic}<div class="tcb"><div class="sb"><span class="nm">${i + 1}. ${esc(t.title)}</span><span class="pill ${lab[1]}">${lab[0]}</span></div>
      ${t.done_at ? `<div class="xs mut">${t.done_by ? esc(memName(t.done_by)) + ', ' : ''}${fDT(t.done_at)}</div>` : ''}
      ${s === 'rejected' && t.reject_reason ? `<div class="sm t-red">${esc(t.reject_reason)}</div>` : ''}
      ${canRej && s === 'done' && ui.rejecting !== t.id ? `<button class="btn btn-o btn-s" type="button" data-act="rej" data-t="${t.id}">Vrati na doradu</button>` : ''}${form}</div></div>`;
  }).join('');
  const body = `<a class="back" href="#/projekti">${ic('back', 16, 2.2)} Projekti</a>
    <section class="card sec ph">
      <div class="sb"><div class="meta"><span>${ic('team', 16)}${esc(teamName(p.team_id))}</span>${p.address ? `<span>${ic('pin', 16)}${esc(p.address)}</span>` : ''}<span class="${isLate(p) ? 't-red b6' : ''}">${ic('clock', 16)}Rok ${fDay(p.due_date)}${isLate(p) ? ', kasni ' + daysLate(p) : ''}</span></div>${pill(p)}</div>
      <div class="segl big">${segs(p)}<span class="cnt">${g.done}/${g.total}</span></div>
      <dl class="stamps">${st.map(([l, v]) => `<div><dt>${l}</dt><dd>${v ? fDT(v) : '—'}</dd></div>`).join('')}<div><dt>Šablon</dt><dd>${esc((S.templates.find(x => x.id === p.template_id) || {}).name || p.scope || '—')}</dd></div></dl>
    </section>
    ${banner}
    ${p.status !== 'completed' ? `<div class="only-m acts">${actions.replace(/btn btn-q/, 'btn btn-o')}</div>` : `<div class="only-m">${actions.replace('class="btn btn-g"', 'class="btn btn-g btn-w"')}</div>`}
    <div class="tg2">${cards}</div>`;
  return shell({ active: 'projekti', title: p.name, sub: esc(p.scope || ''), body, actions });
}
function projectForm(p) {
  const edit = !!p, t = new Date();
  if (!edit && !S.templates.length) return `<div class="dlg"><h2>Novi projekat</h2><p class="mut">Projekat se pravi iz šablona zadataka. Napravi prvi šablon.</p><div class="acts"><button class="btn btn-q" type="button" data-act="close">Zatvori</button><a class="btn btn-p" href="#/sabloni/novi" data-act="close-go">Napravi šablon</a></div></div>`;
  return `<form class="dlg" data-form="${edit ? 'edit-project' : 'new-project'}" ${edit ? `data-p="${p.id}"` : ''} novalidate>
    <h2>${edit ? 'Uredi projekat' : 'Novi projekat'}</h2>
    <div class="fld"><label for="pn">Naziv</label><input id="pn" name="name" required value="${edit ? esc(p.name) : ''}" placeholder="Npr. Stan 7, Ilidža"></div>
    <div class="fld"><label for="pa">Adresa</label><input id="pa" name="address" value="${edit ? esc(p.address || '') : ''}"></div>
    ${edit ? '' : `<div class="fld"><label for="pt">Šablon</label><select id="pt" name="template">${S.templates.map(x => `<option value="${x.id}">${esc(x.name)} (${x.template_tasks.length})</option>`).join('')}</select></div>`}
    <div class="fld"><label for="pe">Ekipa</label><select id="pe" name="team"><option value="">Bez ekipe</option>${S.teams.map(x => `<option value="${x.id}" ${edit && p.team_id === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
    <div class="f2"><div class="fld"><label for="ps">Početak</label><input id="ps" name="start" type="date" required value="${edit ? p.start_date : isoD(t)}"></div><div class="fld"><label for="pd">Rok</label><input id="pd" name="due" type="date" required value="${edit ? p.due_date : isoD(addD(t, 5))}"></div></div>
    <div class="err" role="alert"></div>
    <div class="acts">${edit ? `<button class="btn btn-d" type="button" data-act="del-project" data-p="${p.id}" style="margin-right:auto">${ic('trash', 18)} Obriši</button>` : ''}<button class="btn btn-q" type="button" data-act="close">Odustani</button><button class="btn btn-p" type="submit">${edit ? 'Sačuvaj' : 'Napravi projekat'}</button></div>
  </form>`;
}

/* ---------- calendar ---------- */
function weekStart(off) { const d = today0(); return addD(d, -((d.getDay() + 6) % 7) + off * 7); }
function calendar(compact) {
  const ws = weekStart(compact ? 0 : ui.week), days = [0, 1, 2, 3, 4].map(i => addD(ws, i)), we = addD(ws, 4), t0 = today0();
  const idx = d => Math.round((d - ws) / DAY);
  const vis = S.projects.filter(p => p.status !== 'completed' && pd(p.start_date) <= we && (pd(p.due_date) >= ws || (isLate(p) && t0 >= ws)));
  const rows = S.teams.map(t => ({ id: t.id, name: t.name, sub: t.kind === 'subcontractor' }));
  if (vis.some(p => !p.team_id)) rows.push({ id: null, name: 'Bez ekipe' });
  let r = 2, cells = days.map((d, i) => `<div class="dh ${sameDay(d, t0) ? 'td' : ''}" style="grid-row:1;grid-column:${i + 2}">${sameDay(d, t0) ? `<span>${DN[d.getDay()]} ${d.getDate()}.</span>` : `${DN[d.getDay()]} ${d.getDate()}.`}</div>`).join('');
  for (const row of rows) {
    const ps = vis.filter(p => (p.team_id || null) === row.id).sort((a, b) => a.start_date.localeCompare(b.start_date));
    const lanes = [];
    const placed = ps.map(p => {
      const s = Math.max(0, idx(pd(p.start_date)));
      const endD = isLate(p) ? (t0 > we ? we : (t0 < pd(p.due_date) ? pd(p.due_date) : t0)) : pd(p.due_date);
      const e = Math.max(s, Math.min(4, idx(endD)));
      let li = lanes.findIndex(x => x < s); if (li < 0) { li = lanes.length; lanes.push(e); } else lanes[li] = e;
      return { p, s, e, li };
    });
    const n = Math.max(1, lanes.length);
    cells += `<div class="tm" style="grid-row:${r}/span ${n};grid-column:1">${esc(row.name)}${row.sub ? '<div class="xs mut" style="font-weight:400">podizvođač</div>' : ''}</div>`;
    placed.forEach(x => {
      const ov = placed.find(y => y !== x && y.s <= x.e && x.s <= y.e);
      const g = prog(x.p);
      cells += `<a class="blk k-${tone(x.p)} ${ov ? 'ovl' : ''}" href="#/projekti/${x.p.id}" style="grid-row:${r + x.li};grid-column:${x.s + 2}/span ${x.e - x.s + 1}" title="${esc(x.p.name)}"><b>${esc(x.p.name)}</b>${ov ? 'Preklapanje termina' : x.p.status === 'review' ? 'Čeka provjeru' : `${g.done}/${g.total}${isLate(x.p) ? ', kasni' : ''}`}</a>`;
    });
    if (!placed.length) cells += `<div class="blk free" style="grid-row:${r};grid-column:2/span 5">Slobodno</div>`;
    r += n;
  }
  const agDays = days.map(d => ({ d, ps: vis.filter(p => pd(p.start_date) <= d && (pd(p.due_date) >= d || (isLate(p) && sameDay(d, t0)))) })).filter(x => x.ps.length);
  const agenda = agDays.length ? agDays.map(({ d, ps }) => {
    return `<div class="agd"><h3 class="${sameDay(d, t0) ? 'td' : ''}">${DL[d.getDay()]}, ${d.getDate()}. ${MN[d.getMonth()]}</h3>${ps.length ? ps.map(p => `<a class="li" href="#/projekti/${p.id}"><span class="dot d-${tone(p)}"></span><span class="grow"><span class="nm b6">${esc(p.name)}</span><span class="xs mut" style="display:block">${esc(teamName(p.team_id))}</span></span>${pill(p)}</a>`).join('') : ''}</div>`;
  }).join('') : '<p class="sm mut">Ove sedmice nema planiranih radova.</p>';
  const nav = compact ? `<a class="lnk sm" href="#/kalendar">Kalendar</a>` : `<div class="wnav"><button class="ibtn" type="button" data-act="week" data-d="-1" aria-label="Prethodna sedmica">${ic('back', 18, 2)}</button><button class="btn btn-o btn-s" type="button" data-act="week" data-d="0">Danas</button><button class="ibtn" type="button" data-act="week" data-d="1" aria-label="Sljedeća sedmica">${ic('next', 18, 2)}</button></div>`;
  const title = `${days[0].getDate()}. ${days[0].getMonth() !== days[4].getMonth() ? MN[days[0].getMonth()] + ' ' : ''}do ${days[4].getDate()}. ${MN[days[4].getMonth()]}`;
  return `<section class="card sec"><div class="sech"><h2>${compact ? 'Ova sedmica' : title}</h2>${nav}</div>
    ${rows.length ? `<div class="calw"><div class="ox"><div class="cal">${cells}</div></div></div><div class="agenda">${agenda}</div>` : `<div class="empty"><h3>Nema ekipa</h3><a class="btn btn-o" href="#/tim">Dodaj ekipu</a></div>`}</section>`;
}
const calendarPage = () => shell({ active: 'kalendar', title: 'Kalendar', body: calendar(false), actions: newBtn(), mact: newIco() });

/* ---------- templates ---------- */
function templatesPage() {
  const body = S.templates.length ? `<div class="g3">${S.templates.map(t => `<a class="card tplc" href="#/sabloni/${t.id}"><div><h3>${esc(t.name)}</h3><div class="xs mut">${t.template_tasks.length} ${pl(t.template_tasks.length, 'zadatak', 'zadatka', 'zadataka')}${t.scope ? ', ' + esc(t.scope) : ''}</div></div><ol>${t.template_tasks.slice(0, 4).map(x => `<li>${esc(x.title)}</li>`).join('')}</ol>${t.template_tasks.length > 4 ? `<span class="more">i još ${t.template_tasks.length - 4}</span>` : ''}</a>`).join('')}</div>`
    : `<div class="card empty"><div class="eico">${ic('list', 24)}</div><h3>Nema šablona</h3><p>Šablon je lista zadataka koja se kopira u svaki novi projekat.</p><a class="btn btn-p" href="#/sabloni/novi">Napravi šablon</a></div>`;
  return shell({ active: 'sabloni', title: 'Šabloni', body, actions: `<a class="btn btn-p" href="#/sabloni/novi">${ic('plus', 18, 2.2)} Novi šablon</a>`, mact: `<a class="ibtn" href="#/sabloni/novi" aria-label="Novi šablon" style="background:var(--forest);color:#fff;border-color:var(--forest)">${ic('plus', 20, 2.2)}</a>` });
}
function templateEditor(id) {
  const key = id || 'novi';
  if (ui.tplKey !== key) {
    const t = id && S.templates.find(x => x.id === id);
    ui.tpl = t ? { id: t.id, name: t.name, scope: t.scope || '', tasks: t.template_tasks.map(x => ({ title: x.title, cl: (x.checklist || []).join('\n') })) } : { id: null, name: '', scope: '', tasks: [{ title: '', cl: '' }] };
    ui.tplKey = key;
  }
  const T = ui.tpl;
  if (id && !S.templates.find(x => x.id === id)) return shell({ active: 'sabloni', title: 'Šablon', body: `<div class="card empty"><h3>Šablon nije pronađen</h3><a class="btn btn-o" href="#/sabloni">Nazad</a></div>` });
  const rows = T.tasks.map((t, i) => `<div class="tet"><span class="num">${i + 1}</span><div>
      <input class="inp" aria-label="Zadatak ${i + 1}" data-b="tpl.tasks.${i}.title" value="${esc(t.title)}" placeholder="Npr. Montaža razvodne table">
      <details ${t.cl ? 'open' : ''}><summary>${ic('cam', 15)} Šta slika mora pokazati${t.cl ? ` (${t.cl.split('\n').filter(Boolean).length})` : ''}</summary><textarea class="inp" aria-label="Šta slika mora pokazati, zadatak ${i + 1}" data-b="tpl.tasks.${i}.cl" placeholder="Jedna stavka po redu">${esc(t.cl)}</textarea></details></div>
      <div class="ctl"><button type="button" data-act="tmove" data-i="${i}" data-d="-1" aria-label="Pomjeri gore" ${i === 0 ? 'disabled' : ''}>${ic('up', 18, 2)}</button><button type="button" data-act="tmove" data-i="${i}" data-d="1" aria-label="Pomjeri dole" ${i === T.tasks.length - 1 ? 'disabled' : ''}>${ic('down', 18, 2)}</button><button type="button" data-act="tdel" data-i="${i}" aria-label="Obriši zadatak" ${T.tasks.length === 1 ? 'disabled' : ''}>${ic('trash', 18)}</button></div></div>`).join('');
  const body = `<a class="back" href="#/sabloni">${ic('back', 16, 2.2)} Šabloni</a>
    <form class="stack" data-form="tpl" novalidate style="gap:18px">
      <section class="card sec"><div class="f2"><div class="fld"><label for="tn">Naziv šablona</label><input id="tn" data-b="tpl.name" value="${esc(T.name)}" placeholder="Npr. Kupatilo, keramika" required></div><div class="fld"><label for="ts">Vrsta radova</label><input id="ts" data-b="tpl.scope" value="${esc(T.scope)}" placeholder="Npr. Keramika"></div></div></section>
      <div class="sb" style="align-items:center"><h2 style="font-size:18px">Zadaci</h2><span class="xs mut">${T.tasks.length} ${pl(T.tasks.length, 'zadatak', 'zadatka', 'zadataka')}, svaki traži fotografiju</span></div>
      <div class="ted">${rows}<button type="button" class="addt" data-act="tadd">${ic('plus', 18, 2)} Dodaj zadatak</button></div>
      <div class="err" role="alert"></div>
      <div class="savebar">${T.id ? `<button class="btn btn-d" type="button" data-act="tpl-del" style="margin-right:auto">${ic('trash', 18)} Obriši</button>` : ''}<a class="btn btn-q" href="#/sabloni">Odustani</a><button class="btn btn-p" type="submit">Sačuvaj šablon</button></div>
    </form>`;
  return shell({ active: 'sabloni', title: T.id ? 'Uredi šablon' : 'Novi šablon', body });
}

/* ---------- team ---------- */
function teamPage() {
  const mrow = m => {
    const owner = m.role === 'owner';
    const st = m.user_id ? '<span class="st on">Prijavljen</span>' : '<span class="st">Nije se prijavio</span>';
    return `<div class="mrow"><span class="av">${esc(initials(m.name))}</span><div class="grow"><div class="nm">${esc(m.name)}${m.id === S.me.id ? ' <span class="xs mut">(ti)</span>' : ''}</div><div class="row" style="gap:10px">${owner ? '<span class="xs mut">Vlasnik</span>' : m.role === 'manager' ? '<span class="xs mut">Menadžer</span>' : ''}${m.active ? (owner ? '' : st) : '<span class="xs t-red">Pristup isključen</span>'}</div></div>
      ${!owner && m.active ? `<button class="btn btn-o btn-s" type="button" data-act="invite" data-m="${m.id}">${ic('link', 16)} <span class="only-d" style="display:inline">Link</span></button>` : ''}
      ${isMgr() && !(owner && m.id !== S.me.id) ? `<button class="ibtn" type="button" data-act="edit-member" data-m="${m.id}" aria-label="Uredi ${esc(m.name)}">${ic('edit', 18)}</button>` : ''}</div>`;
  };
  const mgmt = S.members.filter(m => m.role !== 'worker');
  const teams = S.teams.map(t => { const ms = S.members.filter(m => m.role === 'worker' && m.team_id === t.id); return `<section class="card sec"><div class="tmh"><h2>${esc(t.name)}${t.kind === 'subcontractor' ? '<span class="pill p-sub">Podizvođač</span>' : ''}</h2><div class="acts"><button class="btn btn-q btn-s" type="button" data-act="add-member" data-team="${t.id}">${ic('plus', 16, 2.2)} Radnik</button><button class="ibtn" type="button" data-act="edit-team" data-t="${t.id}" aria-label="Uredi ekipu ${esc(t.name)}">${ic('edit', 18)}</button></div></div>${ms.length ? ms.map(mrow).join('') : '<p class="xs mut" style="padding:10px 0 2px">Nema radnika.</p>'}</section>`; }).join('');
  const loose = S.members.filter(m => m.role === 'worker' && !m.team_id);
  const body = `<section class="card sec"><div class="tmh"><h2>Uprava</h2></div>${mgmt.map(mrow).join('')}</section>${teams}${loose.length ? `<section class="card sec"><div class="tmh"><h2>Bez ekipe</h2></div>${loose.map(mrow).join('')}</section>` : ''}`;
  return shell({ active: 'tim', title: 'Tim', body, actions: `<button class="btn btn-o" type="button" data-act="edit-team">${ic('plus', 18, 2.2)} Ekipa</button><button class="btn btn-p" type="button" data-act="add-member">${ic('plus', 18, 2.2)} Radnik</button>`, mact: `<button class="ibtn" type="button" data-act="add-member" aria-label="Dodaj radnika" style="background:var(--forest);color:#fff;border-color:var(--forest)">${ic('plus', 20, 2.2)}</button>` });
}
const inviteLink = tok => BASE + '#/poziv/' + tok;
function invitePanel(m, tok) {
  const link = inviteLink(tok), msg = `Zdravo ${m.name.split(' ')[0]}, ovo je tvoj link za Proov: ${link}`;
  return `<div class="invite"><span class="sm">${esc(m.name.split(' ')[0])} otvori link na telefonu i odmah je prijavljen. Link je samo za ${m.role === 'manager' ? 'njega' : 'njega ili nju'}.</span><code>${esc(link)}</code>
    <div class="acts"><button class="btn btn-p btn-s" type="button" data-act="copy" data-v="${esc(link)}">${ic('copy', 16)} Kopiraj</button><a class="btn btn-o btn-s" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${WA} WhatsApp</a>${navigator.share ? `<button class="btn btn-o btn-s" type="button" data-act="share" data-v="${esc(link)}" data-n="${esc(m.name)}">${ic('share', 16)} Pošalji</button>` : ''}</div></div>`;
}
function memberForm(m, teamId) {
  const edit = !!m, owner = S.me.role === 'owner';
  const role = edit ? m.role : 'worker';
  return `<form class="dlg" data-form="${edit ? 'edit-member' : 'add-member'}" ${edit ? `data-m="${m.id}"` : ''} novalidate>
    <h2>${edit ? 'Uredi člana' : 'Novi radnik'}</h2>
    <div class="fld"><label for="mn">Ime i prezime</label><input id="mn" name="name" required value="${edit ? esc(m.name) : ''}"></div>
    <div class="fld"><label for="mt">Ekipa</label><select id="mt" name="team"><option value="">Bez ekipe</option>${S.teams.map(t => `<option value="${t.id}" ${(edit ? m.team_id : teamId) === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></div>
    ${(!edit || m.role !== 'owner') && owner ? `<div class="fld"><span class="lbl">Uloga</span><div class="chips" role="radiogroup"><label class="tg" style="color:var(--ink);font-size:15px;margin-right:12px"><input type="radio" name="role" value="worker" ${role === 'worker' ? 'checked' : ''}> Radnik</label><label class="tg" style="color:var(--ink);font-size:15px"><input type="radio" name="role" value="manager" ${role === 'manager' ? 'checked' : ''}> Menadžer</label></div></div>` : `<input type="hidden" name="role" value="${role}">`}
    ${edit && m.role !== 'owner' ? `<label class="tg" style="color:var(--ink);font-size:15px"><input type="checkbox" name="active" ${m.active ? 'checked' : ''}> Pristup aktivan</label>` : ''}
    <div class="err" role="alert"></div>
    <div class="acts">${edit && m.role !== 'owner' && m.active ? `<button class="btn btn-q" type="button" data-act="reset-invite" data-m="${m.id}" style="margin-right:auto">Novi link</button>` : ''}<button class="btn btn-q" type="button" data-act="close">Odustani</button><button class="btn btn-p" type="submit">${edit ? 'Sačuvaj' : 'Dodaj'}</button></div>
  </form>`;
}
function teamForm(t) {
  return `<form class="dlg" data-form="team" ${t ? `data-t="${t.id}"` : ''} novalidate><h2>${t ? 'Uredi ekipu' : 'Nova ekipa'}</h2>
    <div class="fld"><label for="tmn">Naziv ekipe</label><input id="tmn" name="name" required value="${t ? esc(t.name) : ''}" placeholder="Npr. Ekipa 2"></div>
    <label class="tg" style="color:var(--ink);font-size:15px"><input type="checkbox" name="sub" ${t && t.kind === 'subcontractor' ? 'checked' : ''}> Vanjski podizvođač</label>
    <div class="err" role="alert"></div>
    <div class="acts">${t ? `<button class="btn btn-d" type="button" data-act="del-team" data-t="${t.id}" style="margin-right:auto">${ic('trash', 18)} Obriši</button>` : ''}<button class="btn btn-q" type="button" data-act="close">Odustani</button><button class="btn btn-p" type="submit">Sačuvaj</button></div></form>`;
}

/* ---------- settings ---------- */
function settingsPage() {
  const owner = S.me.role === 'owner', email = S.session.user.email || '';
  const body = `<section class="card sec"><form class="stack" data-form="org" novalidate><h2 style="font-size:18px">Firma</h2>
      <div class="f2"><div class="fld"><label for="on">Naziv</label><input id="on" name="name" value="${esc(S.org.name)}" ${owner ? '' : 'disabled'} required></div><div class="fld"><label for="oc">Grad</label><input id="oc" name="city" value="${esc(S.org.city || '')}" ${owner ? '' : 'disabled'}></div></div>
      <div class="fld"><label for="oi">Djelatnost</label><select id="oi" name="industry" ${owner ? '' : 'disabled'}>${INDUSTRIES.map(i => `<option ${S.org.industry === i ? 'selected' : ''}>${esc(i)}</option>`).join('')}</select></div>
      <div class="err" role="alert"></div>${owner ? '<div class="acts"><button class="btn btn-p" type="submit">Sačuvaj</button></div>' : ''}</form></section>
    <section class="card sec stack"><h2 style="font-size:18px">Račun</h2><div class="row"><span class="av">${esc(initials(S.me.name))}</span><div class="grow"><div class="b6">${esc(S.me.name)}</div>${email.includes('@radnik.proov.ba') ? '' : `<div class="xs mut">${esc(email)}</div>`}</div><button class="btn btn-o" type="button" data-act="logout">${ic('logout', 18)} Odjava</button></div></section>
    <div style="display:flex;justify-content:center;padding:8px 0 16px">${BYH()}</div>`;
  return shell({ active: 'postavke', title: 'Postavke', body });
}

/* ---------- report ---------- */
function reportPage(id) {
  const p = P(id);
  if (!p) return `<div class="rep-wrap"><p>Projekat nije pronađen. <a href="#/">Nazad</a></p></div>`;
  const g = prog(p), ts = tasksOf(p.id), draft = p.status !== 'completed';
  const st = [['Kreirano', p.created_at], ['Početak rada', p.started_at], ['Predano na provjeru', p.submitted_at], ['Odobreno', p.approved_at]];
  return `<div class="rep-wrap"><div class="rep-bar noprint"><a class="btn btn-o" href="#/projekti/${p.id}">${ic('back', 16, 2.2)} Nazad</a><button class="btn btn-p" type="button" data-act="print">${ic('file', 18)} Preuzmi PDF</button></div>
  <article class="rep">${draft ? '<div class="draft">Nacrt. Projekat još nije odobren.</div>' : ''}
    <header class="rh"><div><span class="logo" style="font-size:24px">${LOGO}</span><div class="xs mut" style="margin-top:6px">${esc(S.org.name)}</div></div><div class="xs mut">Izvještaj ${esc(p.id.slice(0, 8).toUpperCase())}<br>${fFull(new Date().toISOString())}</div></header>
    <h1>Izvještaj o izvršenim radovima</h1>
    <table class="ri"><tr><th>Projekat</th><td>${esc(p.name)}</td><th>Izvođač</th><td>${esc(S.org.name)}</td></tr>
      <tr><th>Vrsta radova</th><td>${esc(p.scope || '—')}</td><th>Ekipa</th><td>${esc(teamName(p.team_id))}</td></tr>
      <tr><th>Adresa</th><td>${esc(p.address || '—')}</td><th>Rok</th><td>${fDay(p.due_date)}${pd(p.due_date).getFullYear()}.</td></tr></table>
    <h2>Vremenski zapis</h2>
    <table class="ri">${st.map(([l, v]) => `<tr><th>${l}</th><td>${v ? fFull(v) : '—'}</td></tr>`).join('')}${p.approved_by ? `<tr><th>Odobrio</th><td>${esc(memName(p.approved_by))}</td></tr>` : ''}</table>
    <h2>Zadaci i foto-dokazi, ${g.done} od ${g.total}</h2>
    <div class="rt">${ts.map((t, i) => `<figure>${t.photo_path && t.status === 'done' ? (photoUrl(t.photo_path) ? `<img src="${esc(photoUrl(t.photo_path))}" alt="${esc(t.title)}">` : '<div class="photo"><span class="shimmer"></span></div>') : `<div class="photo none">${t.status === 'rejected' ? 'Na doradi' : 'Nema fotografije'}</div>`}<figcaption><b>${i + 1}. ${esc(t.title)}</b><span>${t.done_at && t.status === 'done' ? fFull(t.done_at) : '—'}${t.done_by ? ', ' + esc(memName(t.done_by)) : ''}</span></figcaption></figure>`).join('')}</div>
    <div class="sign"><div><span></span>Izvođač</div><div><span></span>Investitor ili nadzor</div></div>
    <div class="rf"><span>Fotografije su nepromjenjive i vremenski označene u Proov sistemu.</span>${BYH()}</div>
  </article></div>`;
}

/* ================= worker ================= */
const offBanner = () => (!navigator.onLine ? `<div class="banner b-amber">${ic('nosig')}<span>Nema signala. Fotografije se čuvaju na telefonu.</span></div>` : '');
function wHome() {
  const ord = { rework: 0, in_progress: 1, planned: 2, review: 3 };
  const list = S.projects.filter(p => p.status !== 'completed').sort((a, b) => ord[a.status] - ord[b.status] || a.due_date.localeCompare(b.due_date));
  const q = S.queue.length;
  return `<div class="ws"><header class="wh"><div class="top"><div class="grow"><div class="ws2">${esc(S.org.name)}</div><h1>Zdravo, ${esc(S.me.name.split(' ')[0])}</h1></div><button class="ibtn dk" type="button" data-act="logout" aria-label="Odjava">${ic('logout', 20)}</button></div></header>
    <div class="wb">${offBanner()}${q ? `<div class="banner b-amber">${ic('nosig')}<span>${q} ${pl(q, 'fotografija čeka', 'fotografije čekaju', 'fotografija čeka')} slanje.</span></div>` : ''}
    ${list.length ? list.map(p => { const g = prog(p); return `<a class="card wp" href="#/p/${p.id}"><div class="sb"><span class="nm">${esc(p.name)}</span>${pill(p)}</div>${p.address ? `<div class="xs mut" style="margin-top:-6px">${esc(p.address)}</div>` : ''}<div class="segl">${segs(p)}<span class="cnt">${g.done}/${g.total}</span></div><div class="xs mut">Rok ${fDay(p.due_date)}</div></a>`; }).join('') : `<div class="card empty"><div class="eico">${ic('folder', 24)}</div><h3>Nema projekata</h3><p>Kad dobiješ projekat, pojavit će se ovdje.</p></div>`}
    </div><div style="display:flex;justify-content:center;padding:6px 0 18px">${BYH()}</div></div>`;
}
function wTaskRow(p, t, locked) {
  const s = tStatus(t), href = `#/z/${p.id}/${t.id}`;
  if (s === 'rejected') return `<div class="card task rj"><div class="sb"><span class="nm">${esc(t.title)}</span><span class="pill p-rew">Dorada</span></div>${t.reject_reason ? `<div class="sm t-red">${esc(t.reject_reason)}</div>` : ''}${locked ? '' : `<a class="btn btn-r btn-lg" href="${href}">${ic('cam', 20, 2)} Slikaj ponovo</a>`}</div>`;
  if (s === 'done' || s === 'pending') { const path = s === 'pending' ? qItem(t.id).path : t.photo_path; return `<a class="card task" href="${href}"><span class="th">${img(path, '', 'th')}</span><div class="grow"><div class="nm">${esc(t.title)}</div><div class="xs mut">${s === 'pending' ? 'Čeka signal' : fDT(t.done_at)}</div></div>${s === 'pending' ? `<span class="okw" role="img" aria-label="Čeka slanje">${ic('nosig', 16, 2)}</span>` : `<span class="ok" role="img" aria-label="Završeno">${ic('check', 16, 3)}</span>`}</a>`; }
  return `<div class="card task"><div class="grow"><div class="nm">${esc(t.title)}</div></div>${locked ? '' : `<a class="btn btn-p" href="${href}">${ic('cam', 18, 2)} Slikaj</a>`}</div>`;
}
function wProject(id) {
  const p = P(id);
  if (!p) return `<div class="ws"><div class="wb"><div class="card empty"><h3>Projekat nije dostupan</h3><a class="btn btn-o" href="#/">Nazad</a></div></div></div>`;
  const g = prog(p), pct = g.total ? Math.round(g.done / g.total * 100) : 0, locked = p.status === 'review' || p.status === 'completed';
  const f = ui.filter, ord = { rejected: 0, todo: 1, pending: 2, done: 3 };
  const shown = tasksOf(p.id).filter(t => { const s = tStatus(t); return f === 'all' || (f === 'todo' && (s === 'todo' || s === 'pending')) || f === s; }).sort((a, b) => ord[tStatus(a)] - ord[tStatus(b)] || a.position - b.position);
  const chip = (k, l, c, cls = '') => `<button type="button" class="chip ${cls}" data-act="filter" data-f="${k}" aria-pressed="${f === k}">${l} ${c}</button>`;
  const missing = g.todo + g.rej;
  let foot;
  if (p.status === 'review') foot = `<div class="banner b-blue">${ic('clock')}<span>Predano ${fDT(p.submitted_at)}. Čeka provjeru.</span></div>`;
  else if (p.status === 'completed') foot = `<div class="banner b-green">${ic('check', 20, 2.4)}<span>Odobreno.</span></div>`;
  else if (!missing && !g.pend) foot = `<button class="btn btn-g btn-lg btn-w" type="button" data-act="submit" data-p="${p.id}">${ic('check', 20, 2.6)} Predaj projekat</button>`;
  else foot = `<button class="btn btn-lg btn-w" type="button" disabled>${ic('lock', 18, 2)} Predaj projekat</button><div class="xs mut">${missing ? `Još ${missing} ${pl(missing, 'zadatak', 'zadatka', 'zadataka')} bez fotografije` : `Čeka slanje ${g.pend} ${pl(g.pend, 'fotografije', 'fotografije', 'fotografija')}`}</div>`;
  return `<div class="ws"><header class="wh"><div class="top"><a class="ibtn dk" href="#/" aria-label="Nazad">${ic('back', 20, 2.2)}</a><div class="grow"><h1>${esc(p.name)}</h1>${p.address ? `<div class="ws2">${esc(p.address)}</div>` : ''}</div></div>
      <div><div class="sb sm"><span>${g.done} od ${g.total} s fotografijom</span><span class="pct">${pct}%</span></div><div style="display:flex;margin-top:8px">${segs(p)}</div></div></header>
    <div class="chips" style="padding:14px 16px 0;flex-wrap:nowrap;overflow-x:auto">${chip('all', 'Sve', g.total)}${chip('todo', 'Za uraditi', g.todo + g.pend)}${g.rej ? chip('rejected', 'Dorada', g.rej, 'cr') : ''}${chip('done', 'Gotovo', g.done)}</div>
    <div class="wb">${offBanner()}${shown.map(t => wTaskRow(p, t, locked)).join('') || '<p class="mut sm" style="text-align:center;padding:20px">Ništa ovdje.</p>'}</div>
    <footer class="wf">${foot}</footer></div>`;
}
function wTask(pid, tid) {
  const p = P(pid), t = tasksOf(pid).find(x => x.id === tid);
  if (!p || !t) return `<div class="ws"><div class="wb"><div class="card empty"><h3>Zadatak nije dostupan</h3><a class="btn btn-o" href="#/">Nazad</a></div></div></div>`;
  const i = tasksOf(pid).indexOf(t) + 1, n = tasksOf(pid).length, d = ui.draft && ui.draft.tid === tid ? ui.draft : null;
  const locked = p.status === 'review' || p.status === 'completed', s = tStatus(t);
  const cl = (t.checklist && t.checklist.length ? t.checklist : DEFAULT_CL).map(x => `<li>${ic('check', 14, 3)}<span>${esc(x)}</span></li>`).join('');
  const curPath = s === 'pending' ? qItem(t.id).path : t.photo_path;
  let shot;
  if (d) shot = `<div class="shot has"><img src="${d.src}" alt="Nova fotografija"></div>${d.issues.length ? `<div class="banner b-amber">${esc(d.issues.join('. '))}. Provjeri ili slikaj ponovo.</div>` : ''}`;
  else if (curPath) shot = `<div class="shot has ${s === 'rejected' ? 'old' : ''}">${img(curPath)}</div>`;
  else shot = `<label class="shot" for="cam">${ic('cam', 42, 1.6)}<span>Dodirni da slikaš</span></label>`;
  let foot;
  if (locked) foot = `<div class="banner b-blue">${ic('lock', 18, 2)}<span>Projekat je predan, izmjene nisu moguće.</span></div>`;
  else if (d) foot = `<div class="frow"><label class="btn btn-o btn-lg" for="cam">${ic('cam', 18, 2)} Ponovo</label><button class="btn btn-g btn-lg grow" type="button" data-act="confirm" data-p="${pid}" data-t="${tid}">${ic('check', 20, 2.6)} Potvrdi</button></div>`;
  else if (curPath && s !== 'rejected') foot = `<label class="btn btn-o btn-lg btn-w" for="cam">${ic('cam', 18, 2)} Zamijeni fotografiju</label>`;
  else foot = `<label class="btn btn-p btn-lg btn-w" for="cam">${ic('cam', 20, 2)} ${s === 'rejected' ? 'Slikaj ponovo' : 'Slikaj'}</label>`;
  return `<div class="ws"><header class="wh lt"><div class="top"><a class="ibtn" href="#/p/${pid}" aria-label="Nazad">${ic('back', 20, 2.2)}</a><div class="grow"><div class="ws2">${i} od ${n}, ${esc(p.name)}</div><h1>${esc(t.title)}</h1></div></div></header>
    <div class="wb" style="gap:14px">${offBanner()}
      ${s === 'rejected' && !d && t.reject_reason ? `<div class="banner b-red">${esc(t.reject_reason)}</div>` : ''}
      <div class="card cl"><div class="sm b6 mut">Slika mora pokazati</div><ul>${cl}</ul></div>
      ${shot}
      ${locked ? '' : `<input id="cam" class="vh" type="file" accept="image/*" capture="environment" data-act="file" data-t="${tid}">`}
    </div><footer class="wf">${foot}</footer></div>`;
}

/* ================= router ================= */
function render() {
  dirty = false;
  const r = parts(), [a, b, c] = r, key = r.join('/');
  const changed = key !== ui.last;
  if (changed) { ui.rejecting = null; if (a !== 'z') { if (ui.draft) URL.revokeObjectURL(ui.draft.src); ui.draft = null; } if (a !== 'p') ui.filter = 'all'; if (a !== 'sabloni') ui.tplKey = null; }
  let html;
  if (S.booting) html = loadingView();
  else if (!S.session) {
    if (a === 'start') { if (!ui.wiz || ui.wiz.step > 1) ui.wiz = { step: 1, teams: [{ name: 'Ekipa 1', sub: false }] }; html = wizard(); }
    else if (a === 'prijava') html = login();
    else html = landing();
  } else if (!S.me) {
    if (a === 'start' || !(S.session.user.user_metadata || {}).invited) { if (!ui.wiz || ui.wiz.step < 2) ui.wiz = Object.assign(ui.wiz || {}, { step: 2, teams: [{ name: 'Ekipa 1', sub: false }] }); html = wizard(); }
    else html = noAccess();
  } else if (a === 'start' && ui.wiz && ui.wiz.step >= 3) html = wizard();
  else if (isMgr()) {
    if (a === 'izvjestaj' && b) html = reportPage(b);
    else if (a === 'projekti') html = b ? projectPage(b) : projectsPage();
    else if (a === 'kalendar') html = calendarPage();
    else if (a === 'sabloni') html = b ? templateEditor(b === 'novi' ? null : b) : templatesPage();
    else if (a === 'tim') html = teamPage();
    else if (a === 'postavke') html = settingsPage();
    else html = dashboard();
  } else {
    if (a === 'p' && b) html = wProject(b);
    else if (a === 'z' && b && c) html = wTask(b, c);
    else html = wHome();
  }
  app.innerHTML = html;
  if (changed) {
    ui.last = key; window.scrollTo(0, 0);
    const h = app.querySelector('h1:not(.mtop h1)') || app.querySelector('h1');
    document.title = (h && S.session ? h.textContent.trim() + ' · ' : '') + 'Proov';
  }
  if (!S.session && !a) runDemo();
}

/* ================= actions ================= */
async function logout() {
  if (chan) { sb.removeChannel(chan); chan = null; }
  await sb.auth.signOut().catch(() => {});
  Object.assign(S, { session: null, me: null, org: null, loaded: false, projects: [], tasks: [], events: [], members: [], teams: [], templates: [], queue: [] });
  ui.wiz = null; location.hash = '#/'; render();
}
async function redeem(token) {
  app.innerHTML = loadingView('Prijavljujem');
  try {
    await sb.auth.signOut({ scope: 'local' }).catch(() => {});
    const d = await fn({ action: 'redeem', token });
    let r = await sb.auth.verifyOtp({ token_hash: d.token_hash, type: 'magiclink' });
    if (r.error) r = await sb.auth.verifyOtp({ token_hash: d.token_hash, type: 'email' });
    if (r.error) throw r.error;
    S.session = r.data.session;
    await loadMembership();
    history.replaceState(null, '', '#/'); ui.last = null; render();
    toast('Prijavljen si. Dodaj Proov na početni ekran telefona.');
  } catch (e) {
    S.session = null;
    app.innerHTML = `<div class="split">${sideHtml(0)}<div class="formwrap"><div class="form"><a class="logo mlogo" href="#/">${LOGO}</a><h1>Link ne radi</h1><p class="sub">${esc(errMsg(e))}</p><a class="btn btn-o btn-lg btn-w" href="#/">Početna</a></div></div></div>`;
  }
}
async function approve(id) {
  try { await rpc('approve_project', { p_id: id }); await refresh(); toast('Projekat je odobren', `#/izvjestaj/${id}`, 'Izvještaj'); }
  catch (e) { toast(errMsg(e)); softRender(); }
}
async function confirmShot(pid, tid) {
  const p = P(pid), t = tasksOf(pid).find(x => x.id === tid), d = ui.draft;
  if (!p || !t || !d) return;
  const path = `${p.org_id}/${p.id}/${t.id}/${Date.now()}.jpg`;
  localUrls[path] = d.src;
  const item = { id: path, path, taskId: t.id, projectId: p.id, orgId: p.org_id, blob: d.blob, title: t.title, createdAt: Date.now() };
  const btn = app.querySelector('[data-act=confirm]'); if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin" style="width:18px;height:18px;border-width:2px;border-top-color:#fff"></span>'; }
  ui.draft = null;
  let queued = false;
  if (navigator.onLine) {
    try { await uploadItem(item); }
    catch (e) { if (netErr(e)) queued = true; else { toast(errMsg(e)); if (btn) { btn.disabled = false; } ui.draft = d; render(); return; } }
  } else queued = true;
  if (queued) { await DB.put(item).catch(() => {}); S.queue.push(item); }
  go(`#/p/${pid}`);
  toast(queued ? 'Sačuvano na telefonu, šalje se kad bude signala' : 'Zadatak je potvrđen');
  if (!queued) await refresh();
}
async function saveWizard(form) {
  const w = ui.wiz, fd = new FormData(form);
  if (w.step === 1) {
    const name = String(fd.get('name') || '').trim(), email = String(fd.get('email') || '').trim(), password = String(fd.get('password') || '');
    Object.assign(w, { name, email });
    if (!name) throw U('Upiši ime i prezime.');
    await fn({ action: 'signup', email, password, name });
    const r = await sb.auth.signInWithPassword({ email, password }); if (r.error) throw r.error;
    S.session = r.data.session; w.step = 2; return;
  }
  if (w.step === 2) {
    w.org = String(fd.get('org') || '').trim(); w.city = String(fd.get('city') || '').trim();
    if (w.org.length < 2) throw U('Upiši naziv firme.');
    if (!w.industry) throw U('Izaberi djelatnost.');
    const owner = (S.session.user.user_metadata && S.session.user.user_metadata.name) || w.name || 'Vlasnik';
    await rpc('create_organization', { p_name: w.org, p_industry: w.industry, p_city: w.city, p_owner_name: owner });
    w.step = 3; location.hash = '#/start';
    await loadMembership(); return;
  }
  if (w.step === 3) {
    const rows = w.teams.map(t => ({ org_id: S.me.org_id, name: String(t.name || '').trim(), kind: t.sub ? 'subcontractor' : 'internal' })).filter(t => t.name);
    if (!rows.length) throw U('Dodaj barem jednu ekipu.');
    const { error } = await sb.from('teams').insert(rows); if (error) throw error;
    w.step = 4; return;
  }
  if (w.step === 4) {
    for (const k of w.picks || []) {
      const s = STARTER.find(x => x.k === k); if (!s) continue;
      await rpc('save_template', { p_org: S.me.org_id, p_id: null, p_name: s.name, p_scope: s.scope, p_tasks: s.tasks.map(([title, checklist]) => ({ title, checklist })) });
    }
    await loadAll(); ui.wiz = null; location.hash = '#/'; toast('Dobro došli u Proov');
  }
}

/* ================= events ================= */
document.addEventListener('click', async e => {
  const tr = e.target.closest('tr[data-href]');
  if (tr && !e.target.closest('a,button')) { location.hash = tr.dataset.href; return; }
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'INPUT') return;
  const a = el.dataset.act;
  try {
    switch (a) {
      case 'close': closeModal(); break;
      case 'close-go': closeModal(); break;
      case 'logout': await logout(); break;
      case 'ind': ui.wiz.industry = el.dataset.v; ui.wiz.picks = null; app.querySelectorAll('[data-act=ind]').forEach(b => b.setAttribute('aria-pressed', b === el)); break;
      case 'wteam-add': ui.wiz.teams.push({ name: 'Ekipa ' + (ui.wiz.teams.length + 1), sub: false }); render(); break;
      case 'wteam-del': ui.wiz.teams.splice(+el.dataset.i, 1); render(); break;
      case 'new-project': modal(projectForm(null)); break;
      case 'edit-project': modal(projectForm(P(el.dataset.p))); break;
      case 'del-project': modal(`<div class="dlg"><h2>Obrisati projekat?</h2><p class="mut">Projekat i sve njegove fotografije više neće biti dostupni.</p><div class="acts"><button class="btn btn-q" type="button" data-act="close">Odustani</button><button class="btn btn-r" type="button" data-act="del-project-yes" data-p="${el.dataset.p}">Obriši</button></div></div>`); break;
      case 'del-project-yes': { const { error } = await sb.from('projects').delete().eq('id', el.dataset.p); if (error) throw error; closeModal(); await refresh(); go('#/projekti'); toast('Projekat je obrisan'); break; }
      case 'approve': el.disabled = true; await approve(el.dataset.p); break;
      case 'extend': { const p = P(el.dataset.p); const due = isoD(addD(today0() > pd(p.due_date) ? today0() : pd(p.due_date), 3)); await rpc('update_project', { p_id: p.id, p_name: p.name, p_address: p.address, p_team: p.team_id, p_start: p.start_date, p_due: due }); await refresh(); toast('Novi rok ' + fDay(due)); break; }
      case 'rej': ui.rejecting = el.dataset.t; render(); setTimeout(() => { const x = document.getElementById('rr'); if (x) x.focus(); }); break;
      case 'rej-cancel': ui.rejecting = null; render(); break;
      case 'zoom': { const t = S.tasks.find(x => x.id === el.dataset.t); const u = t && photoUrl(t.photo_path); if (u) modal(`<img src="${esc(u)}" alt="${esc(t.title)}"><div class="zc"><span><b>${esc(t.title)}</b><span style="color:#8FA398"> · ${t.done_by ? esc(memName(t.done_by)) + ', ' : ''}${t.done_at ? fDT(t.done_at) : ''}</span></span><button class="btn btn-o btn-s" type="button" data-act="close">Zatvori</button></div>`, 'zoom'); break; }
      case 'ptab': ui.ptab = el.dataset.v; render(); break;
      case 'week': ui.week = el.dataset.d === '0' ? 0 : ui.week + Number(el.dataset.d); render(); break;
      case 'tadd': ui.tpl.tasks.push({ title: '', cl: '' }); render(); setTimeout(() => { const ins = app.querySelectorAll('.tet input'); if (ins.length) ins[ins.length - 1].focus(); }); break;
      case 'tdel': ui.tpl.tasks.splice(+el.dataset.i, 1); render(); break;
      case 'tmove': { const i = +el.dataset.i, j = i + Number(el.dataset.d), T = ui.tpl.tasks; if (j >= 0 && j < T.length) { [T[i], T[j]] = [T[j], T[i]]; render(); } break; }
      case 'tpl-del': modal(`<div class="dlg"><h2>Obrisati šablon?</h2><p class="mut">Postojeći projekti ostaju netaknuti.</p><div class="acts"><button class="btn btn-q" type="button" data-act="close">Odustani</button><button class="btn btn-r" type="button" data-act="tpl-del-yes">Obriši</button></div></div>`); break;
      case 'tpl-del-yes': { const { error } = await sb.from('templates').delete().eq('id', ui.tpl.id); if (error) throw error; closeModal(); await refresh(); go('#/sabloni'); toast('Šablon je obrisan'); break; }
      case 'add-member': modal(memberForm(null, el.dataset.team || '')); break;
      case 'edit-member': modal(memberForm(S.members.find(m => m.id === el.dataset.m))); break;
      case 'edit-team': modal(teamForm(el.dataset.t ? S.teams.find(t => t.id === el.dataset.t) : null)); break;
      case 'del-team': { const { error } = await sb.from('teams').delete().eq('id', el.dataset.t); if (error) throw error; closeModal(); await refresh(); toast('Ekipa je obrisana'); break; }
      case 'invite': { const m = S.members.find(x => x.id === el.dataset.m); let tok = S.invites[m.id]; if (!tok) { tok = await rpc('reset_invite', { p_member: m.id }); S.invites[m.id] = tok; } modal(`<div class="dlg"><h2>Link za ${esc(m.name)}</h2>${invitePanel(m, tok)}<div class="acts"><button class="btn btn-q" type="button" data-act="close">Gotovo</button></div></div>`); break; }
      case 'reset-invite': { const m = S.members.find(x => x.id === el.dataset.m); const tok = await rpc('reset_invite', { p_member: m.id }); S.invites[m.id] = tok; modal(`<div class="dlg"><h2>Novi link za ${esc(m.name)}</h2><p class="xs mut">Stari link više ne radi.</p>${invitePanel(m, tok)}<div class="acts"><button class="btn btn-q" type="button" data-act="close">Gotovo</button></div></div>`); break; }
      case 'copy': await navigator.clipboard.writeText(el.dataset.v).then(() => toast('Link je kopiran'), () => toast('Kopiraj link ručno')); break;
      case 'share': navigator.share({ title: 'Proov', text: `Zdravo ${el.dataset.n.split(' ')[0]}, ovo je tvoj link za Proov:`, url: el.dataset.v }).catch(() => {}); break;
      case 'filter': ui.filter = el.dataset.f; render(); break;
      case 'submit': el.disabled = true; await rpc('submit_project', { p_id: el.dataset.p }); await refresh(); toast('Projekat je predan na provjeru'); break;
      case 'confirm': await confirmShot(el.dataset.p, el.dataset.t); break;
      case 'print': { const ims = [...app.querySelectorAll('.rep img')]; await Promise.all(ims.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); window.print(); break; }
    }
  } catch (err) { toast(errMsg(err)); if (el.disabled !== undefined) el.disabled = false; }
});
document.addEventListener('input', e => {
  const b = e.target.dataset && e.target.dataset.b; if (!b) return;
  const path = b.split('.'), root = path.shift();
  let o = ui[root]; while (path.length > 1) o = o[path.shift()];
  o[path[0]] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
});
document.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset.act === 'pick') { const w = ui.wiz; w.picks = [...app.querySelectorAll('[data-act=pick]:checked')].map(x => x.value); }
  if (el.dataset.act === 'file' && el.files && el.files[0]) {
    try { const r = await compress(el.files[0]); if (ui.draft) URL.revokeObjectURL(ui.draft.src); ui.draft = Object.assign({ tid: el.dataset.t }, r); render(); }
    catch (_) { toast('Fotografiju nije moguće učitati.'); }
  }
});
document.addEventListener('submit', async e => {
  const f = e.target, k = f.dataset.form; if (!k) return;
  e.preventDefault(); setErr(f, ''); busy(f, true);
  const fd = new FormData(f), v = n => String(fd.get(n) || '').trim();
  try {
    if (k === 'login') {
      const r = await sb.auth.signInWithPassword({ email: v('email'), password: String(fd.get('password') || '') });
      if (r.error) throw r.error;
      S.session = r.data.session; await loadMembership(); location.hash = '#/'; ui.last = null; render(); return;
    }
    if (k === 'wiz') { await saveWizard(f); ui.last = null; render(); return; }
    if (k === 'new-project' || k === 'edit-project') {
      if (!v('name')) throw U('Upiši naziv projekta.');
      if (v('due') < v('start')) throw new Error('projects_due_check');
      if (k === 'new-project') {
        const id = await rpc('create_project', { p_org: S.me.org_id, p_name: v('name'), p_address: v('address'), p_team: v('team') || null, p_template: v('template'), p_start: v('start'), p_due: v('due') });
        closeModal(); await refresh(); go('#/projekti/' + id); toast('Projekat je napravljen');
      } else {
        await rpc('update_project', { p_id: f.dataset.p, p_name: v('name'), p_address: v('address'), p_team: v('team') || null, p_start: v('start'), p_due: v('due') });
        closeModal(); await refresh(); toast('Sačuvano');
      }
      return;
    }
    if (k === 'reject') { const reason = v('reason'); if (!reason) throw new Error('reason_required'); await rpc('reject_task', { p_task: f.dataset.t, p_reason: reason }); ui.rejecting = null; await refresh(); toast('Vraćeno ekipi na doradu'); return; }
    if (k === 'tpl') {
      const T = ui.tpl;
      if (!T.name.trim()) throw U('Upiši naziv šablona.');
      const tasks = T.tasks.filter(t => t.title.trim()).map(t => ({ title: t.title.trim(), checklist: t.cl.split('\n').map(x => x.trim()).filter(Boolean) }));
      if (!tasks.length) throw new Error('tasks_required');
      await rpc('save_template', { p_org: S.me.org_id, p_id: T.id, p_name: T.name, p_scope: T.scope, p_tasks: tasks });
      await refresh(); ui.tplKey = null; go('#/sabloni'); toast('Šablon je sačuvan'); return;
    }
    if (k === 'add-member') {
      if (!v('name')) throw U('Upiši ime.');
      const res = await rpc('add_member', { p_org: S.me.org_id, p_name: v('name'), p_role: v('role') || 'worker', p_team: v('team') || null, p_phone: null });
      await refresh(); S.invites[res.member_id] = res.token;
      const m = S.members.find(x => x.id === res.member_id) || { name: v('name'), role: v('role') };
      modal(`<div class="dlg"><h2>${esc(m.name)} je dodan</h2>${invitePanel(m, res.token)}<div class="acts"><button class="btn btn-q" type="button" data-act="close">Gotovo</button></div></div>`);
      return;
    }
    if (k === 'edit-member') {
      const m = S.members.find(x => x.id === f.dataset.m);
      await rpc('update_member', { p_member: m.id, p_name: v('name'), p_role: v('role') || m.role, p_team: v('team') || null, p_active: m.role === 'owner' ? true : fd.get('active') === 'on' });
      closeModal(); await refresh(); toast('Sačuvano'); return;
    }
    if (k === 'team') {
      const row = { name: v('name'), kind: fd.get('sub') === 'on' ? 'subcontractor' : 'internal' };
      if (!row.name) throw U('Upiši naziv ekipe.');
      const q = f.dataset.t ? sb.from('teams').update(row).eq('id', f.dataset.t) : sb.from('teams').insert(Object.assign({ org_id: S.me.org_id }, row));
      const { error } = await q; if (error) throw error;
      closeModal(); await refresh(); toast('Sačuvano'); return;
    }
    if (k === 'org') { await rpc('update_organization', { p_org: S.me.org_id, p_name: v('name'), p_industry: v('industry'), p_city: v('city') }); await refresh(); toast('Sačuvano'); return; }
  } catch (err) {
    const m = err && err.user ? err.message : errMsg(err);
    setErr(f, m); if (!f.querySelector('.err')) toast(m);
  } finally { busy(f, false); }
});
window.addEventListener('hashchange', () => { closeModal(); render(); });
window.addEventListener('online', () => { flushQueue(); softRender(); });
window.addEventListener('offline', softRender);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.me) { flushQueue(); refresh(); } });
setInterval(() => { if (S.queue.length) flushQueue(); }, 30000);

/* ================= boot ================= */
(async () => {
  const r = parts();
  if (r[0] === 'poziv' && r[1]) { S.booting = false; await redeem(r[1]); }
  else {
    try {
      const { data } = await sb.auth.getSession();
      S.session = data.session;
      if (S.session) await loadMembership();
    } catch (e) { toast(errMsg(e)); }
    S.booting = false; render();
  }
  sb.auth.onAuthStateChange((ev, session) => {
    if (ev === 'SIGNED_OUT' && S.session) { S.session = null; S.me = null; render(); }
    else if (session) S.session = session;
  });
})();
})();
