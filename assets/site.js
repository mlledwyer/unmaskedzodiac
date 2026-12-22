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

// Shop bag count on the Shop link in the menu (the bag lives in this browser).
(function(){
  const draw = () => {
    let n = 0; try{(JSON.parse(localStorage.getItem("ndz-bag")) || []).forEach(x => n += Number(x.q) || 0)}catch(e){}
    document.querySelectorAll('.nav a[href="/shop/"], .drawer a[href="/shop/"]').forEach(a => {
      let b = a.querySelector(".bagn");
      if(!n){if(b) b.remove(); a.removeAttribute("aria-label"); return}
      if(!b){b = document.createElement("span"); b.className = "bagn"; a.appendChild(b)}
      b.textContent = n; a.setAttribute("aria-label", "Shop, " + n + (n === 1 ? " item" : " items") + " in your bag");
    });
  };
  draw(); window.addEventListener("ndz-bag", draw); window.addEventListener("storage", e => {if(e.key === "ndz-bag") draw()});
})();
