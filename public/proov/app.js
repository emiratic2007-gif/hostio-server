/* Proov prototip: statični demo, podaci se čuvaju samo u ovom pregledniku (localStorage). */
(() => {
'use strict';

const KEY = 'proov-demo-v1';
const app = document.getElementById('app');
const DAY = 864e5;

/* ---------- helpers ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const t0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const sod = iso => { const d = new Date(iso); d.setHours(0, 0, 0, 0); return d; };
const dOff = n => new Date(t0().getTime() + n * DAY + 12 * 36e5).toISOString();
const ago = m => new Date(Date.now() - m * 6e4).toISOString();
const nowIso = () => new Date().toISOString();
const pad = n => String(n).padStart(2, '0');
const DN = ['Ned', 'Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub'];
const DL = ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'];
const MN = ['januar', 'februar', 'mart', 'april', 'maj', 'juni', 'juli', 'august', 'septembar', 'oktobar', 'novembar', 'decembar'];
const fD = iso => { const d = new Date(iso); return d.getDate() + '.' + (d.getMonth() + 1) + '.'; };
const fT = iso => { const d = new Date(iso); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const isToday = iso => sod(iso).getTime() === t0().getTime();
const fDT = iso => (isToday(iso) ? 'danas u ' : fD(iso) + ' u ') + fT(iso);
const fFull = iso => { const d = new Date(iso); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() + '. u ' + fT(iso); };
const longToday = () => { const d = new Date(); const s = DL[d.getDay()]; return s[0].toUpperCase() + s.slice(1) + ', ' + d.getDate() + '. ' + MN[d.getMonth()]; };
const dur = iso => { const m = Math.max(1, Math.round((Date.now() - new Date(iso)) / 6e4)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; };
const pl = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11) ? one : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? few : many;
const fmtB = b => b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
let uidN = 0;
const uid = p => p + Date.now().toString(36).slice(-5) + (uidN++).toString(36);

/* ---------- icons ---------- */
const I = {
  grid: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  camcheck: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><path d="M9 13l2 2 4-4"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17"/>',
  team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  nosig: '<path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5.5 12a10 10 0 0 1 13 0"/><path d="M9 15.5a5 5 0 0 1 6 0"/><path d="M3 3l18 18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
};
const ic = (n, s = 20, w = 1.8) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;
const mk = (s = 30) => `<b class="mk" style="width:${s}px;height:${s}px">${ic('check', Math.round(s * 0.6), 3)}</b>`;

/* ---------- data ---------- */
const SUBS = ['Fasade Pro', 'Kerami-Ka'];
const WORKER = { name: 'Amir H.', teams: ['Ekipa A', 'Ekipa C'] };
const DEFAULT_CL = ['Cijeli radni prostor u kadru', 'Dovoljno svjetla, bez zamućenja'];
const TPL = [
  { id: 'el', name: 'Elektroinstalacije stana', scope: 'Elektroinstalacije', tasks: ['Razvod kablova, hodnik', 'Kutije za prekidače', 'Montaža razvodne table', 'Uzemljenje razvodne table', 'Utičnice i prekidači', 'Rasvjeta', 'Zapisnik mjerenja izolacije'] },
  { id: 'kl', name: 'Ugradnja klima uređaja', scope: 'Klima uređaji', tasks: ['Montaža unutrašnje jedinice', 'Montaža vanjske jedinice', 'Cijevi i izolacija', 'Odvod kondenzata', 'Probni rad i pritisak', 'Čišćenje i predaja prostora'] },
  { id: 'kp', name: 'Kupatilo, keramika', scope: 'Keramika', tasks: ['Hidroizolacija', 'Podne pločice', 'Zidne pločice', 'Fugovanje', 'Sanitarije i silikon'] }
];
const TEAMS = [
  ['Ekipa A', 'Amir H., Kenan S., Dino M., Haris B.', 'Interni tim'],
  ['Ekipa B', 'Selma K., Adnan P., Mirza T.', 'Interni tim'],
  ['Ekipa C', 'Amir H., Edin L., Jasmin R.', 'Interni tim'],
  ['Fasade Pro', '5 radnika', 'Vanjski podizvođač'],
  ['Kerami-Ka', '2 radnika', 'Vanjski podizvođač']
];

function T(title, status, m, x) {
  return Object.assign({ id: uid('t'), title, status, photo: status === 'todo' ? null : 'seed', doneAt: m == null ? null : ago(m), by: null, reason: null, aiFlag: null }, x || {});
}
function Pj(o) {
  return Object.assign({ id: uid('p'), createdAt: ago(7200), startedAt: null, submittedAt: null, approvedAt: null }, o);
}
function seed() {
  const a = 'Amir H.', k = 'Kenan S.';
  const p1 = Pj({ name: 'Stambena zgrada Ilidža', scope: 'Elektroinstalacije', team: 'Ekipa A', address: 'Butmirska cesta 14, stan 7', start: dOff(-1), due: dOff(4), status: 'in_progress', startedAt: ago(1500), tasks: [
    T('Razvod kablova, hodnik', 'done', 66, { by: a }),
    T('Kutije za prekidače, spavaća soba', 'done', 160, { by: a }),
    T('Uzemljenje razvodne table', 'rejected', 300, { by: a, reason: 'Slika je mutna, ne vidi se oznaka kabla.' }),
    T('Montaža razvodne table', 'todo', null, { checklist: ['Cijela tabla sa otvorenim poklopcem', 'Čitljive oznake osigurača', 'Pločica sa brojem stana'] }),
    T('Utičnice, dnevni boravak', 'todo', null, { checklist: ['Sve utičnice na zidu u kadru', 'Poklopci montirani'] }),
    T('Rasvjeta, kuhinja', 'done', 420, { by: k }),
    T('Interfon i zvono', 'done', 900, { by: k }),
    T('Zapisnik mjerenja izolacije', 'done', 1300, { by: a, checklist: ['Cijeli zapisnik čitljiv', 'Potpis i pečat vidljivi'] })
  ] });
  const p2 = Pj({ name: 'Poslovni prostor Marijin Dvor', scope: 'Klima uređaji', team: 'Ekipa B', address: 'Zmaja od Bosne 4, prizemlje', start: dOff(-2), due: dOff(1), status: 'review', startedAt: ago(2900), submittedAt: ago(140), tasks: [
    T('Montaža unutrašnje jedinice', 'done', 400, { by: 'Selma K.' }),
    T('Montaža vanjske jedinice', 'done', 380, { by: 'Adnan P.' }),
    T('Odvod kondenzata', 'done', 300, { by: 'Adnan P.', aiFlag: 'Fotografija je mutna' }),
    T('Cijevi i izolacija', 'done', 260, { by: 'Selma K.' }),
    T('Probni rad i pritisak', 'done', 180, { by: 'Mirza T.' }),
    T('Čišćenje i predaja prostora', 'done', 145, { by: 'Mirza T.' })
  ] });
  const p3 = Pj({ name: 'Vila Butmir', scope: 'Fasada', team: 'Fasade Pro', address: 'Butmir bb', start: dOff(-6), due: dOff(-1), status: 'in_progress', startedAt: ago(8600), tasks: [
    T('Skela i zaštita', 'done', 8000, { by: 'Fasade Pro' }),
    T('Termoizolacija, sjever', 'done', 6000, { by: 'Fasade Pro' }),
    T('Termoizolacija, jug', 'done', 4300, { by: 'Fasade Pro' }),
    T('Mrežica i ljepilo, sjever', 'done', 2900, { by: 'Fasade Pro' }),
    T('Mrežica i ljepilo, jug', 'pending', 300, { by: 'Fasade Pro' }),
    T('Završni sloj, sjever', 'pending', 290, { by: 'Fasade Pro' }),
    T('Završni sloj, jug', 'todo'), T('Okapnice i limarija', 'todo'), T('Sokl', 'todo'), T('Čišćenje skele', 'todo')
  ] });
  const p4 = Pj({ name: 'Hotel Hrasno', scope: 'Vodovod', team: 'Ekipa C', address: 'Trg heroja 10, sprat 3', start: dOff(-3), due: dOff(0), status: 'rework', startedAt: ago(4200), submittedAt: ago(420), tasks: [
    T('Razvod vode, soba 301', 'done', 1500, { by: 'Edin L.' }),
    T('Razvod vode, soba 302', 'done', 1400, { by: 'Edin L.' }),
    T('Spoj odvoda, kupatilo 2', 'rejected', 600, { by: 'Jasmin R.', reason: 'Spoj se ne vidi na slici, slikaj izbliza.' }),
    T('Ventili i vodomjer', 'done', 560, { by: a }),
    T('Tlačna proba', 'done', 500, { by: a }),
    T('Zatvaranje šliceva', 'done', 440, { by: 'Edin L.' })
  ] });
  const p5 = Pj({ name: 'Ured Grbavica', scope: 'Adaptacija', team: 'Ekipa B', address: 'Grbavička 22', start: dOff(2), due: dOff(9), status: 'planned', createdAt: ago(900), tasks: ['Demontaža', 'Električni razvod', 'Gipsani zidovi', 'Krečenje', 'Podovi', 'Čišćenje'].map(t => T(t, 'todo')) });
  const p6 = Pj({ name: 'Stan Otoka, kupatilo', scope: 'Keramika', team: 'Kerami-Ka', address: 'Otoka 8, stan 12', start: dOff(-4), due: dOff(0), status: 'review', startedAt: ago(5600), submittedAt: ago(337), tasks: TPL[2].tasks.map((t, i) => T(t, 'done', 4000 - i * 800, { by: 'Kerami-Ka' })) });
  const p7 = Pj({ name: 'Servis klime Koševo', scope: 'Servis', team: 'Ekipa C', address: 'Koševo 3', start: dOff(0), due: dOff(1), status: 'planned', createdAt: ago(600), tasks: ['Čišćenje filtera', 'Provjera pritiska', 'Zapisnik o servisu'].map(t => T(t, 'todo')) });
  return {
    company: 'Demo Gradnja d.o.o.', offline: false, doneBase: 6,
    projects: [p1, p2, p3, p4, p5, p6, p7],
    events: [
      { t: ago(1620), k: 'approve', pid: null, text: 'Projekat „Stan Koševo“ odobren, izvještaj poslan investitoru' },
      { t: ago(600), k: 'reject', pid: p4.id, text: 'Vraćeno: „Spoj odvoda, kupatilo 2“. Spoj se ne vidi na slici.' },
      { t: ago(337), k: 'submit', pid: p6.id, text: 'Kerami-Ka je predala projekat na provjeru' },
      { t: ago(290), k: 'offline', pid: p3.id, text: 'Fasade Pro: 2 fotografije čekaju slanje (bez signala)' },
      { t: ago(140), k: 'submit', pid: p2.id, text: 'Ekipa B je predala projekat na provjeru' },
      { t: ago(66), k: 'photo', pid: p1.id, text: 'Amir H. je fotografisao „Razvod kablova, hodnik“' }
    ]
  };
}

let S;
function load() {
  try { const r = localStorage.getItem(KEY); if (r) { S = JSON.parse(r); return; } } catch (e) { /* ignore */ }
  S = seed(); save();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) {
    try { // quota: keep state, drop real photos
      const lite = JSON.parse(JSON.stringify(S));
      lite.projects.forEach(p => p.tasks.forEach(t => { if (t.photo && t.photo !== 'seed') t.photo = 'seed'; }));
      localStorage.setItem(KEY, JSON.stringify(lite));
    } catch (_) { /* ignore */ }
  }
}
const P = id => S.projects.find(p => p.id === id);
const offline = () => S.offline || !navigator.onLine;
function log(p, k, text) { S.events.push({ t: nowIso(), k, pid: p ? p.id : null, text }); if (S.events.length > 80) S.events.splice(0, S.events.length - 80); }

/* ---------- derived ---------- */
function prog(p) {
  const g = { done: 0, rej: 0, pend: 0, todo: 0, total: p.tasks.length };
  p.tasks.forEach(t => { if (t.status === 'done') g.done++; else if (t.status === 'rejected') g.rej++; else if (t.status === 'pending') g.pend++; else g.todo++; });
  return g;
}
const isLate = p => p.status !== 'completed' && sod(p.due) < t0();
const daysLate = p => { const n = Math.round((t0() - sod(p.due)) / DAY); return n + ' ' + pl(n, 'dan', 'dana', 'dana'); };
const ST = { planned: ['Planirano', 'plan'], in_progress: ['U toku', 'prog'], review: ['Čeka provjeru', 'rev'], rework: ['Vraćeno na doradu', 'rew'], completed: ['Završeno', 'done'] };
const pill = p => `<span class="pills"><span class="pill p-${ST[p.status][1]}">${ST[p.status][0]}</span>${isLate(p) && p.status !== 'review' ? '<span class="pill p-late">Kasni</span>' : ''}</span>`;
const SORD = { done: 0, rejected: 1, pending: 2, todo: 3 };
const segInner = p => p.tasks.slice().sort((a, b) => SORD[a.status] - SORD[b.status]).map(t => `<i class="s-${t.status}"></i>`).join('');
const segs = (p, cls = '') => `<div class="seg ${cls}" role="img" aria-label="${prog(p).done} od ${p.tasks.length} zadataka s fotografijom">${segInner(p)}</div>`;
const teamLabel = t => SUBS.includes(t) ? 'podizvođač ' + t : t;
const weekStart = () => { const d = t0(); return new Date(d.getTime() - ((d.getDay() + 6) % 7) * DAY); };
const dayIdx = (iso, ws) => Math.round((sod(iso) - ws) / DAY);
const calTone = p => p.status === 'review' ? 'rev' : (p.status === 'rework' || isLate(p)) ? 'bad' : p.status === 'planned' ? 'plan' : 'prog';
function calNote(p) {
  const g = prog(p);
  if (p.status === 'review') return 'Čeka provjeru';
  if (p.status === 'rework') return 'Dorada' + (isLate(p) ? ', kasni' : '');
  if (isLate(p)) return `${g.done} od ${g.total}, kasni ${daysLate(p)}`;
  if (p.status === 'planned') return 'Planirano';
  return `${g.done} od ${g.total}, rok ${fD(p.due)}`;
}

/* ---------- synthetic photos ---------- */
const photoCache = {};
function genPhoto(key, title, iso, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  let hs = 7; for (const ch of key) hs = (hs * 31 + ch.charCodeAt(0)) >>> 0;
  const hue = [28, 90, 150, 200, 40, 12][hs % 6];
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, `hsl(${hue} 14% 72%)`); gr.addColorStop(1, `hsl(${(hue + 40) % 360} 10% 44%)`);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const u = w / 320;
  g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect((20 + hs % 60) * u, 30 * u, 120 * u, 140 * u);
  g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(175 * u, (55 + hs % 40) * u, 110 * u, 85 * u);
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 3 * u;
  g.beginPath(); g.moveTo(0, (195 - hs % 30) * u); g.lineTo(w, 175 * u); g.stroke();
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, h - 28 * u, w, 28 * u);
  g.fillStyle = '#fff'; g.font = `600 ${11 * u}px Archivo, Arial, sans-serif`;
  g.fillText((title.length > 34 ? title.slice(0, 33) + '…' : title), 8 * u, h - 16 * u);
  g.font = `400 ${9 * u}px Archivo, Arial, sans-serif`;
  g.fillText((iso ? fD(iso) + ' ' + fT(iso) + '  ' : '') + 'GPS 43.85, 18.38', 8 * u, h - 5 * u);
  return c.toDataURL('image/jpeg', 0.82);
}
function photoSrc(t) {
  if (t.photo && t.photo !== 'seed') return t.photo;
  return photoCache[t.id] || (photoCache[t.id] = genPhoto(t.id, t.title, t.doneAt, 320, 240));
}

