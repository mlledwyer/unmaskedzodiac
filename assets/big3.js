/* Big Three page: pick a spice level, Sun, Rising and Moon. Each part shows as soon
   as its sign is chosen. Needs assets/signs.js (S), assets/big3-data.js and assets/site.js (NDZ). */
{
const {store} = window.NDZ;
const $ = id => document.getElementById(id);
const LV = [["adhd","ADHD","adhd"],["autism","Autistic","aut"],["audhd","AuDHD","aud"]];
const els = {l:$("b-l"), s:$("b-s"), r:$("b-r"), m:$("b-m")};
const out = $("b-out");
const slug = i => S[i].n.toLowerCase();
const signOpts = ph => '<option value="">'+ph+'</option>'+S.map((s,i) => '<option value="'+i+'">'+s.n+'</option>').join("");
els.l.innerHTML = '<option value="">Level</option>'+LV.map(([v,n]) => '<option value="'+v+'">'+n+'</option>').join("");
els.s.innerHTML = signOpts("Sun sign"); els.r.innerHTML = signOpts("Rising sign"); els.m.innerHTML = signOpts("Moon sign");
const EX = {l:"audhd", s:8, r:6, m:8};

/* Defaults: a shared link wins, then what this visitor picked before */
let st = {l:"", s:"", r:"", m:""};
try{const v = JSON.parse(store.get("ndz") || "null"); if(v && v.c){st.s = (v.s|0) % 12; st.l = LV[Math.min(2, v.l|0)][0]}}catch(e){}
try{const v = JSON.parse(store.get("ndz-b3") || "null"); if(v){if(v.r !== "" && v.r != null) st.r = v.r|0; if(v.m !== "" && v.m != null) st.m = v.m|0}}catch(e){}
function fromHash(){
  const p = decodeURIComponent(location.hash.slice(1)).split("/");
  if(p.length !== 4 || !LV.some(x => x[0] === p[0])) return;
  const ix = n => {const i = S.findIndex(x => x.n.toLowerCase() === n); return i < 0 ? "" : i};
  st = {l:p[0], s:ix(p[1]), r:ix(p[2]), m:ix(p[3])};
}
fromHash();
for(const k in els) els[k].value = st[k];

const esc = t => String(t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
function part(kind, sub, sign, prof, link){
  return '<div class="b-part"><p class="mono">'+kind+' \u00b7 '+sub+'</p><h3>'+esc(sign)+'</h3><h4>'+esc(prof[0])+'</h4><p>'+esc(prof[1])+'</p><ul>'+prof[2].map(t => '<li>'+esc(t)+'</li>').join("")+'</ul>'+(link || "")+'</div>';
}
function hole(kind, sub, what){
  return '<div class="b-part b-hole"><p class="mono">'+kind+' \u00b7 '+sub+'</p><p>Pick your '+what+' sign to see this part.</p></div>';
}
function save(){
  try{
    const v = JSON.parse(store.get("ndz") || "null") || {};
    if(st.s !== "" && st.l !== ""){v.s = st.s; v.l = LV.findIndex(x => x[0] === st.l); v.c = 1; store.set("ndz", JSON.stringify(v))}
    store.set("ndz-b3", JSON.stringify({r:st.r, m:st.m}));
  }catch(e){}
}

function render(user){
  for(const k in els){st[k] = els[k].value === "" ? "" : (k === "l" ? els[k].value : +els[k].value); els[k].classList.toggle("empty", els[k].value === "")}
  if(user) save();
  const any = st.s !== "" || st.r !== "" || st.m !== "";
  if(st.l === "" || !any){
    out.innerHTML = '<div class="c-empty"><h2>The mask, the core and what\'s underneath.</h2><p>Choose your spice level, then any signs you know. Your Sun is your core self. Your Rising is the mask people see first. Your Moon is what\'s underneath. Don\'t know your Rising or Moon? Pick what you have, and the rest can wait.</p><button class="btn" id="b-example">See an example</button></div>';
    try{history.replaceState(null, "", location.pathname)}catch(e){}
    document.title = "Your Big Three \u00b7 The Unmasked Zodiac";
    return;
  }
  const lv = LV.find(x => x[0] === st.l), k = lv[2];
  const parts = [], bits = [lv[1]];
  if(st.r !== ""){parts.push(part("Rising", "The mask", S[st.r].n+" Rising", RISING[slug(st.r)][k])); bits.push(S[st.r].n+" Rising")}
  else parts.push(hole("Rising", "The mask", "Rising"));
  if(st.s !== ""){parts.push(part("Sun", "The core", S[st.s].n+" Sun", S[st.s][k], '<a class="b-more" href="/signs/'+slug(st.s)+'/">Full '+S[st.s].n+' profile</a>')); bits.push(S[st.s].n+" Sun")}
  else parts.push(hole("Sun", "The core", "Sun"));
  if(st.m !== ""){parts.push(part("Moon", "What's underneath", S[st.m].n+" Moon", MOON[slug(st.m)][k])); bits.push(S[st.m].n+" Moon")}
  else parts.push(hole("Moon", "What's underneath", "Moon"));
  let h = '<div class="mono">'+esc(bits.join(" \u00b7 "))+'</div>';
  if(st.r !== "" && st.m !== "") h += '<h2 class="b-gap">People meet <span>'+esc(RISING[slug(st.r)][k][0])+'</span>. Underneath lives <span>'+esc(MOON[slug(st.m)][k][0])+'</span>.</h2>';
  else h += '<h2 class="b-gap">Your Big Three, so far.</h2>';
  h += '<div class="b-three">'+parts.join("")+'</div><div class="pnav" style="justify-content:flex-start"><button class="btn" id="b-copy">Copy link</button></div>';
  out.innerHTML = h;
  const nm = i => i === "" ? "-" : slug(i);
  try{history.replaceState(null, "", "#"+st.l+"/"+nm(st.s)+"/"+nm(st.r)+"/"+nm(st.m))}catch(e){}
  document.title = bits.join(" \u00b7 ")+" \u00b7 The Unmasked Zodiac";
}

for(const k in els) els[k].addEventListener("change", () => render(true));
$("b-clear").addEventListener("click", () => {for(const k in els) els[k].value = ""; render(true); els.l.focus()});
out.addEventListener("click", e => {
  if(e.target.id === "b-example"){for(const k in els) els[k].value = EX[k]; render()}
  if(e.target.id === "b-copy"){
    const btn = e.target;
    const done = () => {btn.textContent = "Copied"; setTimeout(() => btn.textContent = "Copy link", 1600)};
    if(navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, () => {});
  }
});
window.addEventListener("hashchange", () => {fromHash(); for(const k in els) els[k].value = st[k]; render()});
render();
}
