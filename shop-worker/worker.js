// The Unmasked Zodiac shop connector (Cloudflare Worker "unmasked-shop").
// Holds the Printful token as an encrypted secret named PRINTFUL_TOKEN, set in the
// Cloudflare dashboard (Worker > Settings > Variables and Secrets). The token is never
// in this file, never in the website and never sent to the browser.
// Printful token scopes: view and manage orders, view store products, view and manage webhooks.
// Deployed by pasting this file into the Worker's code editor in the Cloudflare dashboard.
const ALLOWED = ["https://unmaskedzodiac.com", "https://www.unmaskedzodiac.com"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const headers = {
      "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : ALLOWED[0],
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Vary": "Origin",
      "Content-Type": "application/json"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers });
    const send = (data, status = 200) => new Response(JSON.stringify(data, null, 2), { status, headers });

    // Connection check: asks Printful for your store's products using the secret token.
    if (url.pathname === "/health") {
      if (!env.PRINTFUL_TOKEN) return send({ ok: false, error: "The PRINTFUL_TOKEN secret is missing" }, 500);
      const r = await fetch("https://api.printful.com/store/products?limit=1", {
        headers: { Authorization: "Bearer " + env.PRINTFUL_TOKEN }
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) return send({ ok: false, printfulStatus: r.status, error: (body.error && body.error.message) || body.result || "Printful said no" }, 502);
      return send({ ok: true, printfulStatus: r.status, products: body.paging ? body.paging.total : (body.result || []).length });
    }

    return send({ ok: true, service: "unmasked-shop" });
  }
};
