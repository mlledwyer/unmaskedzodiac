// The Unmasked Zodiac shop connector (Cloudflare Worker "unmasked-shop").
//
// What it does
//   GET  /health          Checks that Printful accepts the token.
//   GET  /products        The store's products, sizes, colors, prices and mockups, from Printful.
//   POST /checkout        Makes a Stripe Checkout page for the bag. Prices always come from
//                         Printful here, never from the browser.
//   POST /stripe-webhook  Stripe calls this after a payment. It checks Stripe's signature,
//                         then sends the order to Printful.
//
// Secrets (Worker > Settings > Variables and Secrets, type "Secret"). Never put them in this file,
// in the website or in chat.
//   PRINTFUL_TOKEN         Printful private token (orders, store products, webhooks).
//   STRIPE_SECRET_KEY      Stripe secret key (sk_test_... while testing, sk_live_... when live).
//   STRIPE_WEBHOOK_SECRET  Signing secret of the Stripe webhook (whsec_...).
//
// Settings (plain text variables, all optional)
//   PRINTFUL_CONFIRM   "1" sends paid orders straight to production. Anything else (the default)
//                      makes them drafts that you confirm in the Printful dashboard.
//   SHIP_COUNTRIES     Countries you ship to, comma separated. Default "US".
//   SHIP_CENTS         Flat shipping per order, in cents. Default "600" ($6.00).
//   SHIP_FREE_OVER     Free shipping when the bag is at least this many cents. Default off.
//   STRIPE_TAX         "1" turns on Stripe Tax (set it up in Stripe first). Default off.
//
// Deployed by pasting this file into the Worker's code editor in the Cloudflare dashboard.
const SITE = "https://unmaskedzodiac.com";
const ALLOWED = [SITE, "https://www.unmaskedzodiac.com"];
const PF = "https://api.printful.com";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : (url.pathname === "/products" ? "*" : SITE),
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    const send = (data, status = 200, extra = {}) =>
      new Response(JSON.stringify(data, null, 2), { status, headers: { ...cors, "Content-Type": "application/json", ...extra } });
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    try {
      if (url.pathname === "/health") return health(env, send);
      if (url.pathname === "/products" && request.method === "GET") return products(env, ctx, send, url.searchParams.has("fresh"));
      if (url.pathname === "/checkout" && request.method === "POST") {
        if (!ALLOWED.includes(origin)) return send({ error: "Checkout only works from unmaskedzodiac.com" }, 403);
        return checkout(request, env, send);
      }
      if (url.pathname === "/stripe-webhook" && request.method === "POST") return webhook(request, env);
      return send({ ok: true, service: "unmasked-shop" });
    } catch (e) {
      return send({ error: "Something went wrong in the shop connector", detail: String(e && e.message || e) }, 500);
    }
  }
};

// ---------- Printful ----------
async function pf(env, path, init = {}) {
  if (!env.PRINTFUL_TOKEN) throw new Error("The PRINTFUL_TOKEN secret is missing");
  const r = await fetch(PF + path, { ...init, headers: { Authorization: "Bearer " + env.PRINTFUL_TOKEN, "Content-Type": "application/json", ...(init.headers || {}) } });
  const body = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, body };
}

async function health(env, send) {
  const r = await pf(env, "/store/products?limit=1");
  if (!r.ok) return send({ ok: false, printfulStatus: r.status, error: (r.body.error && r.body.error.message) || r.body.result || "Printful said no" }, 502);
  return send({ ok: true, printfulStatus: r.status, products: r.body.paging ? r.body.paging.total : (r.body.result || []).length, stripe: !!env.STRIPE_SECRET_KEY, webhook: !!env.STRIPE_WEBHOOK_SECRET, confirm: env.PRINTFUL_CONFIRM === "1" });
}