/* ---------- camera: compression + quality check ---------- */
function quality(src) {
  const w = 160, h = Math.max(2, Math.round(160 * src.height / src.width));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(src, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, gray = new Float32Array(w * h);
  let sum = 0;
  for (let i = 0; i < w * h; i++) { const v = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; gray[i] = v; sum += v; }
  let s1 = 0, s2 = 0, n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, l = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - w] - gray[i + w];
    s1 += l; s2 += l * l; n++;
  }
  const issues = [];
  if (sum / (w * h) < 45) issues.push('Slika je pretamna');
  if (n && s2 / n - (s1 / n) ** 2 < 12) issues.push('Slika je možda mutna');
  return issues;
}
async function compress(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const src = c.toDataURL('image/jpeg', 0.72);
    return { src, issues: quality(c), size: Math.round(src.length * 0.75), orig: file.size };
  } finally { URL.revokeObjectURL(url); }
}

/* ---------- UI state ---------- */
const ui = { filter: 'all', rejecting: null, draft: null, last: null };

/* ---------- shared chrome ---------- */
function demobar(a) {
  const w = a === 'r';
  return `<div class="demobar noprint"><span class="dtxt">Proov prototip. Podaci su izmišljeni i ostaju samo u ovom pregledniku.</span><span class="dshort">Prototip</span><span class="sp"></span>
  <a href="#/v/" class="${a === 'v' || a === 'izvjestaj' ? 'on' : ''}">Vlasnik</a><a href="#/r" class="${w ? 'on' : ''}">Radnik</a>
  ${w ? `<label><input type="checkbox" data-act="offline" ${S.offline ? 'checked' : ''}> Bez signala</label>` : ''}
  <button type="button" data-act="reset">Resetuj demo</button></div>`;
}

