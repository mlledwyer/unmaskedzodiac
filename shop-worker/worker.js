// The Unmasked Zodiac shop connector (Cloudflare Worker "unmasked-shop").
//
// What it does
//   GET  /health          Checks that Printful accepts the token.
//   GET  /products        The store's products, sizes, colors, prices and mockups, from Printful.
//   POST /checkout        Starts a Stripe checkout for the bag, shown as Stripe's embedded form on
//                         the site's checkout page. Prices always come from Printful here, never
//                         from the browser.
//   POST /shipping        Called by the checkout page when the customer finishes their address.
//                         Asks Printful what shipping costs for that address and bag, and gives
//                         Stripe those options (live shipping rates).
//   POST /contact         The site's contact form. Checks Cloudflare Turnstile (spam protection),
//                         then emails the message through Resend, with reply-to set to the sender.
//   POST /stripe-webhook  Stripe calls this after a payment. It checks Stripe's signature,
//                         then sends the order to Printful with the shipping method chosen.
//
// Secrets (Worker > Settings > Variables and Secrets, type "Secret"). Never put them in this file,
// in the website or in chat.
//   PRINTFUL_TOKEN         Printful private token (orders, store products, webhooks).
//   STRIPE_SECRET_KEY      Stripe secret key (sk_test_... while testing, sk_live_... when live).
//   STRIPE_WEBHOOK_SECRET  Signing secret of the Stripe webhook (whsec_...).
//   RESEND_API_KEY         Resend API key, for the contact form.
//   TURNSTILE_SECRET       Secret key of the Cloudflare Turnstile widget on the contact page.
//   Optional, for test orders with ?test=1 on the bag page: STRIPE_TEST_SECRET_KEY and
//   STRIPE_TEST_WEBHOOK_SECRET from the Stripe sandbox. Test orders always reach Printful as drafts.
//
// Settings (plain text variables, all optional)
//   PRINTFUL_CONFIRM   "1" sends paid orders straight to production. Anything else (the default)
//                      makes them drafts that you confirm in the Printful dashboard.
//   CONTACT_TO         Where contact form messages go. Default hello@unmaskedzodiac.com.
//   CONTACT_FROM       Sender for those emails. Default "Unmasked Zodiac <contact@unmaskedzodiac.com>"
//                      (needs the domain verified in Resend).
//   STRIPE_PUBLISHABLE_KEY       Stripe publishable key (pk_live_...). Public, shown to the browser.
//   STRIPE_TEST_PUBLISHABLE_KEY  Sandbox publishable key (pk_test_...), for ?test=1 orders.
//   SHIP_COUNTRIES     Countries you ship to, comma separated. Default "US".
//   SHIP_METHODS       Printful shipping methods to offer, comma separated. Default "STANDARD".
//                      Add EXPRESS only together with phone collection (Printful needs a phone).
//   SHIP_EXTRA_CENTS   Added to Printful's shipping price, in cents (packaging, fees). Default 0.
//   SHIP_FREE_OVER     Free standard shipping when the bag is at least this many cents. Default off.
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
      if (url.pathname === "/shipping" && request.method === "POST") {
        if (!ALLOWED.includes(origin)) return send({ type: "error", message: "Shipping only works from unmaskedzodiac.com" }, 403);
        return shipping(request, env, send);
      }
      if (url.pathname === "/contact" && request.method === "POST") {
        if (!ALLOWED.includes(origin)) return send({ ok: false, error: "The form only works on unmaskedzodiac.com" }, 403);
        return contact(request, env, send);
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
  return send({ ok: true, printfulStatus: r.status, products: r.body.paging ? r.body.paging.total : (r.body.result || []).length, stripe: !!env.STRIPE_SECRET_KEY, webhook: !!env.STRIPE_WEBHOOK_SECRET, publishable: (env.STRIPE_PUBLISHABLE_KEY || "").slice(0, 8), test: !!(env.STRIPE_TEST_SECRET_KEY && env.STRIPE_TEST_WEBHOOK_SECRET && env.STRIPE_TEST_PUBLISHABLE_KEY), confirm: env.PRINTFUL_CONFIRM === "1", contact: !!(env.RESEND_API_KEY && env.TURNSTILE_SECRET), version: 3 });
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
      for (const v of variants) v.hex = hex.get(v.cv) || "";
    }
    out.push({ id: p.id, external_id: p.external_id, name: p.name, thumb: p.thumbnail_url, details, variants });
  }
  return out;
}

