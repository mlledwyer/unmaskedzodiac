/* Deeper compatibility on the Compatibility page: compares two full charts.
   Needs assets/signs.js (S), assets/deep-data.js (DEEP) and assets/site.js (NDZ).
   The chart math (astronomy, big3-calc) and the city list load only when someone starts.
   Their birth details are worked out on this device and never stored or sent. */
{
const {store} = window.NDZ;
const $ = id => document.getElementById(id);
const box = $("dp");
if(box){
const esc = t => String(t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const LVN = {adhd:"ADHD", autism:"Autism", audhd:"AuDHD", neurotypical:"Neurotypical"};
const ELEM = ["Fire", "Earth", "Air", "Water"];
const loadJS = src => new Promise((ok, no) => {const x = document.createElement("script"); x.src = src; x.onload = ok; x.onerror = no; document.head.appendChild(x)});
let calcReady = null, citiesReady = null, cities = null;
const needCalc = () => calcReady || (calcReady = box.dataset.src.split(" ").reduce((p, u) => p.then(() => loadJS(u)), Promise.resolve()));
const fold = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
let countryName = c => c; try{const dn = new Intl.DisplayNames(["en"], {type:"region"}); countryName = c => {try{return dn.of(c) || c}catch(e){return c}}}catch(e){}
const label = c => c.n+(c.r ? ", "+c.r : "")+", "+countryName(c.c);
function needCities(){
  return citiesReady || (citiesReady = fetch(box.dataset.cities).then(r => r.text()).then(t => {
    const L = t.split("\n").filter(x => x && x[0] !== "#"), tz = L.shift().split(",");
    cities = L.map(r => {const c = r.split("\t"); return {n:c[0], k:fold(c[0]), r:c[1], c:c[2], lat:+c[3], lon:+c[4], tz:tz[+c[5]]}});
  }));
}
const warm = () => {needCalc().catch(() => {}); needCities().catch(() => {})};
box.addEventListener("focusin", warm, {once:true});
box.addEventListener("pointerenter", warm, {once:true});

/* One birth form (date, time or "don't know", city search) */
function form(p){
  const f = {date:$(p+"-date"), time:$(p+"-time"), notime:$(p+"-notime"), city:$(p+"-city"), list:$(p+"-list"), place:null, opts:[], act:-1};
  f.notime.addEventListener("change", () => {f.time.disabled = f.notime.checked; if(f.notime.checked) f.time.value = ""});
  const show = () => {
    const q = fold(f.city.value.trim());
    if(!cities || q.length < 2){f.list.hidden = true; f.city.setAttribute("aria-expanded", "false"); return}
    const a = [], b = [];
    for(const c of cities){if(c.k.startsWith(q)) a.push(c); else if(a.length < 8 && c.k.includes(q)) b.push(c); if(a.length >= 8) break}
    f.opts = a.concat(b).slice(0, 8); f.act = -1;
    f.list.innerHTML = f.opts.length ? f.opts.map((c, i) => '<li role="option" id="'+p+'-o'+i+'" data-i="'+i+'">'+esc(label(c))+'</li>').join("") : '<li class="b-none">No match. Try the nearest bigger city.</li>';
    f.list.hidden = false; f.city.setAttribute("aria-expanded", "true");
  };
  const pick = i => {f.place = f.opts[i]; f.city.value = label(f.place); f.list.hidden = true; f.city.setAttribute("aria-expanded", "false")};
  f.city.addEventListener("input", () => {f.place = null; needCities().then(show)});
  f.city.addEventListener("keydown", e => {
    if(f.list.hidden || !f.opts.length) return;
    if(e.key === "ArrowDown" || e.key === "ArrowUp"){e.preventDefault(); f.act = (f.act + (e.key === "ArrowDown" ? 1 : f.opts.length - 1)) % f.opts.length;
      [...f.list.children].forEach((li, i) => li.classList.toggle("on", i === f.act)); f.city.setAttribute("aria-activedescendant", p+"-o"+f.act)}
    if(e.key === "Enter" && f.act >= 0){e.preventDefault(); pick(f.act)}
    if(e.key === "Escape") f.list.hidden = true;
  });
  f.list.addEventListener("mousedown", e => {const li = e.target.closest("li[data-i]"); if(li){e.preventDefault(); pick(+li.dataset.i)}});
  f.city.addEventListener("blur", () => setTimeout(() => {f.list.hidden = true; f.city.setAttribute("aria-expanded", "false")}, 150));
  f.read = () => {
    if(!f.date.value) return "a birth date";
    if(!f.place) return "a birthplace from the list";
    if(!f.time.value && !f.notime.checked) return "a birth time, or tick \u201cdon't know\u201d";
    return null;
  };
  return f;
}
const fa = form("dpa"), fb = form("dpb");

/* A chart as {sun, moon, mercury, venus, mars, rising}: a sign number, or null when unknown */
function chartFrom(d, tval, pl){
  const [y, mo, da] = d.split("-").map(Number);
  let hh = null, mm = null; if(tval) [hh, mm] = tval.split(":").map(Number);
  const b3 = NDZCALC.bigThree(y, mo, da, hh, mm, pl), fc = NDZCALC.fullChart(y, mo, da, hh, mm, pl);
  const o = {rising:b3.known && b3.rising != null ? b3.rising : null};
  for(const p of fc.planets) if(["sun", "moon", "mercury", "venus", "mars"].includes(p.k)) o[p.k] = p.maybe ? null : p.sign;
  return o;
}

/* "You": birth details from this tab (Find Your Chart), else the saved chart, else the form */
let mine = null, mineFrom = "";
function loadMine(){
  try{
    const s = JSON.parse(sessionStorage.getItem("ndz-birth") || "null");
    if(s && s.d && s.place){mine = {session:s}; mineFrom = "the birth details you entered on Find Your Chart"; return}
  }catch(e){}
  try{
    const c = JSON.parse(store.get("ndz-chart") || "null");
    if(c && c.p){
      const o = {rising:null}; for(const p of c.p) if(["sun", "moon", "mercury", "venus", "mars"].includes(p.k)) o[p.k] = p.s;
      if(c.r != null) o.rising = c.r;
      else{try{const b = JSON.parse(store.get("ndz-b3") || "null"); if(b && b.r !== "" && b.r != null) o.rising = b.r|0}catch(e){}}
      if(o.sun != null){mine = {chart:o}; mineFrom = "your saved chart"}
    }
  }catch(e){}
}
loadMine();
const using = $("dp-using"), fA = $("dpa-form");
function showMine(){
  if(mine && !box.dataset.mineoff){
    using.innerHTML = 'Using '+esc(mineFrom)+'. <button type="button" class="linkbtn" id="dp-other">Use different birth info</button>';
    using.hidden = false; fA.hidden = true;
  }else{using.hidden = true; fA.hidden = false}
}
showMine();
using.addEventListener("click", e => {if(e.target.id === "dp-other"){box.dataset.mineoff = "1"; showMine(); fa.date.focus()}});

/* How two signs relate */
const relOf = (x, y) => x === y ? "same" : x % 4 === y % 4 ? "kin" : (x % 4) + (y % 4) === 2 || (x % 4) + (y % 4) === 4 ? "flow" : "friction";

const msg = $("dp-msg"), out = $("c-out");
let last = null;
const say = t => {msg.textContent = t; msg.classList.add("on")};
const DEFAULT_MSG = msg.textContent;

$("dp-go").addEventListener("click", async () => {
  const la = $("c-al").value, lb = $("c-bl").value;
  if(!la || !lb){say("Pick a spice level for each of you in the sentence above first."); $(la ? "c-bl" : "c-al").focus(); return}
  const useMine = mine && !box.dataset.mineoff;
  const missA = useMine ? null : fa.read(), missB = fb.read();
  if(missA){say("For you, add "+missA+"."); return}
  if(missB){say("For them, add "+missB+"."); return}
  say("Working it out\u2026");
  try{await needCalc()}catch(e){say("The chart math didn't load. Check your connection and try again."); return}
  let A, B;
  try{
    A = useMine ? (mine.chart || chartFrom(mine.session.d, mine.session.t, mine.session.place)) : chartFrom(fa.date.value, fa.time.value, fa.place);
    B = chartFrom(fb.date.value, fb.time.value, fb.place);
  }catch(e){say("Something went wrong working out the charts. Please check the dates and try again."); return}
  msg.textContent = DEFAULT_MSG;
  /* the Sun sign tab shows the same pair afterwards */
  for(const [id, v] of [["c-as", A.sun], ["c-bs", B.sun]]) if(v != null) $(id).value = v;
  last = {A, B}; redraw();
  out.scrollIntoView({behavior:"smooth", block:"start"});
});
function redraw(){
  const la = $("c-al").value, lb = $("c-bl").value;
  if(!last || !la || !lb) return;
  window.NDZCOMPAT.showFull(render(last.A, last.B, la, lb, document.querySelector('input[name="dp-kind"]:checked').value, fb.nameEl.value.trim()));
}
/* changing a spice level, the relationship or the name updates a reading already showing */
for(const id of ["c-al", "c-bl"]) $(id).addEventListener("change", redraw);
document.querySelectorAll('input[name="dp-kind"]').forEach(r => r.addEventListener("change", redraw));
$("dpb-name").addEventListener("change", redraw);
fb.nameEl = $("dpb-name");

function render(A, B, la, lb, kind, name){
  const them = name ? esc(name) : "them";
  const Them = name ? esc(name) : "Them", Their = name ? esc(name)+"'s" : "Their";
  const N = i => S[i].n;
  const rows = [
    ["moon", A.moon, B.moon, "Your Moon", Their+" Moon"],
    ["mercury", A.mercury, B.mercury, "Your Mercury", Their+" Mercury"],
    ["venus", A.venus, B.venus, "Your Venus", Their+" Venus"],
    ["mars", A.mars, B.mars, "Your Mars", Their+" Mars"],
    ["rising", A.rising, B.rising, "Your Rising", Their+" Rising"],
    ["sunmoon", A.sun, B.moon, "Your Sun", Their+" Moon"],
    ["sunmoon", B.sun, A.moon, Their+" Sun", "Your Moon"]
  ];
  let h = "", good = 0, bad = 0, skipped = [];
  for(const [k, x, y, lx, ly] of rows){
    const P = DEEP.pairs[k];
    if(x == null || y == null){const why = P.title+(k === "rising" ? " (needs both birth times)" : " (a sign changed on that birthday, so a birth time would settle it)"); if(!skipped.includes(why)) skipped.push(why); continue}
    const r = relOf(x, y), base = r === "same" ? "kin" : r;
    if(base === "friction") bad++; else good++;
    const ex = x % 4 === y % 4 ? ELEM[x % 4] : ELEM[x % 4]+" and "+ELEM[y % 4];
    h += '<section class="dp-card dp-'+base+'"><p class="mono">'+esc(P.sub)+'</p><h3>'+esc(lx)+' in '+N(x)+' <span aria-hidden="true">+</span><span class="sr"> and </span> '+ly+' in '+N(y)+'</h3>'
      +'<p class="dp-tag"><span>'+DEEP.rel[r]+'</span> '+esc(ex)+'</p>'
      +'<p>'+esc(P[base])+' '+esc(P.kind[kind])+'</p>'
      +(la === lb ? '<p class="dp-tip"><b>For both of you ('+LVN[la]+'):</b> '+esc(P.tip[la])+'</p>'
        : '<p class="dp-tip"><b>For you ('+LVN[la]+'):</b> '+esc(P.tip[la])+'</p><p class="dp-tip"><b>For '+them+' ('+LVN[lb]+'):</b> '+esc(P.tip[lb])+'</p>')
      +'</section>';
  }
  const n = good + bad, s = bad === 0 ? DEEP.summary.easy : bad <= n / 2 ? DEEP.summary.mix : DEEP.summary.teach;
  const kindName = (DEEP.kinds.find(x => x[0] === kind) || [, ""])[1].toLowerCase();
  let top = '<div class="dp-sum"><p class="mono">You + '+Them+' \u00b7 as '+esc(kindName)+'</p><h2>'+esc(s[0])+'</h2><p>'+esc(s[1])+'</p>'
    +'<p class="dp-count">'+(bad === 0 ? 'All <b>'+n+'</b> pairings flow easily.' : '<b>'+good+'</b> of '+n+' pairings flow easily, and <b>'+bad+'</b> '+(bad === 1 ? "teaches" : "teach")+'.')+'</p></div>';
  let foot = skipped.length ? '<p class="dp-skip">Not included: '+esc(skipped.join("; "))+'.</p>' : "";
  foot += '<p class="dp-note">For fun, not diagnosis. '+Their+' birth details were worked out on this device and haven\'t been saved or sent anywhere.</p>';
  const sun = A.sun != null && B.sun != null ? '<div class="dp-sun">'+window.NDZCOMPAT.build({s:A.sun, l:la}, {s:B.sun, l:lb}).replace('<div class="mono">', '<div class="mono">Your Sun signs \u00b7 ')+'</div>' : "";
  return top + sun + '<div class="dp-grid">'+h+'</div>' + foot;
}
}
}