/* ---------- home ---------- */
function home() {
  return `<main class="home"><div class="home-in">
  <div class="mark">${mk(36)}<span class="wordm">Proov</span></div>
  <h1>Posao je gotov kad postoji dokaz.</h1>
  <p class="lead">Proov vodi terenske ekipe kroz zadatke i ne dozvoljava završetak projekta dok svaki obavezni zadatak nema fotografiju. Vlasnik sve vidi u realnom vremenu, bez poziva i poruka.</p>
  <div class="choose">
    <a class="card choice" href="#/v/"><span class="ci">${ic('grid', 24)}</span><b>Vlasnik ili menadžer</b><span class="mut sm">Pregled projekata, provjera fotografija, kalendar ekipa i PDF izvještaji.</span></a>
    <a class="card choice" href="#/r"><span class="ci">${ic('cam', 24)}</span><b>Terenski radnik</b><span class="mut sm">Zadaci na mobitelu, slikanje kamerom i predaja projekta.</span></a>
  </div>
  <div class="card sec stack"><b>Kako isprobati</b>
  <ol class="steps"><li>Kao radnik otvori <b>Stambena zgrada Ilidža</b>, slikaj 3 preostala zadatka i predaj projekat.</li><li>Kao vlasnik pregledaj fotografije, vrati jednu na doradu ili odobri projekat.</li><li>Otvori PDF izvještaj spreman za primopredaju.</li></ol>
  <span class="xs mut">Na mobitelu se kamera otvara direktno iz zadatka. Na računaru možeš ubaciti demo sliku.</span></div>
  </div></main>`;
}

/* ---------- manager ---------- */
const NAV = [['pregled', 'Pregled', 'grid'], ['projekti', 'Projekti', 'folder'], ['provjera', 'Provjera dokaza', 'camcheck'], ['kalendar', 'Kalendar', 'cal'], ['sabloni', 'Šabloni zadataka', 'list'], ['tim', 'Tim i podizvođači', 'team'], ['izvjestaji', 'Izvještaji', 'file']];
const navHref = k => '#/v/' + (k === 'pregled' ? '' : k);

function shell(active, title, body, actions) {
  const rc = S.projects.filter(p => p.status === 'review').length;
  const nav = NAV.map(([k, l, i]) => `<a href="${navHref(k)}" title="${l}" ${k === active ? 'aria-current="page"' : ''}>${ic(i)}<span class="rl">${l}</span>${k === 'provjera' && rc ? `<span class="badge rl">${rc}</span>` : ''}</a>`).join('');
  const tabs = ['pregled', 'projekti', 'provjera', 'kalendar'].map(k => { const n = NAV.find(x => x[0] === k); return `<a href="${navHref(k)}" ${k === active ? 'aria-current="page"' : ''}>${ic(n[2], 22)}<span>${k === 'provjera' ? 'Provjera' : n[1]}</span>${k === 'provjera' && rc ? `<em>${rc}</em>` : ''}</a>`; }).join('')
    + `<button type="button" data-act="more" ${['sabloni', 'tim', 'izvjestaji'].includes(active) ? 'aria-current="page"' : ''}>${ic('more', 22)}<span>Više</span></button>`;
  return `<div class="ms">
  <aside class="rail" aria-label="Meni">
    <a class="mark" href="#/v/" aria-label="Proov, pregled">${mk(30)}<span class="wordm rl">Proov</span></a>
    <div class="org rl"><b>${esc(S.company)}</b><div class="xs mut">Vlasnik, 14 korisnika</div></div>
    <nav class="nav" aria-label="Glavni meni">${nav}</nav>
    <div class="aibox rl"><b>AI provjera fotografija</b><p class="mut">Dodatni paket. Označava mutne ili pogrešne slike prije nego što ih pregledaš.</p><a href="#/v/provjera">Pogledaj primjer</a></div>
  </aside>
  <div class="mm">
    <div class="mtop"><div class="mark">${mk(32)}<span><span class="mt">${esc(title)}</span><span class="xs mut">${longToday()}</span></span></div>
      <button class="ib2" type="button" data-act="new" aria-label="Novi projekat">${ic('plus', 20, 2.2)}</button></div>
    <div class="head wonly"><div><div class="sm mut">${longToday()}</div><h1>${esc(title)}</h1></div>
      <div class="acts">${actions || '<button class="btn btn-p" type="button" data-act="new">Novi projekat</button>'}</div></div>
    ${body}
    <nav class="tabbar" aria-label="Glavni meni">${tabs}</nav>
  </div></div>${newDialog()}${moreDialog()}`;
}