async function products(env, ctx, send, fresh) {
  const cache = caches.default, key = new Request("https://cache.unmasked-shop/products-v2");
  if (!fresh) {
    const hit = await cache.match(key);
    if (hit) return send(await hit.json());
  }
  const data = { products: (await loadProducts(env)).map(p => ({ ...p, variants: p.variants.map(({ cv, ...v }) => v) })), updated: new Date().toISOString() };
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
const STRIPE_VERSION = "2026-12-16.endive";
async function stripe(env, path, params, method = "POST", test = false) {
  const key = test ? env.STRIPE_TEST_SECRET_KEY : env.STRIPE_SECRET_KEY;
  if (!key) throw new Error(test ? "The STRIPE_TEST_SECRET_KEY secret is missing" : "The STRIPE_SECRET_KEY secret is missing");
  const r = await fetch("https://api.stripe.com/v1" + path, {
    method, headers: { Authorization: "Bearer " + key, "Content-Type": "application/x-www-form-urlencoded", "Stripe-Version": STRIPE_VERSION },
    body: method === "POST" ? form(params) : undefined
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("Stripe: " + ((body.error && body.error.message) || r.status));
  return body;
}

// ---------- Shipping (live rates from Printful) ----------
const SHIP_NAMES = { STANDARD: "Standard shipping", EXPRESS: "Express shipping" };
async function printfulRates(env, recipient, cvItems) {
  const r = await pf(env, "/shipping/rates", { method: "POST", body: JSON.stringify({ recipient, items: cvItems.map(i => ({ variant_id: i.cv, quantity: i.q })), currency: "USD" }) });
  if (!r.ok) throw new Error("Printful shipping: " + ((r.body.error && r.body.error.message) || r.body.result || r.status));
  return r.body.result || [];
}
function shippingOptions(env, rates, subtotal) {
  const want = (env.SHIP_METHODS || "STANDARD").split(",").map(x => x.trim().toUpperCase()).filter(Boolean);
  const extra = Number(env.SHIP_EXTRA_CENTS || 0);
  const free = env.SHIP_FREE_OVER && subtotal >= Number(env.SHIP_FREE_OVER);
  const out = [];
  for (const id of want) {
    const r = rates.find(x => String(x.id).toUpperCase() === id);
    if (!r) continue;
    const cents = id === "STANDARD" && free ? 0 : Math.round(parseFloat(r.rate) * 100) + extra;
    const est = {};
    if (r.minDeliveryDays) est.minimum = { unit: "business_day", value: Math.max(1, Number(r.minDeliveryDays)) };
    if (r.maxDeliveryDays) est.maximum = { unit: "business_day", value: Math.max(1, Number(r.maxDeliveryDays)) };
    out.push({ shipping_rate_data: { type: "fixed_amount", display_name: cents === 0 ? "Free shipping" : (SHIP_NAMES[id] || r.name || id),
      fixed_amount: { amount: cents, currency: "usd" }, delivery_estimate: Object.keys(est).length ? est : undefined, metadata: { printful: id } } });
  }
  return out;
}
const parseItems = str => String(str || "").split(",").filter(Boolean).map(x => { const [a, q] = x.split("x"); return { id: Number(a), q: Number(q) }; });

async function checkout(request, env, send) {
  const body = await request.json().catch(() => ({}));
  const test = body.test === true && !!env.STRIPE_TEST_SECRET_KEY;
  const want = (Array.isArray(body.items) ? body.items : []).map(i => ({ id: Number(i.id), q: Math.max(1, Math.min(10, Math.floor(Number(i.q) || 0))) })).filter(i => i.id && i.q);
  if (!want.length) return send({ error: "Your bag is empty" }, 400);
  if (want.length > 20) return send({ error: "That's a lot of things. Please split it into two orders." }, 400);

  const all = await loadProducts(env), byId = new Map();
  for (const p of all) for (const v of p.variants) byId.set(v.id, { p, v });
  const line_items = [], meta = [], cvs = [];
  let subtotal = 0;
  for (const i of want) {
    const hit = byId.get(i.id);
    if (!hit || !hit.v.available || !hit.v.cv) return send({ error: "Something in your bag isn't available right now. Please remove it and try again.", id: i.id }, 409);
    const cents = Math.round(parseFloat(hit.v.price) * 100);
    subtotal += cents * i.q;
    line_items.push({
      quantity: i.q,
      price_data: { currency: (hit.v.currency || "USD").toLowerCase(), unit_amount: cents,
        product_data: { name: hit.v.name || hit.p.name, images: hit.v.image ? { 0: hit.v.image } : undefined, metadata: { printful_variant: hit.v.id } } }
    });
    meta.push(hit.v.id + "x" + i.q);
    cvs.push(hit.v.cv + "x" + i.q);
  }

  // A first shipping price from Printful, so the total is right before the address is in.
  // The checkout page replaces it with the price for the customer's own address.
  const countries = (env.SHIP_COUNTRIES || "US").split(",").map(s => s.trim().toUpperCase()).filter(Boolean);
  const first = countries[0] || "US";
  const rates = await printfulRates(env, { country_code: first, state_code: first === "US" ? "CA" : undefined }, parseItems(cvs.join(",")).map(i => ({ cv: i.id, q: i.q })));
  const opts = shippingOptions(env, rates, subtotal);
  if (!opts.length) return send({ error: "Shipping isn't available right now. Please try again in a few minutes." }, 503);

  const params = {
    mode: "payment",
    ui_mode: "form",
    line_items: Object.fromEntries(line_items.map((l, n) => [n, l])),
    shipping_address_collection: { allowed_countries: Object.fromEntries(countries.map((c, n) => [n, c])) },
    shipping_options: Object.fromEntries(opts.map((o, n) => [n, o])),
    phone_number_collection: { enabled: (env.SHIP_METHODS || "").toUpperCase().includes("EXPRESS") ? "true" : "false" },
    metadata: { items: meta.join(","), cv: cvs.join(",") },
    payment_intent_data: { metadata: { items: meta.join(",") } },
    return_url: SITE + "/shop/thanks/?order={CHECKOUT_SESSION_ID}",
    integration_identifier: "unmasked_shop_form"
  };
  if (env.STRIPE_TAX === "1") params.automatic_tax = { enabled: "true" };
  const s = await stripe(env, "/checkout/sessions", params, "POST", test);
  return send({ clientSecret: s.client_secret, publishableKey: test ? env.STRIPE_TEST_PUBLISHABLE_KEY : env.STRIPE_PUBLISHABLE_KEY, test });
}

// The checkout page sends the session and the finished address; we price it with Printful.
async function shipping(request, env, send) {
  const body = await request.json().catch(() => ({}));
  const id = String(body.checkout_session_id || "");
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)) return send({ type: "error", message: "That checkout has expired. Please go back to your bag and try again." }, 400);
  const test = id.startsWith("cs_test_");
  const d = body.shipping_details || {}, a = d.address || d;
  if (!a.country) return send({ type: "error", message: "Please finish your shipping address." }, 400);
  const s = await stripe(env, "/checkout/sessions/" + id, null, "GET", test);
  if (s.status !== "open") return send({ type: "error", message: "That checkout has closed. Please go back to your bag and try again." }, 409);
  const countries = (env.SHIP_COUNTRIES || "US").split(",").map(x => x.trim().toUpperCase());
  if (!countries.includes(String(a.country).toUpperCase())) return send({ type: "error", message: "Sorry, we can't ship to that country yet." }, 200);
  const cv = parseItems(s.metadata && s.metadata.cv).map(i => ({ cv: i.id, q: i.q }));
  let rates;
  try {
    rates = await printfulRates(env, { address1: a.line1 || undefined, city: a.city || undefined, country_code: String(a.country).toUpperCase(), state_code: a.state || undefined, zip: a.postal_code || undefined }, cv);
  } catch (e) {
    return send({ type: "error", message: "We couldn't price shipping for that address. Please check it and try again." }, 200);
  }
  const opts = shippingOptions(env, rates, s.amount_subtotal || 0);
  if (!opts.length) return send({ type: "error", message: "Sorry, we can't ship to that address yet." }, 200);
  await stripe(env, "/checkout/sessions/" + id, { shipping_options: Object.fromEntries(opts.map((o, n) => [n, o])) }, "POST", test);
  return send({ type: "object", value: { succeeded: true } });
}

async function verify(secret, payload, header) {
  if (!secret || !header) return false;
  const parts = Object.fromEntries(header.split(",").map(x => x.split("=")).map(([k, ...v]) => [k, v.join("=")]));
  const t = parts.t, sigs = header.split(",").filter(x => x.startsWith("v1=")).map(x => x.slice(3));
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(t + "." + payload));
  const hex = [...new Uint8Array(mac)].map(b => b.toString(16).padStart(2, "0")).join("");
  return sigs.some(s => s.length === hex.length && [...s].reduce((a, c, i) => a | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}

async function webhook(request, env) {
  const payload = await request.text();
  const sig = request.headers.get("Stripe-Signature");
  const live = await verify(env.STRIPE_WEBHOOK_SECRET, payload, sig);
  if (!live && !(await verify(env.STRIPE_TEST_WEBHOOK_SECRET, payload, sig))) return new Response("Bad signature", { status: 400 });
  const event = JSON.parse(payload);
  const test = !event.livemode;
  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") return new Response("Ignored", { status: 200 });

  const s = await stripe(env, "/checkout/sessions/" + event.data.object.id, null, "GET", test);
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
  // The shipping method the customer picked (Printful's name for it is kept on the rate).
  let method = "STANDARD";
  const rateId = s.shipping_cost && s.shipping_cost.shipping_rate;
  if (rateId) {
    const rate = await stripe(env, "/shipping_rates/" + (typeof rateId === "string" ? rateId : rateId.id), null, "GET", test).catch(() => null);
    if (rate && rate.metadata && rate.metadata.printful) method = rate.metadata.printful;
  }
  const money = c => (Number(c || 0) / 100).toFixed(2);
  const order = {
    external_id: test ? "test" + external_id.slice(2, 28) : external_id,
    shipping: method,
    recipient: { name: (test ? "TEST ORDER " : "") + (ship.name || cust.name || ""), address1: a.line1 || "", address2: a.line2 || "", city: a.city || "", state_code: a.state || "", country_code: a.country || "", zip: a.postal_code || "", email: cust.email || "" },
    items,
    retail_costs: { currency: (s.currency || "usd").toUpperCase(), subtotal: money(s.amount_subtotal), shipping: money(s.total_details && s.total_details.amount_shipping), tax: money(s.total_details && s.total_details.amount_tax), total: money(s.amount_total) }
  };
  // Test orders always stay drafts, so nothing unpaid is ever made.
  const r = await pf(env, "/orders" + (env.PRINTFUL_CONFIRM === "1" && !test ? "?confirm=true" : ""), { method: "POST", body: JSON.stringify(order) });
  const msg = JSON.stringify(r.body).toLowerCase();
  if (r.ok || (r.status === 400 && msg.includes("external") && msg.includes("exist"))) return new Response("Order sent to Printful", { status: 200 });
  // Anything else: tell Stripe it failed, so Stripe retries and the dashboard shows the error.
  return new Response("Printful order failed: " + r.status + " " + JSON.stringify(r.body).slice(0, 500), { status: 500 });
}

// ---------- Contact form ----------
const TOPICS = ["Order question", "Something on the site", "Collabs and press", "Just saying hi"];
async function contact(request, env, send) {
  const b = await request.json().catch(() => ({}));
  const clean = (v, n) => String(v == null ? "" : v).replace(/\r/g, "").trim().slice(0, n);
  const name = clean(b.name, 100), email = clean(b.email, 200), topic = clean(b.topic, 60), message = clean(b.message, 5000);
  // Hidden field that people never see; bots fill it in. Pretend it worked.
  if (clean(b.website, 200)) return send({ ok: true });
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || message.length < 2 || !TOPICS.includes(topic))
    return send({ ok: false, error: "Please fill in your name, a valid email, a topic and your message." }, 400);
  if (!env.TURNSTILE_SECRET || !env.RESEND_API_KEY) return send({ ok: false, error: "The contact form isn't set up yet. Please try again soon." }, 503);

  const v = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: String(b.token || ""), remoteip: request.headers.get("CF-Connecting-IP") || undefined })
  }).then(r => r.json()).catch(() => ({ success: false }));
  if (!v.success) return send({ ok: false, error: "We couldn't confirm you're a person. Please try the check again." }, 400);

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: "Bearer " + env.RESEND_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.CONTACT_FROM || "Unmasked Zodiac <contact@unmaskedzodiac.com>",
      to: [env.CONTACT_TO || "hello@unmaskedzodiac.com"],
      reply_to: email,
      subject: `[Contact] ${topic}: ${name}`.slice(0, 200),
      text: `${message}\n\n---\nFrom: ${name} <${email}>\nTopic: ${topic}\nSent from the contact form at unmaskedzodiac.com. Reply to this email to answer them.`
    })
  });
  if (!r.ok) return send({ ok: false, error: "Your message didn't send. Please try again in a few minutes." }, 502);
  return send({ ok: true });
}
