/* Compatibility page: a sentence of four dropdowns, result shown instantly below.
   Needs assets/signs.js (S), assets/compat-data.js and assets/site.js (NDZ). */
{
const {store} = window.NDZ;
const $ = id => document.getElementById(id);
const LV = [["adhd","ADHD"],["autism","Autistic"],["audhd","AuDHD"],["neurotypical","Neurotypical"]];
const ADJ = {adhd:"ADHD", autism:"Autistic", audhd:"AuDHD", neurotypical:"Neurotypical"};
const slug = i => S[i].n.toLowerCase();
const an = w => /^[AEIOU]/i.test(w) ? "an" : "a";
const els = {as:$("c-as"), al:$("c-al"), bs:$("c-bs"), bl:$("c-bl")};
const out = $("c-out");

for(const k of ["as","bs"]) els[k].innerHTML = '<option value="">Sign</option>'+S.map((s,i) => '<option value="'+i+'">'+s.n+'</option>').join("");
for(const k of ["al","bl"]) els[k].innerHTML = '<option value="">Level</option>'+LV.map(([v,n]) => '<option value="'+v+'">'+n+'</option>').join("");
const EX = {a:{s:8, l:"audhd"}, b:{s:3, l:"adhd"}};

/* Defaults: a shared link wins, then the visitor's own sign, then the starter pair */
let a = {s:"", l:""}, b = {s:"", l:""};
try{const v = JSON.parse(store.get("ndz") || "null"); if(v && v.c){a = {s:(v.s|0) % 12, l:LV[Math.min(2, v.l|0)][0]}}}catch(e){}
function fromHash(){
  const m = decodeURIComponent(location.hash.slice(1)).match(/^([a-z]+)-(adhd|autism|audhd|neurotypical)\+([a-z]+)-(adhd|autism|audhd|neurotypical)$/);
  if(!m) return false;
  const ia = S.findIndex(x => x.n.toLowerCase() === m[1]), ib = S.findIndex(x => x.n.toLowerCase() === m[3]);
  if(ia < 0 || ib < 0) return false;
  a = {s:ia, l:m[2]}; b = {s:ib, l:m[4]}; return true;
}
fromHash();
function setSelects(){els.as.value = a.s; els.al.value = a.l; els.bs.value = b.s; els.bl.value = b.l}
setSelects();

const key = (x, y) => [x, y].sort().join("+");
const P = t => '<p>'+t+'</p>';

/* Two ways to compare: Sun signs (instant) or Full charts (birth info, drawn by deep.js) */
const card = $("dp"), full = $("c-full"), tabSun = $("c-tab-sun"), tabFull = $("c-tab-full");
let mode = location.hash === "#full" ? "full" : "sun", fullHTML = "";
function setMode(m, focus){
  mode = m;
  card.classList.toggle("is-full", m === "full");
  tabSun.setAttribute("aria-selected", m === "sun"); tabFull.setAttribute("aria-selected", m === "full");
  full.hidden = m !== "full";
  render(false);
  if(m === "full"){try{history.replaceState(null, "", "#full")}catch(e){} if(focus) els.al.focus()}
}
tabSun.addEventListener("click", () => setMode("sun"));
tabFull.addEventListener("click", () => setMode("full", true));
[tabSun, tabFull].forEach((t, i, all) => t.addEventListener("keydown", e => {
  if(e.key === "ArrowRight" || e.key === "ArrowLeft"){e.preventDefault(); const n = all[1 - i]; n.focus(); n.click()}
}));
window.NDZCOMPAT = {
  build: (x, y) => build(x, y),
  showFull(h){fullHTML = h; render(false)}
};

/* The Sun sign reading for two people ({s: sign number, l: level}) */
function build(x, y){
  const who = p => ADJ[p.l]+" "+S[p.s].n;
  const sign = SIGN_PAIRS[key(slug(x.s), slug(y.s))];
  const spice = SPICE_PAIRS[key(x.l, y.l)];
  const sa = S[x.s], sb = S[y.s];
  let h = '<div class="mono">'+who(x)+' + '+who(y)+'</div>';
  if(sign){
    h += '<h2>'+sign.name+'</h2>';
    h += '<div class="c-block"><h3>The classic take</h3>'+P(sign.classic)+'</div>';
    h += '<div class="c-two"><div class="c-block"><h3>Where you click</h3>'+P(sign.click)+'</div><div class="c-block"><h3>Where you clash</h3>'+P(sign.clash)+'</div></div>';
  } else {
    h += '<h2>'+sa.n+' + '+sb.n+'</h2><div class="c-block c-soon"><h3>The classic take</h3>'+P('We\'re still writing the '+sa.n+' and '+sb.n+' pairing. The spice side is ready below.')+'</div>';
  }
  h += '<div class="c-block c-spice"><h3>The unmasked take: '+spice.name+'</h3>'+P(spice.share)+'</div>';
  const t = spice.tips;
  h += '<div class="c-block"><h3>Tiny tips</h3>';
  if(t.both) h += '<p><b>For both of you:</b> '+t.both+'</p>';
  else h += '<p><b>For the '+who(x)+':</b> '+t[x.l]+'</p><p><b>For the '+who(y)+':</b> '+t[y.l]+'</p>';
  return h + '</div>';
}

function render(scroll){
  a = {s:els.as.value, l:els.al.value}; b = {s:els.bs.value, l:els.bl.value};
  for(const k in els) els[k].classList.toggle("empty", els[k].value === "");
  const lab = l => (LV.find(x => x[0] === l) || [,"AuDHD"])[1];
  $("c-art1").textContent = an(lab(a.l)); $("c-art2").textContent = an(lab(b.l));
  out.classList.toggle("c-flush", mode === "full" && !!fullHTML);
  if(mode === "full"){
    out.innerHTML = fullHTML || '<div class="c-empty"><h2>Compare your full charts</h2><p>Pick a spice level for each of you, add both birth details, then press Compare our charts. Your reading shows up here, Sun signs and all.</p></div>';
    document.title = "Compatibility \u00b7 The Unmasked Zodiac";
    return;
  }
  if(a.s === "" || a.l === "" || b.s === "" || b.l === ""){
    out.innerHTML = '<div class="c-empty"><h2>Who\'s in this pairing?</h2><p>Choose a spice level and a sign for each of you. Your match shows up here as soon as all four are picked.</p><button class="btn" id="c-example">See an example</button></div>';
    try{history.replaceState(null, "", location.pathname)}catch(e){}
    document.title = "Compatibility \u00b7 The Unmasked Zodiac";
    return;
  }
  a.s = +a.s; b.s = +b.s;
  const who = x => ADJ[x.l]+" "+S[x.s].n;
  let h = build(a, b);
  h += '<div class="pnav" style="justify-content:flex-start"><button class="dl" id="c-copy"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2h8v8H6zM2 6h4M2 6v8h8v-4" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>Copy link to this pairing</span></button></div>';
  h += '<p class="c-more">Know your birth details? <button type="button" class="linkbtn" id="c-gofull">Compare your full charts</button></p>';
  out.innerHTML = h;
  const hash = "#"+slug(a.s)+"-"+a.l+"+"+slug(b.s)+"-"+b.l;
  try{history.replaceState(null, "", hash)}catch(e){}
  document.title = who(a)+" + "+who(b)+" \u00b7 Compatibility \u00b7 The Unmasked Zodiac";
  if(scroll && matchMedia("(max-width:820px)").matches) out.scrollIntoView({behavior:"smooth", block:"start"});
}
for(const k in els) els[k].addEventListener("change", () => render(true));
$("c-clear").addEventListener("click", () => {a = {s:"", l:""}; b = {s:"", l:""}; setSelects(); render(false); els.al.focus()});
out.addEventListener("click", e => {if(e.target.closest("#c-example")){a = {...EX.a}; b = {...EX.b}; setSelects(); render(false)} if(e.target.closest("#c-gofull")){setMode("full", true); card.scrollIntoView({behavior:"smooth", block:"start"})}});
window.addEventListener("hashchange", () => {if(fromHash()){setSelects(); if(mode !== "sun") setMode("sun"); else render(false)}});
out.addEventListener("click", async e => {
  const btn = e.target.closest("#c-copy"); if(!btn) return;
  const lab = btn.querySelector("span"), old = lab.textContent;
  try{await navigator.clipboard.writeText(location.href); lab.textContent = "Link copied"}catch(err){lab.textContent = "Copy the address bar link"}
  setTimeout(() => {lab.textContent = old}, 2200);
});
setMode(mode);
}