function kpi(label, val, tone, sub) {
  return `<div class="kpi"><div class="sm mut">${label}</div><div class="num ${tone ? 't-' + tone : ''}">${val}</div><div class="xs t-${tone || 'mut'}">${esc(sub)}</div></div>`;
}
function kpis() {
  const act = S.projects.filter(p => p.status !== 'completed');
  const rev = S.projects.filter(p => p.status === 'review');
  const late = act.filter(isLate);
  const ws = weekStart();
  const doneW = S.projects.filter(p => p.status === 'completed' && p.approvedAt && sod(p.approvedAt) >= ws).length;
  const oldest = rev.map(p => p.submittedAt).sort()[0];
  return `<div class="card kpis">
    ${kpi('Aktivni projekti', act.length, '', act.filter(p => p.status === 'planned').length + ' planirano')}
    ${kpi('Čeka tvoju provjeru', rev.length, rev.length ? 'org' : '', oldest ? 'Najduže čeka ' + dur(oldest) : 'Ništa ne čeka')}
    ${kpi('Kasni s rokom', late.length, late.length ? 'red' : '', late.length ? late.map(p => p.name).join(', ') : 'Sve u roku')}
    ${kpi('Završeno ove sedmice', S.doneBase + doneW, 'grn', 'Svi sa foto-dokazom')}</div>`;
}
function attRev(p) {
  const ts = p.tasks.filter(t => t.photo);
  const flag = p.tasks.find(t => t.aiFlag);
  const th = ts.slice(0, 3).map(t => `<img src="${photoSrc(t)}" alt="" class="${t.aiFlag ? 'flag' : ''}">`).join('') + (ts.length > 3 ? `<span class="more">+${ts.length - 3}</span>` : '');
  const ok = p.tasks.every(t => t.status === 'done');
  return `<div class="card att"><div class="sb"><span class="pill p-rev">Čeka provjeru</span><span class="xs ${dur(p.submittedAt).includes('h') ? 't-org b6' : 'mut'}">predano ${fDT(p.submittedAt)}</span></div>
    <div><div class="ttl">${esc(p.name)}</div><div class="sm mut">${esc(p.scope)}, ${esc(teamLabel(p.team))}</div></div>
    <div class="thumbs">${th}</div>
    <div class="sm ${flag ? 't-red b6' : 'mut'}">${flag ? `AI: „${esc(flag.title)}“, ${esc(flag.aiFlag.toLowerCase())}` : `Svih ${p.tasks.length} zadataka ima fotografiju`}</div>
    <div class="acts"><a class="btn btn-p grow" href="#/v/p/${p.id}">Pregledaj ${p.tasks.length} dokaza</a><button class="btn btn-o" type="button" data-act="approve" data-p="${p.id}" ${ok ? '' : 'disabled'}>Odobri</button></div></div>`;
}
function attLate(p) {
  const g = prog(p);
  return `<div class="card att lateb"><div class="sb"><span class="pill p-late">Kasni ${daysLate(p)}</span><span class="xs mut">rok bio ${fD(p.due)}</span></div>
    <div><div class="ttl">${esc(p.name)}</div><div class="sm mut">${esc(p.scope)}, ${esc(teamLabel(p.team))}</div></div>
    ${segs(p)}
    <div class="sm c2">${g.done} od ${g.total} zadataka dokumentovano.${g.pend ? ` ${g.pend} ${pl(g.pend, 'fotografija čeka', 'fotografije čekaju', 'fotografija čeka')} slanje jer ekipa nema signal.` : ''}${g.rej ? ` ${g.rej} ${pl(g.rej, 'zadatak je vraćen', 'zadatka su vraćena', 'zadataka je vraćeno')} na doradu.` : ''}</div>
    <div class="acts"><a class="btn btn-p grow" href="#/v/p/${p.id}">Otvori projekat</a><button class="btn btn-o" type="button" data-act="extend" data-p="${p.id}">Pomjeri rok</button></div></div>`;
}
function attention(onlyReview) {
  const rev = S.projects.filter(p => p.status === 'review').sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  const late = onlyReview ? [] : S.projects.filter(p => isLate(p) && p.status !== 'review');
  const items = rev.map(attRev).concat(late.map(attLate));
  return `<section class="stack"><h2 class="h2">${onlyReview ? 'Predano na provjeru' : 'Treba tvoju odluku'}</h2>
    ${items.length ? `<div class="grid3">${items.join('')}</div>` : '<div class="card empty">Ništa ne čeka tvoju odluku. Kad ekipa preda projekat, pojavit će se ovdje.</div>'}</section>`;
}
function projectsSec(list, title, more) {
  const rows = list.map(p => { const g = prog(p); return `<tr class="click" data-href="#/v/p/${p.id}"><td><a class="tl" href="#/v/p/${p.id}">${esc(p.name)}</a><div class="xs mut">${esc(p.scope)}</div></td><td class="c2">${esc(p.team)}</td><td><div class="segrow">${segs(p)}<span class="cnt">${g.done}/${g.total}</span></div></td><td class="c2 tn ${isLate(p) ? 't-red' : ''}">${fD(p.due)}</td><td>${pill(p)}</td></tr>`; }).join('');
  const cards = list.map(p => { const g = prog(p); return `<a class="pcard" href="#/v/p/${p.id}"><div class="sb"><b>${esc(p.name)}</b>${pill(p)}</div><div class="sm mut">${esc(p.scope)}, ${esc(p.team)}</div>${segs(p)}<div class="sb sm c2"><span>${g.done} od ${g.total} s fotografijom</span><span class="${isLate(p) ? 't-red' : ''}">Rok ${fD(p.due)}</span></div></a>`; }).join('');
  return `<section class="card sec"><div class="sech"><h2>${title}</h2>${more ? '<a class="lnk" href="#/v/projekti">Svi projekti</a>' : ''}</div>
    ${list.length ? `<table class="pt"><thead><tr><th>Projekat</th><th>Tim</th><th style="width:240px">Foto-dokazi</th><th>Rok</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table><div class="pcards">${cards}</div>` : '<p class="mut">Nema projekata.</p>'}</section>`;
}
function calendarSec(full) {
  const ws = weekStart();
  const days = [0, 1, 2, 3, 4].map(i => new Date(ws.getTime() + i * DAY + 12 * 36e5));
  const end = new Date(ws.getTime() + 5 * DAY - 1);
  const teams = [...new Set(S.projects.map(p => p.team))];
  let r = 2;
  let cells = days.map((d, i) => { const td = sod(d).getTime() === t0().getTime(); return `<div class="dh ${td ? 'tdy' : ''}" style="grid-row:1;grid-column:${i + 2}">${DN[d.getDay()]} ${d.getDate()}.${td ? ', danas' : ''}</div>`; }).join('');
  for (const team of teams) {
    const ps = S.projects.filter(p => p.team === team && p.status !== 'completed' && sod(p.start) <= end && (sod(p.due) >= ws || isLate(p))).sort((a, b) => a.start.localeCompare(b.start));
    const lanes = [];
    const placed = ps.map(p => {
      const s = Math.max(0, dayIdx(p.start, ws));
      const dueI = isLate(p) ? Math.max(dayIdx(p.due, ws), dayIdx(nowIso(), ws)) : dayIdx(p.due, ws);
      const e = Math.max(s, Math.min(4, dueI));
      let li = lanes.findIndex(le => le < s);
      if (li < 0) { li = lanes.length; lanes.push(e); } else lanes[li] = e;
      return { p, s, e, li };
    });
    const nL = Math.max(1, lanes.length);
    cells += `<div class="tm" style="grid-row:${r}/span ${nL};grid-column:1">${esc(team)}${SUBS.includes(team) ? '<div class="xs mut" style="font-weight:400">podizvođač</div>' : ''}</div>`;
    for (const x of placed) {
      const ov = placed.find(y => y !== x && y.s <= x.e && x.s <= y.e);
      cells += `<a class="blk b-${calTone(x.p)} ${ov ? 'ovl' : ''}" href="#/v/p/${x.p.id}" style="grid-row:${r + x.li};grid-column:${x.s + 2}/span ${x.e - x.s + 1}"><b>${esc(x.p.name)}</b><br>${ov ? 'Preklapanje: ' + esc(ov.p.name) : calNote(x.p)}</a>`;
    }
    if (!placed.length) cells += `<div class="blk free" style="grid-row:${r};grid-column:2/span 5">Slobodno cijelu sedmicu</div>`;
    r += nL;
  }
  const todayEnd = new Date(t0().getTime() + DAY - 1);
  const tod = S.projects.filter(p => p.status !== 'completed' && sod(p.start) <= todayEnd && (sod(p.due) >= t0() || isLate(p)));
  const ag = tod.map(p => `<a class="row" href="#/v/p/${p.id}"><span class="dot d-${calTone(p)}"></span><div class="grow"><b>${esc(p.name)}</b><div class="sm mut">${esc(p.team)}</div></div><span class="sm c2" style="text-align:right">${calNote(p)}</span></a>`).join('');
  return `<section class="card sec ${full ? 'full' : ''}"><div class="calwrap"><div class="sech"><h2>Raspored, ${days[0].getDate()}. do ${days[4].getDate()}. ${MN[days[4].getMonth()]}</h2></div><div class="ox"><div class="cal">${cells}</div></div></div>
    <div class="agenda"><h2 class="h2s">Danas na terenu</h2>${ag || '<p class="mut">Danas nema rada na terenu.</p>'}</div></section>`;
}
function activitySec(n) {
  const ev = S.events.slice().sort((a, b) => b.t.localeCompare(a.t)).slice(0, n);
  return `<section class="card sec"><h2 class="h2s">Aktivnost uživo</h2>${ev.map(e => { const p = e.pid && P(e.pid); return `<div class="row"><span class="dot d-${e.k}"></span><div class="grow"><div>${esc(e.text)}</div><div class="xs mut">${p ? esc(p.name) + ', ' : ''}${fDT(e.t)}</div></div></div>`; }).join('')}</section>`;
}
const dashboard = () => kpis() + attention(false) + projectsSec(S.projects.filter(p => p.status !== 'completed'), 'Projekti u toku', true) + `<div class="two">${calendarSec(false)}${activitySec(6)}</div>`;

