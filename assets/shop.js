// The Unmasked Zodiac shop: product pages, bag and checkout.
// Product copy is built into each page from assets/shop.json. Sizes, colors, prices and mockups
// come live from Printful through the shop Worker. The bag lives in this browser (localStorage "ndz-bag").
(function(){
const el = document.getElementById("shop-cfg"); if(!el) return;
const C = JSON.parse(el.textContent), page = document.body.dataset.page;
const $ = id => document.getElementById(id);
const BAG = "ndz-bag";
const getBag = () => {try{const b = JSON.parse(localStorage.getItem(BAG)); return Array.isArray(b) ? b : []}catch(e){return []}};
const setBag = b => {try{localStorage.setItem(BAG, JSON.stringify(b))}catch(e){} window.dispatchEvent(new Event("ndz-bag"))};
const money = (v, cur) => new Intl.NumberFormat("en-US", {style:"currency", currency:cur || "USD"}).format(Number(v) || 0);
// ?test=1 on any shop page turns on Stripe sandbox checkout for this visit; ?test=0 turns it off.
const testMode = () => {
  const q = new URLSearchParams(location.search).get("test");
  try{if(q === "1") sessionStorage.setItem("ndz-shop-test", "1"); if(q === "0") sessionStorage.removeItem("ndz-shop-test"); return sessionStorage.getItem("ndz-shop-test") === "1"}catch(e){return q === "1"}
};
testMode();
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

let live = null;
async function load(){
  if(live) return live;
  try{const c = JSON.parse(sessionStorage.getItem("ndz-shop") || "null"); if(c && Date.now() - c.t < 300000) return (live = c.d)}catch(e){}
  const r = await fetch(C.worker + "/products"); if(!r.ok) throw new Error("shop " + r.status);
  const d = await r.json(); if(!Array.isArray(d.products)) throw new Error("no products");
  try{sessionStorage.setItem("ndz-shop", JSON.stringify({t:Date.now(), d}))}catch(e){}
  return (live = d);
}
// Match a product in the site's copy to its Printful product: by id, then by name, then the only one.
function find(d, p){
  const L = d.products || [];
  if(p.printful_id) return L.find(x => x.id == p.printful_id) || null;
  return (p.match && L.find(x => String(x.name).toLowerCase().includes(p.match.toLowerCase()))) || (L.length === 1 && C.products.length === 1 ? L[0] : null);
}
const avail = lp => lp ? lp.variants.filter(v => v.available) : [];
function priceText(lp){
  const vs = avail(lp); if(!vs.length) return "";
  const ps = vs.map(v => Number(v.price)), lo = Math.min(...ps), hi = Math.max(...ps);
  return (lo === hi ? "" : "From ") + money(lo, vs[0].currency);
}

// ---------- Shop grid ----------
if(page === "shop"){
  // Show only products that are live in Printful; with none, show the "coming soon" message.
  const grid = $("sp-grid"), empty = $("sp-empty");
  if(grid) load().then(d => {
    let shown = 0;
    grid.querySelectorAll(".sp-card").forEach(a => {
      const p = C.products.find(x => x.slug === a.dataset.slug), lp = p && find(d, p), t = priceText(lp);
      if(!t){a.hidden = true; return}
      a.querySelector("[data-price]").textContent = t; shown++;
    });
    grid.removeAttribute("data-wait");
    if(!shown){grid.hidden = true; empty.hidden = false}
  }).catch(() => {grid.removeAttribute("data-wait"); document.querySelectorAll("[data-price]").forEach(x => x.textContent = "")});
}

// ---------- Product page ----------
if(page === "product"){
  const p = C.products.find(x => x.slug === C.slug), add = $("pd-add"), msg = $("pd-msg"), price = $("pd-price"), img = $("pd-img"), q = $("pd-q");
  let lp = null, vs = [], pick = {color:"", size:""}, cur = null;
  const fallback = p.image;
  document.querySelectorAll(".qty [data-q]").forEach(b => b.addEventListener("click", () => {q.value = Math.max(1, Math.min(10, (parseInt(q.value) || 1) + Number(b.dataset.q)))}));
  q.addEventListener("change", () => {q.value = Math.max(1, Math.min(10, parseInt(q.value) || 1))});
  const off = (t, m) => {add.disabled = true; add.textContent = t; price.textContent = ""; if(m) msg.textContent = m};

  function setMain(src){
    const abs = u => new URL(u, location.href).href, want = abs(src || fallback);
    img.src = want;
    $("pd-thumbs").querySelectorAll("button").forEach(b => b.setAttribute("aria-current", abs(b.dataset.src) === want ? "true" : "false"));
  }
  function thumbs(){
    const seen = new Set(), list = [];
    const first = cur && cur.image; if(first){seen.add(first); list.push(first)}
    vs.forEach(v => {if(v.image && !seen.has(v.image) && (!pick.color || v.color === pick.color)){seen.add(v.image); list.push(v.image)}});
    if(!seen.has(fallback)) list.push(fallback);
    const box = $("pd-thumbs");
    box.innerHTML = list.length > 1 ? list.map((s, i) => `<button type="button" data-src="${esc(s)}" aria-label="Show photo ${i+1} of ${list.length}"><img src="${esc(s)}" alt="" loading="lazy"></button>`).join("") : "";
    box.querySelectorAll("button").forEach(b => b.addEventListener("click", () => setMain(b.dataset.src)));
    setMain(list[0]);
  }
  function choose(){
    cur = vs.find(v => (!pick.color || v.color === pick.color) && (!pick.size || v.size === pick.size)) || null;
    if(!cur || !cur.available){off("Not available", "That option isn't available right now."); thumbs(); return}
    price.textContent = money(cur.price, cur.currency);
    add.disabled = false; add.textContent = "Add to bag"; msg.textContent = "";
    thumbs();
  }
  function group(key, label){
    const vals = [...new Set(vs.map(v => v[key]).filter(Boolean))];
    if(!vals.length) return "";
    pick[key] = vals.find(x => vs.some(v => v[key] === x && v.available)) || vals[0];
    if(vals.length === 1) return `<p class="opt-one"><span class="mono">${label}</span><span>${esc(vals[0])}</span></p>`;
    const ok = x => vs.some(v => v[key] === x && v.available);
    const hex = x => {const v = vs.find(v => v[key] === x && /^#[0-9a-f]{3,8}$/i.test(v.hex || "")); return v ? v.hex : ""};
    if(key === "color" && vals.every(hex)){
      // Color swatches; the chosen color's name shows next to the label.
      return `<fieldset class="opt"><legend class="mono">${label}: <span class="opt-name" id="pd-color-name">${esc(pick.color)}</span></legend><div class="swatches">` + vals.map(x =>
        `<label title="${esc(x)}${ok(x) ? "" : " (sold out)"}"><input type="radio" name="pd-${key}" value="${esc(x)}" aria-label="${esc(x)}${ok(x) ? "" : ", sold out"}"${x === pick[key] ? " checked" : ""}${ok(x) ? "" : " disabled"}><span style="background:${hex(x)}"></span></label>`).join("") + `</div></fieldset>`;
    }
    return `<fieldset class="opt"><legend class="mono">${label}</legend><div class="chips">` + vals.map(x =>
      `<label><input type="radio" name="pd-${key}" value="${esc(x)}"${x === pick[key] ? " checked" : ""}${ok(x) ? "" : " disabled"}><span>${esc(x)}</span></label>`).join("") + `</div></fieldset>`;
  }
  load().then(d => {
    lp = find(d, p);
    if(!lp){off("Coming soon", "This one isn't available to order yet."); return}
    vs = lp.variants;
    if(!avail(lp).length){off("Sold out", "This one is resting for now. Check back soon."); return}
    const o = $("pd-opts"); o.innerHTML = group("color", "Color") + group("size", "Size");
    o.querySelectorAll("input[type=radio]").forEach(r => r.addEventListener("change", () => {pick[r.name.slice(3)] = r.value; const n = $("pd-color-name"); if(n && r.name === "pd-color") n.textContent = r.value; choose()}));
    if(lp.details){
      const t = String(lp.details).replace(/\s*\u2014\s*/g, ", ").split(/\n+/).map(x => x.trim()).filter(Boolean);
      $("pd-maker-txt").innerHTML = t.map(x => `<p>${esc(x.replace(/^[\u2022*-]\s*/, ""))}</p>`).join(""); $("pd-maker").hidden = false;
    }
    choose();
  }).catch(() => off("Not available", "The shop is taking a breather. Please try again in a few minutes."));

  add.addEventListener("click", () => {
    if(!cur) return;
    const n = Math.max(1, Math.min(10, parseInt(q.value) || 1)), b = getBag(), have = b.find(x => x.id === cur.id);
    const opt = [cur.color, cur.size].filter(Boolean).join(", ");
    if(have) have.q = Math.min(10, have.q + n);
    else b.push({id:cur.id, q:n, slug:p.slug, title:p.title, opt, img:cur.image || fallback, price:cur.price, cur:cur.currency});
    setBag(b);
    msg.innerHTML = `Added to your bag. <a href="/shop/bag/">View your bag</a>`;
  });
}

// ---------- Bag ----------
if(page === "bag"){
  const list = $("bag-list"), go = $("bag-go"), bmsg = $("bag-msg");
  let gone = new Set();
  function draw(){
    const b = getBag();
    if(!b.length){
      list.innerHTML = `<p class="bag-empty">Your bag is empty. <a href="/shop/">Visit the shop</a></p>`;
      $("bag-sub").textContent = money(0); go.disabled = true; go.textContent = "Check out"; return;
    }
    list.innerHTML = b.map((x, i) => `<div class="bag-row"><a href="/shop/${esc(x.slug)}/"><img src="${esc(x.img)}" alt="" width="96" height="96"></a><div><h3><a href="/shop/${esc(x.slug)}/">${esc(x.title)}</a></h3>${x.opt ? `<p class="mono">${esc(x.opt)}</p>` : ""}${gone.has(x.id) ? `<p class="bag-warn">Not available right now. Please remove it to check out.</p>` : ""}<div class="bag-ctl"><div class="qty" role="group" aria-label="Quantity for ${esc(x.title)}"><button type="button" data-i="${i}" data-d="-1" aria-label="One fewer">&minus;</button><input type="number" value="${x.q}" min="1" max="10" data-i="${i}" aria-label="Quantity"><button type="button" data-i="${i}" data-d="1" aria-label="One more">+</button></div><button class="linkbtn" type="button" data-rm="${i}">Remove</button></div></div><p class="bag-price">${money(Number(x.price) * x.q, x.cur)}</p></div>`).join("");
    const sub = b.reduce((s, x) => s + Number(x.price) * x.q, 0);
    $("bag-sub").textContent = money(sub, b[0].cur);
    if(!C.checkout){go.disabled = true; go.textContent = "Checkout opens soon"; bmsg.textContent = "The shop is almost ready. Your bag will be here when checkout opens."}
    else{go.disabled = gone.size > 0; go.textContent = "Check out"}
    list.querySelectorAll("[data-d]").forEach(x => x.addEventListener("click", () => {const b = getBag(), it = b[x.dataset.i]; it.q = Math.max(1, Math.min(10, it.q + Number(x.dataset.d))); setBag(b); draw()}));
    list.querySelectorAll("input[data-i]").forEach(x => x.addEventListener("change", () => {const b = getBag(); b[x.dataset.i].q = Math.max(1, Math.min(10, parseInt(x.value) || 1)); setBag(b); draw()}));
    list.querySelectorAll("[data-rm]").forEach(x => x.addEventListener("click", () => {const b = getBag(); b.splice(Number(x.dataset.rm), 1); setBag(b); draw(); go.focus()}));
  }
  draw();
  // Refresh prices and availability from Printful.
  load().then(d => {
    const by = new Map(); (d.products || []).forEach(p => p.variants.forEach(v => by.set(v.id, v)));
    const b = getBag(); gone = new Set();
    b.forEach(x => {const v = by.get(x.id); if(!v || !v.available) gone.add(x.id); else {x.price = v.price; x.cur = v.currency; if(v.image) x.img = v.image}});
    setBag(b); draw();
  }).catch(() => {});
  go.addEventListener("click", () => {
    if(!getBag().length || !C.checkout) return;
    location.href = "/shop/checkout/";
  });
  if(testMode()) bmsg.textContent = "Test mode is on: checkout uses Stripe's sandbox, and no real payment is taken.";
}

// ---------- Checkout (Stripe's embedded form, with live shipping from Printful) ----------
if(page === "checkout"){
  const b = getBag(), msg = $("co-msg");
  if(!b.length || !C.checkout){location.replace("/shop/bag/")}
  else{
    $("co-items").innerHTML = b.map(x => `<li><img src="${esc(x.img)}" alt="" width="56" height="56"><span><b>${esc(x.title)}</b>${x.opt ? `<span class="mono">${esc(x.opt)}</span>` : ""}<span class="mono">Qty ${x.q}</span></span><span>${money(Number(x.price) * x.q, x.cur)}</span></li>`).join("");
    $("co-sub").textContent = money(b.reduce((s, x) => s + Number(x.price) * x.q, 0), b[0].cur);
    const fail = t => {$("co-load").hidden = true; msg.innerHTML = esc(t) + ` <a href="/shop/bag/">Back to your bag</a>`};
    const script = src => new Promise((ok, no) => {if(window.Stripe) return ok(); const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error("load")); document.head.appendChild(s)});
    const updateShip = async (id, details) => {
      const r = await fetch(C.worker + "/shipping", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({checkout_session_id:id, shipping_details:details})});
      const d = await r.json().catch(() => ({type:"error", message:"We couldn't price shipping. Please try again."}));
      if(d.type === "error") throw new Error(d.message);
      return d;
    };
    (async () => {
      let d;
      try{
        const r = await fetch(C.worker + "/checkout", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({items:b.map(x => ({id:x.id, q:x.q})), test:testMode()})});
        d = await r.json().catch(() => ({}));
        if(!r.ok || !d.clientSecret || !d.publishableKey) return fail(d.error || "Checkout didn't open. Please try again in a minute.");
      }catch(e){return fail("Checkout didn't open. Please check your connection and try again.")}
      if(d.test) $("co-test").hidden = false;
      try{await script("https://js.stripe.com/endive/stripe.js")}
      catch(e){return fail("The secure payment form didn't load. If you use an ad or script blocker, please allow js.stripe.com on this page.")}
      try{
        const css = getComputedStyle(document.documentElement), bg = css.getPropertyValue("--bg").trim() || "#fff", ink = css.getPropertyValue("--ink").trim() || "#000";
        const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
        const appearance = {theme: dark ? "night" : "stripe", variables: {colorPrimary: ink, colorBackground: bg, colorText: ink, borderRadius: "0px", fontFamily: '"IBM Plex Sans", system-ui, sans-serif', fontSizeBase: "16px", spacingUnit: "4px"}};
        const checkout = await Stripe(d.publishableKey).initCheckoutFormSdk({clientSecret: d.clientSecret, appearance});
        const form = checkout.createForm({layout: "expanded"});
        form.mount("#checkout-form");
        $("co-load").hidden = true;
        const la = await checkout.loadActions();
        if(la.type !== "success") return fail("Checkout didn't open. Please try again in a minute.");
        const actions = la.actions;
        let priced = false;
        const totals = () => {
          try{
            const s = actions.getSession(), t = s.total || {};
            if(t.subtotal) $("co-sub").textContent = t.subtotal.amount;
            const ship = t.shippingRate && t.shippingRate.minorUnitsAmount ? t.shippingRate.amount : "Free";
            $("co-ship").textContent = priced ? ship : ship + " (estimate)";
            if(t.total) $("co-total").textContent = t.total.amount;
          }catch(e){}
        };
        try{checkout.on("change", totals)}catch(e){}
        totals();
        let done = false;
        form.on("change", async ev => {
          const complete = !!(ev && ev.status && ev.status.shippingAddress && ev.status.shippingAddress.complete);
          if(complete && !done){
            done = true; priced = false; $("co-ship").textContent = "Pricing for your address";
            try{await actions.runServerUpdate(() => updateShip(actions.getSession().id, ev.value && ev.value.shippingAddress)); priced = true; msg.textContent = ""}
            catch(e){done = false; msg.textContent = (e && e.message) || "We couldn't price shipping. Please check your address."}
            totals();
          }else if(!complete && done){done = false; priced = false; totals()}
        });
        form.on("confirm", async ev => {
          msg.textContent = "";
          try{await actions.confirm({formConfirmEvent: ev})}
          catch(e){msg.textContent = "Your payment didn't go through. Please check your details and try again."}
        });
      }catch(e){fail("Checkout didn't open. Please try again in a minute.")}
    })();
  }
}

// ---------- Thank you ----------
if(page === "thanks" && new URLSearchParams(location.search).has("order")) setBag([]);
})();
