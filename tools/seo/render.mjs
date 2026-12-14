// Runs the real Proov app (public/proov/*.js) in jsdom and returns the HTML of its public screens,
// so the static pages show exactly what the app shows.
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../public/proov');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const SRC = { i18n: read('i18n.js'), legal: read('legal.js'), app: read('app.js') };

export function appWindow(lang) {
  const dom = new JSDOM(`<!doctype html><html lang="${lang}" data-lp><head></head><body><div id="app"></div></body></html>`,
    { url: `https://proovsite.com/${lang}/`, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  const noop = async () => ({ data: { session: null }, error: null });
  w.supabase = { createClient: () => ({ auth: { getSession: noop, onAuthStateChange() {}, refreshSession: noop }, from() { return {}; }, rpc: noop, channel() { return { on() { return this; }, subscribe() { return this; } }; }, removeChannel() {}, functions: { invoke: noop }, storage: { from() { return {}; } } }) };
  w.eval(SRC.i18n); w.eval(SRC.legal);
  // A direct eval at the end of the app's closure lets the build call its render functions.
  const app = SRC.app.replace(/\}\)\(\);\s*$/, 'window.__proov = e => eval(e);\n})();\n');
  if (app === SRC.app) throw new Error('app.js does not end with its closure');
  w.eval(app);
  return w;
}
export const render = (w, expr) => w.__proov(expr);