function reviewPage() {
  const rw = S.projects.filter(p => p.status === 'rework');
  const flagged = S.projects.flatMap(p => p.tasks.filter(t => t.aiFlag).map(t => ({ p, t })));
  return attention(true)
    + `<section class="card sec"><h2 class="h2s">Vraćeno na doradu</h2>${rw.length ? rw.map(p => p.tasks.filter(t => t.status === 'rejected').map(t => `<a class="row" href="#/v/p/${p.id}"><span class="dot d-reject"></span><div class="grow"><b>${esc(t.title)}</b><div class="sm mut">${esc(p.name)}, ${esc(p.team)}</div><div class="sm t-red">„${esc(t.reason)}“</div></div></a>`).join('')).join('') : '<p class="mut">Ništa nije vraćeno na doradu.</p>'}</section>`
    + `<section class="card sec stack"><h2 class="h2s">AI provjera fotografija</h2><p class="c2" style="margin:0">Dodatni paket. AI pregleda svaku fotografiju prije tebe: kvalitet slike, da li slika odgovara opisu zadatka i čitanje teksta sa zapisnika. Sumnjive slike su označene crvenom.</p>
      ${flagged.length ? flagged.map(x => `<a class="row" href="#/v/p/${x.p.id}"><img src="${photoSrc(x.t)}" alt="" style="width:56px;height:42px;object-fit:cover;border-radius:6px;flex:none"><div class="grow"><b>${esc(x.t.title)}</b><div class="sm t-red">${esc(x.t.aiFlag)}</div><div class="xs mut">${esc(x.p.name)}</div></div></a>`).join('') : '<p class="mut">Trenutno nema označenih fotografija.</p>'}</section>`;
}
function templatesPage() {
  return `<div class="grid3">${TPL.map(t => `<section class="card sec stack"><div><h2 class="h2s">${esc(t.name)}</h2><div class="sm mut">${t.tasks.length} obaveznih zadataka, svaki traži fotografiju</div></div>
    <ol class="steps sm">${t.tasks.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <button class="btn btn-o" type="button" data-act="new" data-tpl="${t.id}">Novi projekat iz šablona</button></section>`).join('')}</div>`;
}
function teamPage() {
  return `<section class="card sec"><table class="pt" style="display:table"><thead><tr><th>Tim</th><th>Članovi</th><th>Vrsta</th><th>Aktivni projekti</th></tr></thead><tbody>
    ${TEAMS.map(([n, m, k]) => `<tr><td><b>${esc(n)}</b></td><td class="c2">${esc(m)}</td><td class="c2">${esc(k)}</td><td class="tn">${S.projects.filter(p => p.team === n && p.status !== 'completed').length}</td></tr>`).join('')}</tbody></table>
    <p class="sm mut" style="margin:14px 0 0">Radnici i podizvođači vide samo projekte koji su im dodijeljeni. Za njih nema administracije: otvore link, slikaju, predaju.</p></section>`;
}
function reportsPage() {
  const done = S.projects.filter(p => p.status === 'completed');
  const rest = S.projects.filter(p => p.status === 'review');
  const row = (p, lbl) => `<a class="row" href="#/izvjestaj/${p.id}"><span class="dot d-${p.status === 'completed' ? 'approve' : 'submit'}"></span><div class="grow"><b>${esc(p.name)}</b><div class="sm mut">${esc(p.scope)}, ${esc(p.team)}${p.approvedAt ? ', odobreno ' + fDT(p.approvedAt) : ''}</div></div><span class="lnk">${lbl}</span></a>`;
  return `<section class="card sec"><h2 class="h2s">Spremni izvještaji</h2>${done.length ? done.map(p => row(p, 'Otvori PDF')).join('') : '<p class="mut">Još nema odobrenih projekata u ovom demu. Odobri projekat koji čeka provjeru i izvještaj se pojavljuje ovdje.</p>'}</section>
    <section class="card sec"><h2 class="h2s">Nacrti, čeka odobrenje</h2>${rest.length ? rest.map(p => row(p, 'Nacrt')).join('') : '<p class="mut">Nema nacrta.</p>'}</section>`;
}

function mProject(id) {
  const p = P(id);
  if (!p) return { title: 'Projekat nije pronađen', body: '<p><a href="#/v/projekti">Nazad na projekte</a></p>' };
  const g = prog(p);
  const canApprove = p.status === 'review' && g.done === g.total;
  const actions = p.status === 'completed' ? `<a class="btn btn-g" href="#/izvjestaj/${p.id}">Otvori PDF izvještaj</a>`
    : p.status === 'review' ? `<a class="btn btn-o" href="#/izvjestaj/${p.id}">Nacrt izvještaja</a><button class="btn btn-g" type="button" data-act="approve" data-p="${p.id}" ${canApprove ? '' : 'disabled'}>Odobri i napravi izvještaj</button>`
    : `<a class="btn btn-o" href="#/izvjestaj/${p.id}">Nacrt izvještaja</a>`;
  const stamps = [['Kreirano', p.createdAt], ['Početak rada', p.startedAt], ['Predano na provjeru', p.submittedAt], ['Odobreno', p.approvedAt]];
  let banner = '';
  if (p.status === 'review') banner = `<div class="banner b-warn">Ekipa je predala projekat ${fDT(p.submittedAt)}. Pregledaj fotografije, vrati pogrešne na doradu ili odobri cijeli projekat.</div>`;
  else if (p.status === 'rework') banner = `<div class="banner b-bad">${g.rej} ${pl(g.rej, 'zadatak je vraćen', 'zadatka su vraćena', 'zadataka je vraćeno')} na doradu. Ekipa mora ponovo slikati prije nove predaje.</div>`;
  else if (p.status === 'completed') banner = `<div class="banner b-ok">Projekat je odobren ${fDT(p.approvedAt)}. Izvještaj je spreman za primopredaju.</div>`;
  else if (g.pend) banner = `<div class="banner b-warn">${ic('nosig')}<span>${g.pend} ${pl(g.pend, 'fotografija čeka', 'fotografije čekaju', 'fotografija čeka')} slanje s telefona ekipe. Pojavit će se čim ekipa uhvati signal.</span></div>`;
  const body = `<a class="lnk back" href="#/v/projekti">${ic('back', 16, 2.2)} Svi projekti</a>
  <section class="card sec phead"><div class="sb"><div><div class="c2">${esc(p.scope)}, ${esc(teamLabel(p.team))}</div><div class="sm mut">${esc(p.address)}</div></div>${pill(p)}</div>
    <div class="segrow big">${segs(p)}<span class="cnt">${g.done}/${g.total}</span></div>
    <dl class="stamps">${stamps.map(([l, v]) => `<div><dt>${l}</dt><dd>${v ? fDT(v) : 'Još nije'}</dd></div>`).join('')}<div><dt>Rok</dt><dd class="${isLate(p) ? 't-red' : ''}">${fD(p.due)}${isLate(p) ? ', kasni ' + daysLate(p) : ''}</dd></div></dl></section>
  ${banner}
  <div class="monly acts mact">${actions}</div>
  <div class="tgrid">${p.tasks.map(t => taskCardM(p, t)).join('')}</div>`;
  return { title: p.name, body, actions };
}
function taskCardM(p, t) {
  const img = t.photo ? `<button type="button" class="ph" data-act="zoom" data-p="${p.id}" data-t="${t.id}" aria-label="Uvećaj fotografiju: ${esc(t.title)}"><img src="${photoSrc(t)}" alt=""></button>` : '<div class="ph none">Nema fotografije</div>';
  const st = { done: ['Dokumentovano', 'p-done'], rejected: ['Vraćeno', 'p-rew'], pending: ['Čeka slanje', 'p-rev'], todo: ['Nije urađeno', 'p-plan'] }[t.status];
  const canRej = ['review', 'in_progress', 'rework'].includes(p.status) && t.status === 'done';
  const form = ui.rejecting === t.id ? `<form class="rej" data-form="reject" data-p="${p.id}" data-t="${t.id}"><label for="rr">Šta ekipa treba popraviti?</label><textarea id="rr" name="reason" rows="2" required placeholder="npr. Spoj se ne vidi, slikaj izbliza"></textarea><div class="acts"><button class="btn btn-r" type="submit">Vrati na doradu</button><button class="btn btn-o" type="button" data-act="cancel-rej">Odustani</button></div></form>` : '';
  return `<div class="card tc">${img}<div class="tcb"><div class="sb"><b>${esc(t.title)}</b><span class="pill ${st[1]}">${st[0]}</span></div>
    ${t.doneAt ? `<div class="xs mut">${t.by ? esc(t.by) + ', ' : ''}${fDT(t.doneAt)}</div>` : ''}
    ${t.aiFlag ? `<div class="ai">AI provjera: ${esc(t.aiFlag)}</div>` : ''}
    ${t.status === 'rejected' && t.reason ? `<div class="sm t-red">„${esc(t.reason)}“</div>` : ''}
    ${canRej && ui.rejecting !== t.id ? `<button class="btn btn-o sm2" type="button" data-act="rej" data-t="${t.id}">Vrati na doradu</button>` : ''}${form}</div></div>`;
}

function newDialog() {
  const iso = d => { const x = new Date(t0().getTime() + d * DAY); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); };
  return `<dialog id="newdlg" aria-labelledby="newh"><form class="dlg" data-form="new">
    <h2 id="newh">Novi projekat</h2>
    <div class="fld"><label for="nf-name">Naziv projekta</label><input id="nf-name" name="name" required placeholder="npr. Stan Dobrinja, kupatilo"></div>
    <div class="fld"><label for="nf-addr">Adresa</label><input id="nf-addr" name="address" placeholder="Ulica i broj"></div>
    <div class="fld"><label for="nf-tpl">Šablon zadataka</label><select id="nf-tpl" name="tpl">${TPL.map(t => `<option value="${t.id}">${esc(t.name)} (${t.tasks.length} zadataka)</option>`).join('')}</select></div>
    <div class="fld"><label for="nf-team">Ekipa</label><select id="nf-team" name="team">${TEAMS.map(t => `<option>${esc(t[0])}</option>`).join('')}</select></div>
    <div class="frow2"><div class="fld"><label for="nf-s">Početak</label><input id="nf-s" type="date" name="start" value="${iso(0)}" required></div><div class="fld"><label for="nf-d">Rok</label><input id="nf-d" type="date" name="due" value="${iso(5)}" required></div></div>
    <div class="acts" style="justify-content:flex-end"><button class="btn btn-o" type="button" data-act="close-dlg">Odustani</button><button class="btn btn-p" type="submit">Napravi projekat</button></div>
  </form></dialog>`;
}
function moreDialog() {
  return `<dialog id="moredlg" aria-label="Više"><div class="dlg"><h2>Više</h2><div class="morel">
    <a href="#/v/sabloni">${ic('list')} Šabloni zadataka</a><a href="#/v/tim">${ic('team')} Tim i podizvođači</a><a href="#/v/izvjestaji">${ic('file')} Izvještaji</a>
    <button type="button" data-act="new">${ic('plus')} Novi projekat</button><a href="#/r">${ic('user')} Otvori kao radnik</a></div>
    <button class="btn btn-o" type="button" data-act="close-dlg">Zatvori</button></div></dialog>`;
}

