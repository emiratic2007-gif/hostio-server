// proovsite.com (and the old proov.hostio.ba): serves the Proov app from public/proov/ at the root of its own host.
const SECURITY = {
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(self), geolocation=(self), microphone=()",
};

const MANIFEST = {
  name: "Proov",
  short_name: "Proov",
  description: "Projekti, raspored i foto-dokaz za terenske ekipe.",
  start_url: "/",
  scope: "/",
  display: "standalone",
  background_color: "#EDF0E8",
  theme_color: "#0E2419",
  icons: [
    { src: "/proov/icon.svg", sizes: "any", type: "image/svg+xml" },
    { src: "/proov/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/proov/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
  ],
};

function secure(res) {
  const r = new Response(res.body, res);
  for (const [k, v] of Object.entries(SECURITY)) r.headers.set(k, v);
  return r;
}

// Static SEO pages (built by tools/seo into public/proov/site/): /de/, /en/, /bs/, /fr/, /it/ and their subpages.
const LANG_PATH = /^\/(de|en|bs|fr|it)(\/.*)?$/;
const html = res => { const r = secure(res); r.headers.set("Content-Type", "text/html; charset=utf-8"); r.headers.set("Cache-Control", "public, max-age=0, must-revalidate"); return r; };
async function notFound(request, env, url) {
  const res = await env.ASSETS.fetch(new Request(new URL("/proov/site/404.html", url), request));
  return html(new Response(res.body, { status: 404, headers: res.headers }));
}

export async function proov(request, env, url) {
  const path = url.pathname;
  if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
  if (LANG_PATH.test(path)) {
    if (!path.endsWith("/")) return Response.redirect(url.origin + path + "/" + url.search, 301);
    const res = await env.ASSETS.fetch(new Request(new URL("/proov/site" + path + "index.html", url), request));
    return res.ok ? html(res) : notFound(request, env, url);
  }
  // The build output is only reachable under its clean addresses.
  if (path.startsWith("/proov/site/")) {
    const clean = path.slice("/proov/site".length).replace(/index\.html$/, "");
    return LANG_PATH.test(clean) ? Response.redirect(url.origin + clean, 301) : notFound(request, env, url);
  }
  if (path === "/" || path === "/index.html") {
    const res = await env.ASSETS.fetch(new Request(new URL("/proov/", url), request));
    const r = secure(res);
    r.headers.set("Cache-Control", "no-cache");
    return r;
  }
  // Old-style links (/proov/#/...) on the new host: the fragment survives the redirect.
  if (path === "/proov" || path === "/proov/" || path === "/proov/index.html") return Response.redirect(url.origin + "/", 301);
  if (path === "/proov/manifest.webmanifest" || path === "/manifest.webmanifest") {
    return secure(new Response(JSON.stringify(MANIFEST), { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } }));
  }
  if (path === "/sitemap.xml") {
    const res = await env.ASSETS.fetch(new Request(new URL("/proov/site/sitemap.xml", url), request));
    return new Response(res.body, { status: res.status, headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
  }
  if (path === "/robots.txt") return new Response("User-agent: *\nAllow: /\n\nSitemap: https://proovsite.com/sitemap.xml\n", { headers: { "Content-Type": "text/plain", "Cache-Control": "public, max-age=3600" } });
  // Service worker at the root so it can serve the whole app when there is no signal.
  if (path === "/sw.js") {
    const res = await env.ASSETS.fetch(new Request(new URL("/proov/sw.js", url), request));
    const r = secure(res);
    r.headers.set("Content-Type", "text/javascript; charset=utf-8");
    r.headers.set("Cache-Control", "no-cache");
    return r;
  }
  if (path.startsWith("/proov/") || path.startsWith("/assets/fonts/") || path === "/favicon.ico") {
    const r = secure(await env.ASSETS.fetch(request));
    // Versioned files (?v=NN) never change: the browser may keep them for a year without asking again.
    // Vendor files carry their version in the file name; fonts never change.
    if (r.ok && (url.searchParams.has("v") || path.startsWith("/proov/vendor/") || path.endsWith(".woff2"))) r.headers.set("Cache-Control", "public, max-age=31536000, immutable");
    return r;
  }
  // Anything else: a real 404 on proovsite.com; on the old subdomain it belongs to the Hostio site.
  if (url.hostname === "proovsite.com") return notFound(request, env, url);
  return Response.redirect("https://hostio.ba" + path + url.search, 301);
}
