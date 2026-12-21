/* Big Three page: pick a spice level, Sun, Moon and Rising. Each part shows as soon
   as its sign is chosen. Needs assets/signs.js (S), assets/big3-data.js and assets/site.js (NDZ). */
{
const {store} = window.NDZ;
const $ = id => document.getElementById(id);
const LV = [["adhd","ADHD","adhd"],["autism","Autism","aut"],["audhd","AuDHD","aud"]];
const els = {l:$("b-l"), s:$("b-s"), r:$("b-r"), m:$("b-m")};
const out = $("b-out");
const slug = i => S[i].n.toLowerCase();
const signOpts = ph => '<option value="">'+ph+'</option>'+S.map((s,i) => '<option value="'+i+'">'+s.n+'</option>').join("");
els.l.innerHTML = '<option value="">Level</option>'+LV.map(([v,n]) => '<option value="'+v+'">'+n+'</option>').join("");
els.s.innerHTML = signOpts("Sun sign"); els.r.innerHTML = signOpts("Rising sign"); els.m.innerHTML = signOpts("Moon sign");
const EX = {l:"audhd", s:8, r:6, m:8};

/* Defaults: a shared link wins, then what this visitor picked before */
let st = {l:"", s:"", r:"", m:""}, calc = null;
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
    out.innerHTML = '<div class="c-empty"><h2>The core, what\'s underneath and the mask.</h2><p>Choose your spice level, then any signs you know. Your Sun is your core self. Your Moon is what\'s underneath. Your Rising is the mask people see first. Don\'t know your Moon or Rising? Pick what you have, and the rest can wait.</p><button class="btn" id="b-example">See an example</button></div>';
    try{history.replaceState(null, "", location.pathname)}catch(e){}
    document.title = "Your Big Three \u00b7 The Unmasked Zodiac";
    return;
  }
  const lv = LV.find(x => x[0] === st.l), k = lv[2];
  const parts = [], bits = [lv[1]];
  if(st.s !== ""){parts.push(part("Sun", "The core", S[st.s].n+" Sun", S[st.s][k], '<a class="b-more" href="/signs/'+slug(st.s)+'/">Full '+S[st.s].n+' profile</a>')); bits.push(S[st.s].n+" Sun")}
  else parts.push(hole("Sun", "The core", "Sun"));
  if(st.m !== ""){parts.push(part("Moon", "What's underneath", S[st.m].n+" Moon", MOON[slug(st.m)][k])); bits.push(S[st.m].n+" Moon")}
  else parts.push(hole("Moon", "What's underneath", "Moon"));
  if(st.r !== ""){parts.push(part("Rising", "The mask", S[st.r].n+" Rising", RISING[slug(st.r)][k])); bits.push(S[st.r].n+" Rising")}
  else parts.push(hole("Rising", "The mask", "Rising"));
  let h = '<div class="mono">'+esc(bits.join(" \u00b7 "))+'</div>';
  if(st.r !== "" && st.m !== "") h += '<h2 class="b-gap">People meet <span>'+esc(RISING[slug(st.r)][k][0])+'</span>. Underneath lives <span>'+esc(MOON[slug(st.m)][k][0])+'</span>.</h2>';
  else h += '<h2 class="b-gap">Your Big Three, so far.</h2>';
  const calcOk = calc && st.s === calc.sun && st.r === calc.rising && st.m === calc.moon, skyOk = calcOk && calc.known;
  h += '<div class="b-three">'+parts.join("")+'</div><div class="pnav" style="justify-content:flex-start">'+(skyOk ? '<button class="btn b-skybtn" id="b-sky">See your birth sky</button>' : '')+'<button class="btn" id="b-copy">Copy link</button></div>';
  if(calcOk && calc.chart) h += chartHTML(calc.chart, k);
  out.innerHTML = h;
  const nm = i => i === "" ? "-" : slug(i);
  try{history.replaceState(null, "", "#"+st.l+"/"+nm(st.s)+"/"+nm(st.r)+"/"+nm(st.m))}catch(e){}
  document.title = bits.join(" \u00b7 ")+" \u00b7 The Unmasked Zodiac";
}