function managerPage(k, id) {
  if (k === 'p' && id) { const d = mProject(id); return shell('projekti', d.title, d.body, d.actions); }
  const pages = {
    pregled: ['Pregled', dashboard],
    projekti: ['Projekti', () => projectsSec(S.projects.filter(p => p.status !== 'completed'), 'Aktivni projekti') + projectsSec(S.projects.filter(p => p.status === 'completed'), 'Završeni projekti')],
    provjera: ['Provjera dokaza', reviewPage],
    kalendar: ['Kalendar', () => calendarSec(true) + activitySec(8)],
    sabloni: ['Šabloni zadataka', templatesPage],
    tim: ['Tim i podizvođači', teamPage],
    izvjestaji: ['Izvještaji', reportsPage]
  };
  const key = pages[k] ? k : 'pregled';
  return shell(key, pages[key][0], pages[key][1]());
}

/* ---------- worker ---------- */
const offBanner = () => `<div class="banner b-warn mx">${ic('nosig')}<span><b>Bez signala.</b> Fotografije se čuvaju na telefonu i šalju se same kad se signal vrati.</span></div>`;
function wHome() {
  const list = S.projects.filter(p => WORKER.teams.includes(p.team) && p.status !== 'completed').sort((a, b) => ({ rework: 0, in_progress: 1, planned: 2, review: 3 }[a.status] - { rework: 0, in_progress: 1, planned: 2, review: 3 }[b.status]));
  return `<div class="ws"><header class="wh"><div class="top">${mk(36)}<div class="grow"><h1 class="wt">Moji projekti</h1><div class="xs wsub">${WORKER.name}, ${WORKER.teams.join(' i ')}</div></div></div></header>
  ${offline() ? offBanner() : ''}
  <div class="wl" style="padding-top:14px">${list.map(p => { const g = prog(p); return `<a class="card wp" href="#/r/p/${p.id}"><div class="sb"><b>${esc(p.name)}</b>${pill(p)}</div><div class="sm mut">${esc(p.scope)}, ${esc(p.address)}</div>${segs(p)}<div class="sb sm c2"><span>${g.done} od ${g.total} s fotografijom</span><span>Rok ${fD(p.due)}</span></div></a>`; }).join('') || '<p class="mut">Nemaš dodijeljenih projekata.</p>'}</div></div>`;
}
function wTaskItem(p, t, locked) {
  const href = `#/r/z/${p.id}/${t.id}`;
  if (t.status === 'rejected') return `<div class="card task rej"><div class="sb"><b>${esc(t.title)}</b><span class="pill p-rew">Vraćeno</span></div><div class="sm t-red">Menadžer: „${esc(t.reason || '')}“</div>${locked ? '' : `<a class="btn btn-r btn-lg" href="${href}">${ic('cam', 20, 2)} Slikaj ponovo</a>`}</div>`;
  if (t.status === 'done' || t.status === 'pending') return `<a class="card task" href="${href}"><img src="${photoSrc(t)}" alt=""><div class="grow"><b class="c2">${esc(t.title)}</b><div class="xs mut">${t.status === 'pending' ? 'Sačuvano na telefonu, čeka signal' : 'Završeno ' + fDT(t.doneAt)}</div></div>${t.status === 'pending' ? `<span class="okw" role="img" aria-label="Čeka slanje">${ic('nosig', 16, 2)}</span>` : `<span class="ok" role="img" aria-label="Završeno">${ic('check', 16, 3)}</span>`}</a>`;
  return `<div class="card task"><div class="grow"><b>${esc(t.title)}</b><div class="xs mut">Obavezno, 1 fotografija</div></div>${locked ? '' : `<a class="btn btn-p" href="${href}">${ic('cam', 18, 2)} Slikaj</a>`}</div>`;
}
function wProject(id) {
  const p = P(id);
  if (!p) return `<div class="ws"><div class="wl" style="padding-top:20px"><p>Projekat nije pronađen.</p><a href="#/r">Nazad</a></div></div>`;
  const g = prog(p), pct = Math.round(g.done / g.total * 100);
  const locked = p.status === 'review' || p.status === 'completed';
  const f = ui.filter;
  const shown = p.tasks.filter(t => f === 'all' || (f === 'todo' && (t.status === 'todo' || t.status === 'pending')) || (f === 'rejected' && t.status === 'rejected') || (f === 'done' && t.status === 'done'))
    .sort((a, b) => ({ rejected: 0, todo: 1, pending: 2, done: 3 }[a.status] - { rejected: 0, todo: 1, pending: 2, done: 3 }[b.status]));
  const chips = [['all', 'Sve', g.total], ['todo', 'Za uraditi', g.todo + g.pend], ['rejected', 'Vraćeno', g.rej], ['done', 'Gotovo', g.done]]
    .map(([k, l, c]) => `<button type="button" class="chip ${k === 'rejected' && c ? 'chip-r' : ''}" data-act="filter" data-f="${k}" aria-pressed="${f === k}">${l} ${c}</button>`).join('');
  const missing = g.todo + g.rej;
  let foot;
  if (p.status === 'review') foot = `<div class="banner b-info">Predano na provjeru ${fDT(p.submittedAt)}. Menadžer pregleda fotografije.</div>`;
  else if (p.status === 'completed') foot = `<div class="banner b-ok">Projekat je odobren ${fDT(p.approvedAt)}.</div>`;
  else if (!missing && !g.pend) foot = `<button class="btn btn-g btn-lg" type="button" data-act="submit" data-p="${p.id}">${ic('check', 20, 2.6)} Završi i predaj projekat</button><div class="xs mut ctr">Svi zadaci imaju fotografiju</div>`;
  else foot = `<button class="btn btn-lg" type="button" disabled>${ic('lock', 18, 2)} Završi projekat</button><div class="xs mut ctr">${missing ? `Zaključano, još ${missing} ${pl(missing, 'zadatak', 'zadatka', 'zadataka')} bez fotografije` : `Čeka slanje ${g.pend} ${pl(g.pend, 'fotografije', 'fotografije', 'fotografija')}`}</div>`;
  return `<div class="ws"><header class="wh"><div class="top"><a class="ib" href="#/r" aria-label="Nazad na moje projekte">${ic('back', 20, 2.2)}</a><div class="grow"><h1 class="wt">${esc(p.name)}</h1><div class="xs wsub">${esc(p.scope)}, ${esc(p.address)}</div></div></div>
    <div><div class="sb sm"><span>${g.done} od ${g.total} zadataka s fotografijom</span><b class="wpct">${pct}%</b></div><div style="margin-top:8px;display:flex">${segs(p, 'wseg')}</div></div></header>
  ${offline() ? offBanner() : ''}
  ${p.status === 'rework' && g.rej ? `<div class="banner b-bad mx">Menadžer je vratio ${g.rej} ${pl(g.rej, 'zadatak', 'zadatka', 'zadataka')} na doradu.</div>` : ''}
  <div class="chips" role="group" aria-label="Filter zadataka">${chips}</div>
  <div class="wl">${shown.map(t => wTaskItem(p, t, locked)).join('') || '<p class="mut sm">Nema zadataka u ovom filteru.</p>'}</div>
  <footer class="wf">${foot}</footer></div>`;
}
function wTask(pid, tid) {
  const p = P(pid), t = p && p.tasks.find(x => x.id === tid);
  if (!t) return `<div class="ws"><div class="wl" style="padding-top:20px"><p>Zadatak nije pronađen.</p><a href="#/r">Nazad</a></div></div>`;
  const i = p.tasks.indexOf(t) + 1;
  const d = ui.draft && ui.draft.tid === tid ? ui.draft : null;
  const locked = p.status === 'review' || p.status === 'completed';
  const cl = (t.checklist || DEFAULT_CL).map(x => `<li>${ic('check', 14, 3)}<span>${esc(x)}</span></li>`).join('');
  let shot;
  if (d) shot = `<div class="shot has"><img src="${d.src}" alt="Nova fotografija: ${esc(t.title)}"></div><div class="xs mut">Snimljeno sad${d.orig ? `, kompresovano s ${fmtB(d.orig)} na ${fmtB(d.size)}` : ''}</div>${d.issues.length ? `<div class="banner b-warn">${esc(d.issues.join('. '))}. Provjeri da li se sve vidi ili slikaj ponovo.</div>` : ''}`;
  else if (t.photo) shot = `<div class="shot has ${t.status === 'rejected' ? 'old' : ''}"><img src="${photoSrc(t)}" alt="Fotografija: ${esc(t.title)}"></div><div class="xs mut">${t.status === 'rejected' ? 'Stara fotografija, vraćena na doradu' : t.status === 'pending' ? 'Sačuvano na telefonu, čeka signal' : 'Poslano ' + fDT(t.doneAt) + (t.by ? ', ' + esc(t.by) : '')}</div>`;
  else shot = `<label class="shot" for="cam">${ic('cam', 40, 1.6)}<span>Dodirni da slikaš</span><span class="xs mut" style="font-weight:400">Otvara kameru telefona</span></label>`;
  let foot;
  if (locked) foot = '<div class="banner b-info">Projekat je predan na provjeru, izmjene nisu moguće.</div>';
  else if (d) foot = `<div class="frow"><label class="btn btn-o btn-lg" for="cam">${ic('cam', 18, 2)} Ponovo</label><button class="btn btn-g btn-lg grow" type="button" data-act="confirm" data-p="${pid}" data-t="${tid}">Potvrdi zadatak</button></div>`;
  else if (t.photo && t.status !== 'rejected') foot = `<label class="btn btn-o btn-lg" for="cam">${ic('cam', 18, 2)} Zamijeni fotografiju</label>`;
  else foot = `<label class="btn btn-p btn-lg" for="cam">${ic('cam', 20, 2)} ${t.status === 'rejected' ? 'Slikaj ponovo' : 'Slikaj'}</label><button class="btn btn-o" type="button" data-act="demo-photo" data-p="${pid}" data-t="${tid}">Nemaš kameru? Ubaci demo sliku</button>`;
  return `<div class="ws"><header class="wh light"><div class="top"><a class="ib" href="#/r/p/${pid}" aria-label="Nazad na listu zadataka">${ic('back', 20, 2.2)}</a><div class="grow"><div class="xs wsub">Zadatak ${i} od ${p.tasks.length}, ${esc(p.name)}</div><h1 class="wt">${esc(t.title)}</h1></div></div></header>
  ${offline() ? offBanner() : ''}
  <div class="wl pt2">
    ${t.status === 'rejected' && !d ? `<div class="banner b-bad">Vraćeno: „${esc(t.reason || '')}“</div>` : ''}
    <div class="card cl"><div class="sm b6 mut">Fotografija mora prikazati</div><ul>${cl}</ul></div>
    ${shot}
    ${locked ? '' : `<input id="cam" class="vh" type="file" accept="image/*" capture="environment" data-act="file" data-p="${pid}" data-t="${tid}">`}
  </div>
  <footer class="wf">${foot}</footer></div>`;
}