// All products with their variants, trimmed to what the shop pages need.
async function loadProducts(env) {
  const list = await pf(env, "/store/products?limit=100");
  if (!list.ok) throw new Error("Printful products: " + list.status);
  const out = [];
  for (const p of list.body.result || []) {
    if (p.is_ignored) continue;
    const d = await pf(env, "/store/products/" + p.id);
    if (!d.ok) continue;
    const variants = (d.body.result.sync_variants || []).filter(v => !v.is_ignored).map(v => {
      const preview = (v.files || []).find(f => f.type === "preview");
      return {
        id: v.id, name: v.name, color: v.color || "", size: v.size || "",
        price: v.retail_price, currency: v.currency || "USD",
        image: (preview && preview.preview_url) || (v.product && v.product.image) || p.thumbnail_url || "",
        available: !v.availability_status || v.availability_status === "active",
        catalog: v.product && v.product.product_id,
        cv: v.product && v.product.variant_id
      };
    });
    // Printful's catalog has the description and each color's swatch code.
    let details = "";
    const cat = variants[0] && variants[0].catalog;
    if (cat) {
      const c = await fetch(PF + "/products/" + cat).then(r => r.json()).catch(() => null);
      const res = (c && c.result) || {};
      details = (res.product && res.product.description) || "";
      const hex = new Map((res.variants || []).map(x => [x.id, x.color_code]));
      for (const v of variants) { v.hex = hex.get(v.cv) || ""; delete v.cv; }
    }
    out.push({ id: p.id, external_id: p.external_id, name: p.name, thumb: p.thumbnail_url, details, variants });
  }
  return out;
}

async function products(env, ctx, send, fresh) {
  const cache = caches.default, key = new Request("https://cache.unmasked-shop/products-v1");
  if (!fresh) {
    const hit = await cache.match(key);
    if (hit) return send(await hit.json());
  }
  const data = { products: await loadProducts(env), updated: new Date().toISOString() };
  ctx.waitUntil(cache.put(key, new Response(JSON.stringify(data), { headers: { "Cache-Control": "max-age=300" } })));
  return send(data);
}

