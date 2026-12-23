/* Shared behavior for every page: theme and calm toggles, mobile menu,
   footer reveal, newsletter form, and image saving for the Save buttons. */
{
const R = document.documentElement;
const store = {
  get(k){try{return localStorage.getItem(k)}catch(e){return null}},
  set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
};

/* Theme */
const isDark = () => R.dataset.theme ? R.dataset.theme === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
const modeBtn = document.getElementById("mode");
const syncMode = () => {
  if(!modeBtn) return;
  const d = isDark();
  modeBtn.setAttribute("aria-pressed", d);
  modeBtn.setAttribute("aria-label", d ? "Switch to light mode" : "Switch to dark mode");
  modeBtn.querySelector("span").textContent = d ? "Light" : "Dark";
};
if(modeBtn) modeBtn.addEventListener("click", () => {const t = isDark() ? "light" : "dark"; R.dataset.theme = t; store.set("ndz-theme", t); syncMode()});
matchMedia("(prefers-color-scheme:dark)").addEventListener("change", syncMode);
new MutationObserver(syncMode).observe(R, {attributes:true, attributeFilter:["data-theme"]});
syncMode();

/* Calm mode */
const calmBtn = document.getElementById("calm");
const syncCalm = () => {
  if(!calmBtn) return;
  const on = R.hasAttribute("data-calm");
  calmBtn.setAttribute("aria-pressed", on);
  calmBtn.setAttribute("aria-label", on ? "Turn calm mode off" : "Turn calm mode on");
};
if(calmBtn) calmBtn.addEventListener("click", () => {
  if(R.hasAttribute("data-calm")){R.removeAttribute("data-calm"); store.set("ndz-calm", "0")}
  else {R.setAttribute("data-calm", ""); store.set("ndz-calm", "1")}
  syncCalm(); reveal();
});
syncCalm();

/* Mobile menu */
const menuBtn = document.getElementById("menu"), drawer = document.getElementById("drawer");
if(menuBtn && drawer){
  menuBtn.addEventListener("click", () => {
    const open = !drawer.classList.contains("open");
    drawer.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-pressed", open);
  });
}

/* Footer reveal: the message unsquishes as the footer scrolls into view */
const rv = document.querySelector(".reveal svg");
const still = () => R.hasAttribute("data-calm") || matchMedia("(prefers-reduced-motion:reduce)").matches;
function reveal(){
  if(!rv) return;
  const full = Math.min(window.innerHeight * 0.52, window.innerWidth * 0.62);
  rv.style.setProperty("--rh", Math.round(full) + "px");
  if(still()){rv.style.setProperty("--rs", 1); return}
  const box = rv.parentElement.getBoundingClientRect();
  const p = Math.max(0, Math.min(1, (window.innerHeight - box.top) / (box.height || 1)));
  rv.style.setProperty("--rs", (0.1 + 0.9 * p).toFixed(3));
}
let ticking = false;
window.addEventListener("scroll", () => {if(!ticking){ticking = true; requestAnimationFrame(() => {reveal(); ticking = false})}}, {passive:true});
window.addEventListener("resize", reveal);
reveal();

/* Newsletter (Buttondown). Set data-user on the form to the Buttondown username. */
const nf = document.getElementById("newsletter");
if(nf){
  const user = nf.dataset.user, msg = nf.parentElement.querySelector("small");
  if(user){
    nf.action = "https://buttondown.com/api/emails/embed-subscribe/" + encodeURIComponent(user);
    nf.method = "post"; nf.target = "_blank";
  }
  nf.addEventListener("submit", e => {
    if(!user){e.preventDefault(); if(msg) msg.textContent = "Sign-ups open soon. Check back in a few days."; return}
    if(msg) msg.textContent = "Check your inbox to confirm your subscription.";
  });
}

/* Saving graphics: dark mode inverts the stored light image; stories can
   highlight one spice level by inverting its cell in the spice row. */
const SPX = [60,382,704], SPY = 1606, SPW = 316, SPH = 100;
async function saveImg(btn, url, name, hl){
  const lab = btn.querySelector("span"), old = lab.textContent; btn.disabled = true; lab.textContent = "Preparing...";
  try{
    const r = await fetch(url); if(!r.ok) throw new Error("missing");
    let blob = await r.blob();
    const dk = isDark();
    if(dk || hl != null){
      const bmp = await createImageBitmap(blob), c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height;
      const x = c.getContext("2d"); x.drawImage(bmp, 0, 0);
      const inv = (x0,y0,w,h) => {const im = x.getImageData(x0,y0,w,h), d = im.data; for(let i=0;i<d.length;i+=4){d[i]=255-d[i];d[i+1]=255-d[i+1];d[i+2]=255-d[i+2]} x.putImageData(im,x0,y0)};
      if(hl != null) inv(SPX[hl], SPY, SPW, SPH);
      if(dk) inv(0, 0, c.width, c.height);
      blob = await new Promise(res => c.toBlob(res, "image/png")); if(dk) name = name.replace(".png", "-dark.png");
    }
    const file = new File([blob], name, {type:"image/png"});
    if(matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({files:[file]})){
      try{await navigator.share({files:[file]})}catch(e){}
    }else{
      const a = document.createElement("a"), u = URL.createObjectURL(file); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
    }
    lab.textContent = old;
  }catch(e){lab.textContent = "Not available yet"; setTimeout(() => {lab.textContent = old}, 2500)}
  btn.disabled = false;
}

window.NDZ = {store, isDark, saveImg};
}