/* ---------- report ---------- */
function report(id) {
  const p = P(id);
  if (!p) return '<main class="rep-wrap"><p>Projekat nije pronađen. <a href="#/v/">Nazad</a></p></main>';
  const g = prog(p), draft = p.status !== 'completed';
  const st = [['Kreirano', p.createdAt], ['Početak rada', p.startedAt], ['Predano na provjeru', p.submittedAt], ['Odobreno', p.approvedAt]];
  return `<main class="rep-wrap"><div class="rep-bar noprint"><a class="btn btn-o" href="#/v/p/${p.id}">${ic('back', 16, 2.2)} Nazad na projekat</a><button class="btn btn-p" type="button" data-act="print">Preuzmi PDF</button></div>
  <article class="rep">
    ${draft ? '<div class="draft">Nacrt. Projekat još nije odobren.</div>' : ''}
    <header class="rh"><div class="mark">${mk(30)}<span class="wordm">Proov</span></div><div class="xs mut">Izvještaj br. ${esc(p.id.slice(-6).toUpperCase())}<br>Generisano ${fFull(nowIso())}</div></header>
    <h1>Izvještaj o izvršenim radovima</h1>
    <table class="rinfo"><tr><th>Projekat</th><td>${esc(p.name)}</td><th>Izvođač</th><td>${esc(S.company)}</td></tr>
      <tr><th>Vrsta radova</th><td>${esc(p.scope)}</td><th>Ekipa</th><td>${esc(teamLabel(p.team))}</td></tr>
      <tr><th>Adresa</th><td>${esc(p.address)}</td><th>Rok</th><td>${fD(p.due)}${new Date(p.due).getFullYear()}.</td></tr></table>
    <h2>Vremenski zapis</h2>
    <table class="rinfo">${st.map(([l, v]) => `<tr><th>${l}</th><td>${v ? fFull(v) : 'Još nije'}</td></tr>`).join('')}</table>
    <h2>Zadaci i foto-dokazi, ${g.done} od ${g.total}</h2>
    <div class="rtasks">${p.tasks.map((t, i) => `<figure class="rtask">${t.photo && t.status !== 'rejected' ? `<img src="${photoSrc(t)}" alt="Fotografija: ${esc(t.title)}">` : `<div class="ph none">${t.status === 'rejected' ? 'Vraćeno na doradu' : 'Nema fotografije'}</div>`}<figcaption><b>${i + 1}. ${esc(t.title)}</b><span>${t.doneAt && t.status !== 'todo' ? fFull(t.doneAt) : 'Nije urađeno'}${t.by ? ', ' + esc(t.by) : ''}</span></figcaption></figure>`).join('')}</div>
    <div class="sign"><div><span></span>Izvođač, ${esc(S.company)}</div><div><span></span>Investitor ili nadzor</div></div>
  </article></main>`;
}

