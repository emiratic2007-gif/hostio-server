// Cloudflare Worker for the Hostio websites.
// Static pages come from public/; /api/* and /status are passed on to the Hostio server on Supabase.
import { forward } from "./server.js";
import { statusPage } from "./status.js";
import { kvar } from "./kvar.js";
import { proov } from "./proov.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url), path = url.pathname;
    // Proov lives on its own subdomain; the files stay in public/proov/.
    if (url.hostname === "proov.hostio.ba") return proov(request, env, url);
    if (path.startsWith("/api/")) return forward(request, path);
    if (path === "/status") return statusPage(request);
    if (path === "/ai/kvar") return kvar(request, env);   // free Workers AI for the auto-servis demo
    // One canonical host for Google: www.hostio.ba and the workers.dev address redirect to hostio.ba.
    if (url.hostname === "www.hostio.ba" || url.hostname.endsWith(".workers.dev")) {
      return Response.redirect("https://hostio.ba" + path + url.search, 301);
    }
    // hostio.ba/proov/ keeps serving the app: the app itself moves each user to proov.hostio.ba
    // together with their session and any photos still waiting offline.
    if (path.startsWith("/proov")) {
      const res = await env.ASSETS.fetch(request), r = new Response(res.body, res);
      r.headers.set("X-Robots-Tag", "noindex");   // the indexed copy is proov.hostio.ba
      return r;
    }
    return env.ASSETS.fetch(request);
  },
};
