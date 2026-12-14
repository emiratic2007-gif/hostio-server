// Cloudflare Worker for the Hostio websites.
// Static pages come from public/; /api/* and /status are passed on to the Hostio server on Supabase.
import { forward } from "./server.js";
import { statusPage } from "./status.js";
import { kvar } from "./kvar.js";
import { proov } from "./proov.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url), path = url.pathname;
    // Proov lives on its own domain, proovsite.com; the files stay in public/proov/.
    if (url.hostname === "www.proovsite.com") return Response.redirect("https://proovsite.com" + path + url.search, 301);
    if (url.hostname === "proovsite.com") return proov(request, env, url);
    // Old Proov address: still loads the app, which moves each user to proovsite.com
    // together with their session and any photos still waiting offline.
    if (url.hostname === "proov.hostio.ba") {
      if (path === "/robots.txt" || path === "/sitemap.xml" || /^\/(de|en|bs|fr|it)(\/|$)/.test(path)) return Response.redirect("https://proovsite.com" + path, 301);
      const res = await proov(request, env, url), r = new Response(res.body, res);
      r.headers.set("X-Robots-Tag", "noindex");   // the indexed copy is proovsite.com
      return r;
    }
    if (path.startsWith("/api/")) return forward(request, path);
    if (path === "/status") return statusPage(request);
    if (path === "/ai/kvar") return kvar(request, env);   // free Workers AI for the auto-servis demo
    // One canonical host for Google: www.hostio.ba and the workers.dev address redirect to hostio.ba.
    if (url.hostname === "www.hostio.ba" || url.hostname.endsWith(".workers.dev")) {
      return Response.redirect("https://hostio.ba" + path + url.search, 301);
    }
    // hostio.ba/proov/ keeps serving the app: the app itself moves each user to proovsite.com
    // together with their session and any photos still waiting offline.
    // The static Proov pages belong to proovsite.com.
    if (path.startsWith("/proov/site/")) return Response.redirect("https://proovsite.com" + path.slice("/proov/site".length).replace(/index\.html$/, ""), 301);
    if (path.startsWith("/proov")) {
      const res = await env.ASSETS.fetch(request), r = new Response(res.body, res);
      r.headers.set("X-Robots-Tag", "noindex");   // the indexed copy is proovsite.com
      return r;
    }
    return env.ASSETS.fetch(request);
  },
};