/* ---------- actions ---------- */
let toastT;
function toast(msg, href, label) {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = esc(msg) + (href ? `<a href="${href}">${esc(label)}</a>` : '');
  el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), href ? 7000 : 3200);
}
function approve(p) {
  if (!p || p.status !== 'review' || p.tasks.some(t => t.status !== 'done')) return;
  p.status = 'completed'; p.approvedAt = nowIso();
  log(p, 'approve', `Projekat „${p.name}“ odobren, izvještaj spreman`);
  save(); render(); toast('Projekat odobren. Izvještaj je spreman.', `#/izvjestaj/${p.id}`, 'Otvori izvještaj');
}
function reject(p, t, reason) {
  if (!reason) return;
  t.status = 'rejected'; t.reason = reason; t.aiFlag = null; p.status = 'rework'; ui.rejecting = null;
  log(p, 'reject', `Vraćeno: „${t.title}“. ${reason}`);
  save(); render(); toast('Zadatak je vraćen ekipi na doradu');
}
function submit(p) {
  const g = prog(p);
  if (!p || g.done !== g.total) return;
  p.status = 'review'; p.submittedAt = nowIso();
  log(p, 'submit', `${WORKER.name} je predao projekat na provjeru`);
  save(); render(); toast('Projekat je predan na provjeru');
}
function confirmShot(p, tid) {
  const t = p && p.tasks.find(x => x.id === tid), d = ui.draft;
  if (!t || !d || d.tid !== tid) return;
  const off = offline(), now = nowIso();
  t.photo = d.src; t.status = off ? 'pending' : 'done'; t.doneAt = now; t.by = WORKER.name; t.reason = null; t.aiFlag = null;
  if (p.status === 'planned') { p.status = 'in_progress'; p.startedAt = now; log(p, 'start', `${WORKER.name} je započeo rad`); }
  log(p, off ? 'offline' : 'photo', off ? `${WORKER.name}: „${t.title}“ čeka slanje (bez signala)` : `${WORKER.name} je fotografisao „${t.title}“`);
  ui.draft = null; delete photoCache[t.id];
  save();
  location.hash = `#/r/p/${p.id}`;
  toast(off ? 'Sačuvano na telefonu, šalje se kad bude signala' : 'Zadatak je potvrđen');
}
function flush() {
  if (offline()) return;
  let n = 0;
  S.projects.forEach(p => { if (WORKER.teams.includes(p.team)) p.tasks.forEach(t => { if (t.status === 'pending') { t.status = 'done'; n++; } }); });
  if (n) { log(null, 'sync', `Signal vraćen, poslano ${n} ${pl(n, 'fotografija', 'fotografije', 'fotografija')}`); save(); render(); toast(`Signal vraćen, poslano ${n} ${pl(n, 'fotografija', 'fotografije', 'fotografija')}`); }
}
function zoom(src, cap) {
  let d = document.getElementById('zoomdlg');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'zoomdlg'; d.className = 'zdlg'; document.body.appendChild(d);
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  }
  d.innerHTML = `<figure><img src="${src}" alt="${esc(cap)}"><figcaption><span>${esc(cap)}</span><button class="btn btn-o" type="button" data-close>Zatvori</button></figcaption></figure>`;
  d.showModal();
}

/* ---------- router ---------- */
function render() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [a, b, c, d] = parts;
  const key = parts.join('/');
  const changed = key !== ui.last;
  if (changed) { ui.rejecting = null; if (!(a === 'r' && b === 'z')) ui.draft = null; if (!(a === 'r' && b === 'p')) ui.filter = 'all'; }
  let html;
  if (a === 'v') html = managerPage(b || 'pregled', c);
  else if (a === 'r') html = b === 'p' && c ? wProject(c) : b === 'z' && c && d ? wTask(c, d) : wHome();
  else if (a === 'izvjestaj' && b) html = report(b);
  else html = home();
  app.innerHTML = demobar(a) + html;
  if (changed) {
    ui.last = key; window.scrollTo(0, 0);
    const h = app.querySelector('h1');
    document.title = (h && a ? h.textContent.trim() + ' – ' : '') + 'Proov prototip';
  }
}

app.addEventListener('click', e => {
  const tr = e.target.closest('tr[data-href]');
  if (tr && !e.target.closest('a,button')) { location.hash = tr.dataset.href; return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act, p = el.dataset.p ? P(el.dataset.p) : null;
  switch (act) {
    case 'reset': localStorage.removeItem(KEY); S = seed(); save(); Object.keys(photoCache).forEach(k => delete photoCache[k]); ui.draft = null; render(); toast('Demo je vraćen na početak'); break;
    case 'filter': ui.filter = el.dataset.f; render(); break;
    case 'rej': ui.rejecting = el.dataset.t; render(); setTimeout(() => { const x = document.getElementById('rr'); if (x) x.focus(); }); break;
    case 'cancel-rej': ui.rejecting = null; render(); break;
    case 'approve': approve(p); break;
    case 'extend': if (p) { p.due = new Date(new Date(p.due).getTime() + 3 * DAY).toISOString(); log(p, 'extend', `Rok pomjeren na ${fD(p.due)}`); save(); render(); toast('Rok je pomjeren na ' + fD(p.due)); } break;
    case 'submit': submit(p); break;
    case 'confirm': confirmShot(p, el.dataset.t); break;
    case 'demo-photo': { const t = p && p.tasks.find(x => x.id === el.dataset.t); if (t) { ui.draft = { tid: t.id, src: genPhoto(uid('d'), t.title, nowIso(), 1280, 960), issues: [], size: 0, orig: 0 }; ui.draft.size = Math.round(ui.draft.src.length * 0.75); render(); } break; }
    case 'zoom': { const t = p && p.tasks.find(x => x.id === el.dataset.t); if (t) zoom(photoSrc(t), t.title + (t.doneAt ? ', ' + fDT(t.doneAt) : '')); break; }
    case 'new': { const m = document.getElementById('moredlg'); if (m && m.open) m.close(); const dlg = document.getElementById('newdlg'); if (dlg) { if (el.dataset.tpl) dlg.querySelector('#nf-tpl').value = el.dataset.tpl; dlg.showModal(); } break; }
    case 'more': { const m = document.getElementById('moredlg'); if (m) m.showModal(); break; }
    case 'close-dlg': { const dl = el.closest('dialog'); if (dl) dl.close(); break; }
    case 'print': window.print(); break;
  }
});
app.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset.act === 'offline') {
    S.offline = el.checked; save();
    if (!S.offline) flush();
    render(); toast(S.offline ? 'Simulacija: telefon nema signal' : 'Signal je vraćen');
  }
  if (el.dataset.act === 'file' && el.files && el.files[0]) {
    toast('Obrađujem fotografiju');
    try { const r = await compress(el.files[0]); ui.draft = Object.assign({ tid: el.dataset.t }, r); render(); }
    catch (err) { toast('Fotografiju nije moguće učitati. Pokušaj ponovo.'); }
  }
});
app.addEventListener('submit', e => {
  const f = e.target;
  if (f.dataset.form === 'reject') {
    e.preventDefault();
    const p = P(f.dataset.p), t = p && p.tasks.find(x => x.id === f.dataset.t);
    if (t) reject(p, t, f.reason.value.trim());
  }
  if (f.dataset.form === 'new') {
    e.preventDefault();
    const fd = new FormData(f), tpl = TPL.find(t => t.id === fd.get('tpl')) || TPL[0];
    const day = v => { const [y, m, dd] = String(v).split('-').map(Number); return new Date(y, m - 1, dd, 12).toISOString(); };
    const p = Pj({ name: String(fd.get('name')).trim() || tpl.name, scope: tpl.scope, team: String(fd.get('team')), address: String(fd.get('address')).trim() || 'Adresa nije unesena', start: day(fd.get('start')), due: day(fd.get('due')), status: 'planned', createdAt: nowIso(), tasks: tpl.tasks.map(t => T(t, 'todo')) });
    S.projects.push(p);
    log(p, 'create', `Novi projekat „${p.name}“ iz šablona „${tpl.name}“`);
    save();
    f.closest('dialog').close();
    location.hash = `#/v/p/${p.id}`;
    toast('Projekat je napravljen');
  }
});
window.addEventListener('hashchange', render);
window.addEventListener('online', () => { flush(); render(); });
window.addEventListener('offline', render);
window.addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { S = JSON.parse(e.newValue); render(); } catch (_) { /* ignore */ } } });

load();
render();
})();