// ---------- Stripe ----------
function form(obj, prefix, out = []) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object") form(v, key, out);
    else out.push(encodeURIComponent(key) + "=" + encodeURIComponent(v));
  }
  return out.join("&");
}
async function stripe(env, path, params, method = "POST") {
  if (!env.STRIPE_SECRET_KEY) throw new Error("The STRIPE_SECRET_KEY secret is missing");
  const r = await fetch("https://api.stripe.com/v1" + path, {
    method, headers: { Authorization: "Bearer " + env.STRIPE_SECRET_KEY, "Content-Type": "application/x-www-form-urlencoded" },
    body: method === "POST" ? form(params) : undefined
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("Stripe: " + ((body.error && body.error.message) || r.status));
  return body;
}

async function checkout(request, env, send) {
  const body = await request.json().catch(() => ({}));
  const want = (Array.isArray(body.items) ? body.items : []).map(i => ({ id: Number(i.id), q: Math.max(1, Math.min(10, Math.floor(Number(i.q) || 0))) })).filter(i => i.id && i.q);
  if (!want.length) return send({ error: "Your bag is empty" }, 400);
  if (want.length > 20) return send({ error: "That's a lot of things. Please split it into two orders." }, 400);

  const all = await loadProducts(env), byId = new Map();
  for (const p of all) for (const v of p.variants) byId.set(v.id, { p, v });
  const line_items = [], meta = [];
  let subtotal = 0;
  for (const i of want) {
    const hit = byId.get(i.id);
    if (!hit || !hit.v.available) return send({ error: "Something in your bag isn't available right now. Please remove it and try again.", id: i.id }, 409);
    const cents = Math.round(parseFloat(hit.v.price) * 100);
    subtotal += cents * i.q;
    line_items.push({
      quantity: i.q,
      price_data: { currency: (hit.v.currency || "USD").toLowerCase(), unit_amount: cents,
        product_data: { name: hit.v.name || hit.p.name, images: hit.v.image ? { 0: hit.v.image } : undefined, metadata: { printful_variant: hit.v.id } } }
    });
    meta.push(hit.v.id + "x" + i.q);
  }

  const countries = (env.SHIP_COUNTRIES || "US").split(",").map(s => s.trim().toUpperCase()).filter(Boolean);
  const free = env.SHIP_FREE_OVER && subtotal >= Number(env.SHIP_FREE_OVER);
  const ship = free ? 0 : Number(env.SHIP_CENTS || 600);
  const params = {
    mode: "payment",
    line_items: Object.fromEntries(line_items.map((l, n) => [n, l])),
    shipping_address_collection: { allowed_countries: Object.fromEntries(countries.map((c, n) => [n, c])) },
    shipping_options: { 0: { shipping_rate_data: { type: "fixed_amount", display_name: free ? "Free shipping" : "Standard shipping",
      fixed_amount: { amount: ship, currency: "usd" },
      delivery_estimate: { minimum: { unit: "business_day", value: 5 }, maximum: { unit: "business_day", value: 12 } } } } },
    phone_number_collection: { enabled: "false" },
    metadata: { items: meta.join(",") },
    payment_intent_data: { metadata: { items: meta.join(",") } },
    success_url: SITE + "/shop/thanks/?order={CHECKOUT_SESSION_ID}",
    cancel_url: SITE + "/shop/bag/"
  };
  if (env.STRIPE_TAX === "1") params.automatic_tax = { enabled: "true" };
  const s = await stripe(env, "/checkout/sessions", params);
  return send({ url: s.url });
}

async function verify(env, payload, header) {
  if (!env.STRIPE_WEBHOOK_SECRET || !header) return false;
  const parts = Object.fromEntries(header.split(",").map(x => x.split("=")).map(([k, ...v]) => [k, v.join("=")]));
  const t = parts.t, sigs = header.split(",").filter(x => x.startsWith("v1=")).map(x => x.slice(3));
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.STRIPE_WEBHOOK_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(t + "." + payload));
  const hex = [...new Uint8Array(mac)].map(b => b.toString(16).padStart(2, "0")).join("");
  return sigs.some(s => s.length === hex.length && [...s].reduce((a, c, i) => a | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}

async function webhook(request, env) {
  const payload = await request.text();
  if (!(await verify(env, payload, request.headers.get("Stripe-Signature")))) return new Response("Bad signature", { status: 400 });
  const event = JSON.parse(payload);
  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") return new Response("Ignored", { status: 200 });

  const s = await stripe(env, "/checkout/sessions/" + event.data.object.id, null, "GET");
  if (s.payment_status !== "paid") return new Response("Not paid yet", { status: 200 });
  const ship = (s.collected_information && s.collected_information.shipping_details) || s.shipping_details || {};
  const a = ship.address || {}, cust = s.customer_details || {};
  const items = String((s.metadata && s.metadata.items) || "").split(",").filter(Boolean).map(x => {
    const [id, q] = x.split("x");
    return { sync_variant_id: Number(id), quantity: Number(q) };
  });
  if (!items.length) return new Response("No items", { status: 200 });

  // A short, stable order number made from the Stripe session, so a retried webhook can't make a second order.
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s.id));
  const external_id = "uz" + [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 30);
  const money = c => (Number(c || 0) / 100).toFixed(2);
  const order = {
    external_id,
    recipient: { name: ship.name || cust.name || "", address1: a.line1 || "", address2: a.line2 || "", city: a.city || "", state_code: a.state || "", country_code: a.country || "", zip: a.postal_code || "", email: cust.email || "" },
    items,
    retail_costs: { currency: (s.currency || "usd").toUpperCase(), subtotal: money(s.amount_subtotal), shipping: money(s.total_details && s.total_details.amount_shipping), tax: money(s.total_details && s.total_details.amount_tax), total: money(s.amount_total) }
  };
  const r = await pf(env, "/orders" + (env.PRINTFUL_CONFIRM === "1" ? "?confirm=true" : ""), { method: "POST", body: JSON.stringify(order) });
  const msg = JSON.stringify(r.body).toLowerCase();
  if (r.ok || (r.status === 400 && msg.includes("external") && msg.includes("exist"))) return new Response("Order sent to Printful", { status: 200 });
  // Anything else: tell Stripe it failed, so Stripe retries and the dashboard shows the error.
  return new Response("Printful order failed: " + r.status + " " + JSON.stringify(r.body).slice(0, 500), { status: 500 });
}