for(const k in els) els[k].addEventListener("change", () => render(true));
$("b-clear").addEventListener("click", () => {for(const k in els) els[k].value = ""; render(true); els.l.focus()});
out.addEventListener("click", e => {
  if(e.target.id === "b-sky" && calc){openSky()}
  if(e.target.id === "b-example"){for(const k in els) els[k].value = EX[k]; render()}
  if(e.target.id === "b-copy"){
    const btn = e.target;
    const done = () => {btn.textContent = "Copied"; setTimeout(() => btn.textContent = "Copy link", 1600)};
    if(navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, () => {});
  }
});
/* ---------- Full chart ---------- */
const ORD = n => n+(n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");
const PL = {}, HO = {};
if(typeof CHART !== "undefined"){CHART.planets.forEach(p => PL[p.k] = p); CHART.houses.forEach(x => HO[x.k] = x)}
function chartHTML(c, k){
  const rows = c.planets.map(p => {
    const sign = S[p.sign].n, deg = p.deg+"\u00b0";
    let title, href, sub;
    if(p.k === "sun"){title = S[p.sign][k][0]; href = "/signs/"+slug(p.sign)+"/"; sub = "The core"}
    else if(p.k === "moon"){title = MOON[slug(p.sign)][k][0]; href = "/big-three/"; sub = "What's underneath"}
    else{const P = PL[p.k]; if(!P) return ""; const ins = P.inSign && P.inSign[slug(p.sign)] && P.inSign[slug(p.sign)][k]; title = (ins || P[k])[0]; href = "/planets/"+p.k+"/"; sub = P.sub}
    const signTxt = p.maybe ? S[p.maybe[0]].n+" or "+S[p.maybe[1]].n : sign+" "+deg;
    const house = p.house ? '<a href="/houses/'+p.house+'/">'+ORD(p.house)+' house</a><span>'+esc(HO[p.house] ? HO[p.house][k][0] : "")+'</span>' : '<span class="fc-dim">Needs a birth time</span>';
    return '<li><div class="fc-p"><a href="'+href+'">'+esc(p.n)+'</a><span>'+esc(sub)+'</span></div><div class="fc-s"><b>'+esc(signTxt)+'</b><span>'+esc(title)+'</span></div><div class="fc-h">'+house+'</div></li>';
  }).join("");
  let saved = false; try{saved = !!store.get("ndz-chart")}catch(e){}
  return '<section class="fc" aria-labelledby="fc-h"><h2 id="fc-h">Your full chart</h2><p>Each planet is a part of you. Its sign is the style, and its house is the room of your life where it shows up. Tap any planet or house to read it at your spice level.'+(c.known ? '' : ' Houses need a birth time, so they\'re left out.')+'</p>'
    +'<ul class="fc-list"><li class="fc-head" aria-hidden="true"><div>Planet</div><div>Sign</div><div>House</div></li>'+rows+'</ul>'
    +(c.houses && c.houses.system !== "Placidus" ? '<p class="fc-note">Placidus houses can\'t be drawn this far north or south, so these are Porphyry houses.</p>' : '')
    +'<div class="pnav" style="justify-content:flex-start"><button class="btn" id="fc-save">'+(saved ? "Update my placements on the Planets and Houses pages" : "Show my placements on the Planets and Houses pages")+'</button>'+(saved ? '<button class="btn" id="fc-forget">Forget my chart</button>' : '')+'</div>'
    +'<p class="fc-note">This keeps only which sign and house each planet is in, on this device. Never your birth details.</p></section>';
}
out.addEventListener("click", e => {
  if(e.target.id === "fc-save" && calc && calc.chart){
    try{store.set("ndz-chart", JSON.stringify({v:1, known:calc.chart.known, p:calc.chart.planets.map(p => ({k:p.k, s:p.maybe ? null : p.sign, h:p.house || null}))})); e.target.textContent = "Saved. Your placements now show on the Planets and Houses pages."}catch(err){}
  }
  if(e.target.id === "fc-forget"){try{store.set("ndz-chart", "")}catch(err){} render()}
});

/* ---------- Calculator ---------- */
const box = $("b-calc"), form = $("b-form"), msg = $("b-msg"), city = $("b-city"), list = $("b-list"), notime = $("b-notime"), tIn = $("b-time");
const loadJS = src => new Promise((ok, no) => {const x = document.createElement("script"); x.src = src; x.onload = ok; x.onerror = no; document.head.appendChild(x)});
let calcReady = null, skyReady = null, cities = null, citiesReady = null, place = null, opts = [], act = -1;
const needCalc = () => calcReady || (calcReady = box.dataset.src.split(" ").reduce((p, u) => p.then(() => loadJS(u)), Promise.resolve()));
const needSky = () => skyReady || (skyReady = needCalc().then(() => box.dataset.sky.split(" ").reduce((p, u) => p.then(() => loadJS(u)), Promise.resolve())));
let countryName = c => c; try{const dn = new Intl.DisplayNames(["en"], {type:"region"}); countryName = c => {try{return dn.of(c) || c}catch(e){return c}}}catch(e){}
const fold = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function needCities(){
  return citiesReady || (citiesReady = fetch(box.dataset.cities).then(r => r.text()).then(t => {
    const L = t.split("\n").filter(x => x && x[0] !== "#"), tz = L.shift().split(",");
    cities = L.map(r => {const c = r.split("\t"); return {n:c[0], k:fold(c[0]), r:c[1], c:c[2], lat:+c[3], lon:+c[4], tz:tz[+c[5]]}});
  }));
}
box.addEventListener("toggle", () => {if(box.open){needCalc().catch(() => {}); needCities().catch(() => {})}});
notime.addEventListener("change", () => {tIn.disabled = notime.checked; if(notime.checked) tIn.value = ""});
const label = c => c.n+(c.r ? ", "+c.r : "")+", "+countryName(c.c);
function showList(){
  const q = fold(city.value.trim());
  if(!cities || q.length < 2){list.hidden = true; city.setAttribute("aria-expanded", "false"); return}
  const a = [], b = [];
  for(const c of cities){if(c.k.startsWith(q)) a.push(c); else if(a.length < 8 && c.k.includes(q)) b.push(c); if(a.length >= 8) break}
  opts = a.concat(b).slice(0, 8); act = -1;
  list.innerHTML = opts.length ? opts.map((c, i) => '<li role="option" id="b-o'+i+'" data-i="'+i+'">'+esc(label(c))+'</li>').join("") : '<li class="b-none">No match. Try the nearest bigger city.</li>';
  list.hidden = false; city.setAttribute("aria-expanded", "true");
}
function pick(i){place = opts[i]; city.value = label(place); list.hidden = true; city.setAttribute("aria-expanded", "false")}
city.addEventListener("input", () => {place = null; needCities().then(showList)});
city.addEventListener("keydown", e => {
  if(list.hidden || !opts.length) return;
  if(e.key === "ArrowDown" || e.key === "ArrowUp"){e.preventDefault(); act = (act + (e.key === "ArrowDown" ? 1 : opts.length - 1)) % opts.length;
    [...list.children].forEach((li, i) => li.classList.toggle("on", i === act)); city.setAttribute("aria-activedescendant", "b-o"+act)}
  if(e.key === "Enter" && act >= 0){e.preventDefault(); pick(act)}
  if(e.key === "Escape"){list.hidden = true}
});
list.addEventListener("mousedown", e => {const li = e.target.closest("li[data-i]"); if(li){e.preventDefault(); pick(+li.dataset.i)}});
city.addEventListener("blur", () => setTimeout(() => {list.hidden = true; city.setAttribute("aria-expanded", "false")}, 150));

form.addEventListener("submit", async e => {
  e.preventDefault();
  const say = t => {msg.textContent = t; msg.classList.add("on")};
  const d = $("b-date").value;
  if(!d){say("Add your birth date first."); $("b-date").focus(); return}
  if(!notime.checked && !tIn.value){say("Add your birth time, or tick \"I don't know my birth time\"."); tIn.focus(); return}
  if(!place){say("Pick your birthplace from the list."); city.focus(); return}
  try{await needCalc()}catch(err){say("The calculator didn't load. Check your connection and try again."); return}
  const [y, mo, da] = d.split("-").map(Number);
  let hh = null, mm = null; if(!notime.checked) [hh, mm] = tIn.value.split(":").map(Number);
  const r = NDZCALC.bigThree(y, mo, da, hh, mm, place);
  calc = {known:r.known, sun:r.sun, rising:r.rising == null ? "" : r.rising, moon:r.moon == null ? "" : r.moon, date:r.date, place, y, mo, da, hh, mm, chart:NDZCALC.fullChart(y, mo, da, hh, mm, place)};
  els.s.value = r.sun; els.r.value = calc.rising; els.m.value = calc.moon;
  const N = i => S[i].n;
  let t;
  if(r.known) t = "Your Big Three: "+N(r.sun)+" Sun, "+N(r.moon)+" Moon, "+(r.rising == null ? "and no Rising (that far north or south, the zodiac can skip the horizon)." : N(r.rising)+" Rising.");
  else{
    t = "Your Big Three so far: "+N(r.sun)+" Sun"+(r.sunAlt.length > 1 ? " (the Sun changed signs that day, so it could be "+N(r.sunAlt[1])+")" : "");
    t += r.moon != null ? ", "+N(r.moon)+" Moon." : ". Your Moon changed signs that day: it was in "+N(r.moonAlt[0])+" or "+N(r.moonAlt[1])+". A birth time would settle it.";
    t += " Your Rising needs a birth time.";
  }
  if(els.l.value === "") t += " Now pick your spice level.";
  say(t);
  render(true);
  if(els.l.value === "") els.l.focus(); else out.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block:"start"});
});

async function openSky(){
  const btn = $("b-sky"); if(btn){btn.disabled = true; btn.textContent = "Loading the sky..."}
  try{await needSky(); window.NDZSKY.open(calc)}
  catch(err){if(btn) btn.textContent = "Couldn't load the sky. Try again."}
  if(btn){btn.disabled = false; setTimeout(() => {if(btn.textContent.startsWith("Loading")) btn.textContent = "See your birth sky"}, 50)}
}

window.addEventListener("hashchange", () => {fromHash(); for(const k in els) els[k].value = st[k]; render()});
render();
}