// Shop bag button and dropdown in the header (the bag lives in this browser, localStorage "ndz-bag").
// While the shop is hidden, the button only shows once something is in the bag.
(function(){
  const btn = document.getElementById("bagbtn"), box = document.getElementById("minibag");
  if(!btn || !box) return;
  const count = btn.querySelector(".bagcount");
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const money = (v, c) => {try{return new Intl.NumberFormat("en-US", {style:"currency", currency:c || "USD"}).format(Number(v) || 0)}catch(e){return "$" + (Number(v) || 0).toFixed(2)}};
  const bag = () => {try{const b = JSON.parse(localStorage.getItem("ndz-bag")); return Array.isArray(b) ? b : []}catch(e){return []}};
  const save = b => {try{localStorage.setItem("ndz-bag", JSON.stringify(b))}catch(e){} window.dispatchEvent(new Event("ndz-bag"))};
  function badge(){
    const b = bag(), n = b.reduce((s, x) => s + (Number(x.q) || 0), 0);
    if(btn.dataset.open !== "1") btn.hidden = !n;
    count.hidden = !n; count.textContent = n;
    btn.setAttribute("aria-label", n ? `Your bag, ${n} ${n === 1 ? "item" : "items"}` : "Your bag, empty");
    if(!box.hidden) draw();
  }
  function draw(){
    const b = bag();
    if(!b.length){box.innerHTML = `<p class="mb-empty">Your bag is empty.</p><a class="btn" href="/shop/">Visit the shop</a>`; return}
    const sub = b.reduce((s, x) => s + Number(x.price) * x.q, 0);
    box.innerHTML = `<h2 class="mb-h">Your bag</h2><ul class="mb-list">` + b.map((x, i) => `<li><img src="${esc(x.img)}" alt="" width="64" height="64"><span><b>${esc(x.title)}</b>${x.opt ? `<span class="mono">${esc(x.opt)}</span>` : ""}<span class="mono">Qty ${x.q} &middot; ${money(Number(x.price) * x.q, x.cur)}</span></span><button type="button" class="mb-rm" data-i="${i}" aria-label="Remove ${esc(x.title)}${x.opt ? ", " + esc(x.opt) : ""}">&times;</button></li>`).join("") + `</ul>`
      + `<p class="mb-sub"><span>Subtotal</span><span>${money(sub, b[0].cur)}</span></p><p class="mb-note">Shipping is priced at checkout.</p>`
      + `<div class="mb-go"><a class="btn" href="/shop/bag/">View bag</a><a class="btn solid" href="/shop/checkout/">Check out</a></div>`;
    box.querySelectorAll(".mb-rm").forEach(r => r.addEventListener("click", () => {const b = bag(); b.splice(Number(r.dataset.i), 1); save(b); (box.querySelector(".mb-rm") || box.querySelector("a") || btn).focus()}));
  }
  function open(){draw(); box.hidden = false; btn.setAttribute("aria-expanded", "true"); btn.setAttribute("aria-pressed", "true"); const f = box.querySelector("a,button"); if(f) f.focus()}
  function close(back){box.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-pressed", "false"); if(back) btn.focus()}
  btn.addEventListener("click", e => {e.stopPropagation(); box.hidden ? open() : close(true)});
  document.addEventListener("click", e => {if(!box.hidden && !box.contains(e.target) && e.target !== btn) close(false)});
  document.addEventListener("keydown", e => {if(e.key === "Escape" && !box.hidden) close(true)});
  badge(); window.addEventListener("ndz-bag", badge); window.addEventListener("storage", e => {if(e.key === "ndz-bag") badge()});
})();

/* Sun Signs dropdown: Escape closes it; the phone menu's + button shows the twelve signs */
document.querySelectorAll(".nav-dd").forEach(dd => {
  dd.addEventListener("keydown", e => {if(e.key === "Escape"){dd.classList.add("dd-closed"); dd.querySelector("a.link").focus()}});
  dd.addEventListener("mouseleave", () => dd.classList.remove("dd-closed"));
  dd.addEventListener("mouseenter", () => dd.classList.remove("dd-closed"));
  dd.addEventListener("focusout", e => {if(!dd.contains(e.relatedTarget)) dd.classList.remove("dd-closed")});
});
document.querySelectorAll(".dr-tog").forEach(b => b.addEventListener("click", () => {
  const sub = document.getElementById(b.getAttribute("aria-controls")), open = b.getAttribute("aria-expanded") !== "true";
  b.setAttribute("aria-expanded", open); sub.hidden = !open;
}));
