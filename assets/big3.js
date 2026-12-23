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
  if(calcOk && calc.chart) h += readingHTML(calc.chart, k) + chartHTML(calc.chart, k);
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
/* The chart wheel: zodiac ring outside, houses inside, planets at their degrees.
   Rising sits on the left (no birth time: 0 Aries on the left), signs run counterclockwise. */
const ABBR = {sun:"SUN", moon:"MOON", mercury:"MER", venus:"VEN", mars:"MARS", jupiter:"JUP", saturn:"SAT", uranus:"URA", neptune:"NEP", pluto:"PLU", chiron:"CHI"};
function wheelSVG(c){
  const W = 640, cx = W / 2, cy = W / 2, R1 = 300, R2 = 254, R3 = 216, R4 = 70;
  const base = c.houses ? c.houses.asc : 0;
  const ang = lon => Math.PI + (lon - base) * Math.PI / 180;
  const pt = (lon, r) => [cx + r * Math.cos(ang(lon)), cy - r * Math.sin(ang(lon))];
  const f = n => n.toFixed(1);
  let g = '<circle cx="'+cx+'" cy="'+cy+'" r="'+R1+'" class="w-ln w-thick"/><circle cx="'+cx+'" cy="'+cy+'" r="'+R2+'" class="w-ln w-thick"/><circle cx="'+cx+'" cy="'+cy+'" r="'+R4+'" class="w-ln"/>';
  for(let i = 0; i < 12; i++){
    const [x1, y1] = pt(i * 30, R2), [x2, y2] = pt(i * 30, R1);
    g += '<line x1="'+f(x1)+'" y1="'+f(y1)+'" x2="'+f(x2)+'" y2="'+f(y2)+'" class="w-ln"/>';
    const [tx, ty] = pt(i * 30 + 15, (R1 + R2) / 2);
    g += '<text x="'+f(tx)+'" y="'+f(ty)+'" class="w-sign">'+S[i].n.slice(0, 3).toUpperCase()+'</text>';
  }
  for(let d = 0; d < 360; d += 5){const [x1, y1] = pt(d, R2), [x2, y2] = pt(d, R2 + (d % 10 ? 5 : 9)); g += '<line x1="'+f(x1)+'" y1="'+f(y1)+'" x2="'+f(x2)+'" y2="'+f(y2)+'" class="w-ln w-thin"/>'}
  if(c.houses){
    const cu = c.houses.cusps;
    for(let i = 0; i < 12; i++){
      const axis = i % 3 === 0, [x1, y1] = pt(cu[i], R4), [x2, y2] = pt(cu[i], R2);
      g += '<line x1="'+f(x1)+'" y1="'+f(y1)+'" x2="'+f(x2)+'" y2="'+f(y2)+'" class="w-ln'+(axis ? ' w-axis' : '')+'"/>';
      if(axis){const [ox1, oy1] = pt(cu[i], R1), [ox2, oy2] = pt(cu[i], R1 + 12); g += '<line x1="'+f(ox1)+'" y1="'+f(oy1)+'" x2="'+f(ox2)+'" y2="'+f(oy2)+'" class="w-ln w-axis"/>'}
      const mid = cu[i] + (((cu[(i + 1) % 12] - cu[i] + 360) % 360) / 2), [hx, hy] = pt(mid, R4 + 16);
      g += '<text x="'+f(hx)+'" y="'+f(hy)+'" class="w-house">'+(i + 1)+'</text>';
    }
    for(const [lab, lon] of [["ASC", c.houses.asc], ["MC", c.houses.mc], ["DSC", c.houses.asc + 180], ["IC", c.houses.mc + 180]]){
      const [x, y] = pt(lon, R1 + 26); g += '<text x="'+f(x)+'" y="'+f(y)+'" class="w-axlab">'+lab+'</text>';
    }
  }
  /* planets: spread labels that sit close together onto inner tiers */
  const ps = c.planets.slice().sort((a, b) => a.lon - b.lon), tiers = [];
  ps.forEach(p => {
    let t = 0; while(tiers.some(q => q.t === t && Math.abs(((q.lon - p.lon + 540) % 360) - 180) < 12 + q.t * 3)) t++;
    tiers.push({lon:p.lon, t}); p.t = t;
  });
  ps.forEach(p => {
    const r = R3 - p.t * 32, [x, y] = pt(p.lon, r), [mx, my] = pt(p.lon, R2), [ix, iy] = pt(p.lon, R2 - 10);
    g += '<line x1="'+f(mx)+'" y1="'+f(my)+'" x2="'+f(ix)+'" y2="'+f(iy)+'" class="w-ln w-tick"/><circle cx="'+f(mx)+'" cy="'+f(my)+'" r="3.5" class="w-dot"/>';
    g += '<text x="'+f(x)+'" y="'+f(y - 5)+'" class="w-pl">'+ABBR[p.k]+'</text><text x="'+f(x)+'" y="'+f(y + 9)+'" class="w-deg">'+p.deg+'\u00b0</text>';
  });
  const title = "Chart wheel: "+c.planets.map(p => p.n+" in "+S[p.sign].n+(p.house ? ", house "+p.house : "")).join("; ");
  return '<figure class="wheel-chart"><svg viewBox="-40 -40 '+(W + 80)+' '+(W + 80)+'" role="img" aria-label="'+esc(title)+'">'+g+'</svg>'
    +'<figcaption>'+(c.houses ? 'Your Rising (ASC) is on the left and your Midheaven (MC) is near the top. The numbers inside are your houses.' : 'Without a birth time there are no houses, so Aries sits on the left.')+'</figcaption></figure>';
}
let lastReading = null;
/* Save the reading as a 1080x1920 Story, in the visitor's light or dark mode. No birth details on it. */
async function saveReading(btn){
  const r = lastReading; if(!r) return;
  const lab = btn.querySelector("span"), old = lab.textContent; btn.disabled = true; lab.textContent = "Preparing...";
  try{
    try{await Promise.all(['500 12px "IBM Plex Mono"', '12px "IBM Plex Sans"', '12px "Archivo Black"'].map(f => document.fonts.load(f)))}catch(e){}
    const dark = window.NDZ && window.NDZ.isDark ? window.NDZ.isDark() : false;
    const BG = dark ? "#000" : "#fff", INK = dark ? "#fff" : "#000", L = 56, RW = 6;
    const HEAD = '"Archivo Black", Impact, sans-serif', MONO = '"IBM Plex Mono", monospace', SANS = '"IBM Plex Sans", sans-serif';
    const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1920;
    const x = cv.getContext("2d");
    x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
    x.fillStyle = INK; x.fillRect(0, 0, 1080, 96);
    x.fillStyle = BG; x.textBaseline = "middle"; x.font = "500 26px "+MONO;
    const lvName = LV.find(v => v[2] === r.k)[1];
    x.textAlign = "left"; x.fillText("UNMASKED ZODIAC", L, 49); x.textAlign = "right"; x.fillText((lvName+" reading").toUpperCase(), 1080 - L, 49);
    x.fillStyle = INK; x.textAlign = "left"; x.textBaseline = "alphabetic";
    x.font = "104px "+HEAD; x.fillText("MY CHART,", L - 4, 232); x.fillText("UNMASKED.", L - 4, 336);
    const wrap = (t, y, lh, maxw, draw = true) => {const w = t.split(" "); let line = "", n = 0; for(const word of w){const tr = line ? line+" "+word : word; if(x.measureText(tr).width > maxw){if(draw) x.fillText(line, L, y + n * lh); n++; line = word} else line = tr} if(line){if(draw) x.fillText(line, L, y + n * lh); n++} return y + n * lh};
    /* a boxed row of three cells, like the spice row */
    const row = (cells, y, h) => {
      const rx = L - 2, rw = 1080 - 2 * rx, cw = (rw - RW * 4) / 3;
      x.fillStyle = INK; x.fillRect(rx, y, rw, h);
      let fs = 40; x.font = fs+"px "+HEAD;
      while(cells.some(([, v]) => x.measureText(v.toUpperCase()).width > cw - 48) && fs > 22){fs -= 2; x.font = fs+"px "+HEAD}
      cells.forEach(([k2, v], n) => {
        const cx0 = rx + RW + n * (cw + RW);
        x.fillStyle = BG; x.fillRect(cx0, y + RW, cw, h - 2 * RW);
        x.fillStyle = INK; x.textAlign = "left"; x.font = "500 22px "+MONO; x.fillText(k2.toUpperCase(), cx0 + 24, y + 50);
        x.font = fs+"px "+HEAD; x.fillText(v.toUpperCase(), cx0 + 24, y + 104);
      });
    };
    row(r.big, 386, 138);
    x.fillStyle = INK; x.font = "40px "+SANS; x.textAlign = "left";
    let y = wrap(r.open, 610, 54, 968);
    row([["Element", r.element], ["Mode", r.mode], ["Gathers in", r.focus]], y + 18, 138);
    y += 18 + 138 + 34;
    /* mind, heart, drive... as ruled rows */
    x.fillStyle = INK; x.fillRect(L, y, 968, RW); y += RW;
    for(const [k2, v] of r.rows){
      x.font = "500 24px "+MONO; x.fillText(k2.toUpperCase(), L, y + 62);
      let fs = 36; x.font = fs+"px "+HEAD; while(x.measureText(v.toUpperCase()).width > 760 && fs > 22){fs -= 2; x.font = fs+"px "+HEAD}
      x.fillText(v.toUpperCase(), L + 208, y + 64);
      y += 104; x.fillRect(L, y - 2, 968, 2);
    }
    /* closing */
    x.font = "46px "+HEAD;
    const closeLines = r.close.toUpperCase();
    let cs = 46; while(wrap(closeLines, 0, cs * 1.18, 968, false) > 1810 - (y + 70) && cs > 30){cs -= 2; x.font = cs+"px "+HEAD}
    wrap(closeLines, Math.max(y + 90, 1830 - wrap(closeLines, 0, cs * 1.18, 968, false) - 40), cs * 1.18, 968);
    x.font = "500 22px "+MONO; x.textAlign = "left"; x.fillText("UNMASKEDZODIAC.COM", L, 1872); x.textAlign = "right"; x.fillText("@UNMASKEDZODIAC", 1080 - L, 1872);
    const blob = await new Promise(res => cv.toBlob(res, "image/png"));
    const file = new File([blob], dark ? "my-chart-reading-dark.png" : "my-chart-reading.png", {type:"image/png"});
    if(matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({files:[file]})){try{await navigator.share({files:[file]})}catch(e){}}
    else{const a = document.createElement("a"), u = URL.createObjectURL(file); a.href = u; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000)}
    lab.textContent = old;
  }catch(e){lab.textContent = "Couldn't save"; setTimeout(() => lab.textContent = old, 2500)}
  btn.disabled = false;
}
/* The reading: assembled from the chart's patterns and the visitor's spice level */
const ELEM = ["fire","earth","air","water"], MODE = ["cardinal","fixed","mutable"];
const MODE_WORD = {cardinal:"starting", fixed:"steady", mutable:"adapting"};
const WEIGHT = {sun:2, moon:2, mercury:1, venus:1, mars:1, jupiter:1, saturn:1, uranus:.5, neptune:.5, pluto:.5, chiron:.5};
const noThe = t => t.replace(/^The /, "");
function titleFor(p, k){
  if(p.k === "sun") return S[p.sign][k][0];
  if(p.k === "moon") return MOON[slug(p.sign)][k][0];
  const P = PL[p.k]; if(!P) return "";
  const ins = P.inSign && P.inSign[slug(p.sign)] && P.inSign[slug(p.sign)][k];
  return (ins || P[k])[0];
}
const NUM = ["no","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"];
const listAnd = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ")+" and "+a[a.length - 1];
function readingHTML(c, k){
  if(typeof READING === "undefined") return "";
  const by = id => c.planets.find(p => p.k === id);
  /* element and mode, weighted toward the personal points; the Rising counts when known */
  const ew = [0,0,0,0], mw = [0,0,0], ec = [0,0,0,0], mc = [0,0,0];
  for(const p of c.planets){if(p.maybe) continue; const w = WEIGHT[p.k] || .5; ew[p.sign % 4] += w; mw[p.sign % 3] += w; ec[p.sign % 4]++; mc[p.sign % 3]++}
  if(c.houses){const a = NDZCALC.signOf(c.houses.asc); ew[a % 4] += 2; mw[a % 3] += 2}
  const eo = [0,1,2,3].sort((a, b) => ew[b] - ew[a]), mo = [0,1,2].sort((a, b) => mw[b] - mw[a]);
  const balanced = ew[eo[0]] - ew[eo[1]] < 1;
  const parts = [];
  /* opening: the Big Three in one breath */
  const sun = by("sun"), moon = by("moon");
  let open = "At your core you're "+titleFor(sun, k);
  if(!moon.maybe) open += (c.houses ? ", underneath lives " : " and underneath lives ")+titleFor(moon, k);
  if(c.houses){const r = NDZCALC.signOf(c.houses.asc); open += ", and people meet "+RISING[slug(r)][k][0]}
  parts.push(open+".");
  /* shape */
  const E = ELEM[eo[0]], M = MODE[mo[0]];
  let shape = balanced ? READING.element.balanced[k] : "Your chart runs on "+E+": "+NUM[ec[eo[0]]]+" placement"+(ec[eo[0]] === 1 ? "" : "s")+" in "+E+" signs. "+READING.element[E][k];
  const mn = mc[mo[0]], mt = READING.mode[M][k];
  shape += " "+(mn === 1 ? "One placement" : NUM[mn].charAt(0).toUpperCase()+NUM[mn].slice(1)+" placements")+" in "+MODE_WORD[M]+" signs mean"+(mn === 1 ? "s" : "")+" "+mt;
  parts.push(shape);
  /* where energy gathers */
  let gather = "";
  if(c.houses){
    const cnt = {}; c.planets.forEach(p => {if(p.house) (cnt[p.house] = cnt[p.house] || []).push(p)});
    const top = Object.keys(cnt).sort((a, b) => cnt[b].length - cnt[a].length)[0];
    if(top && cnt[top].length >= 3){
      const H = HO[top];
      gather = "Your energy gathers in the "+ORD(+top)+" house: "+listAnd(cnt[top].map(p => p.n))+" all live in "+H[k][0]+". "+H.about.replace(/^The \d+\w+ house is /, "That's ").replace(/\.$/, ".")+" "+READING.gather[k];
    }
  }
  if(!gather){
    const cnt = {}; c.planets.forEach(p => {if(!p.maybe && !["uranus","neptune","pluto","chiron"].includes(p.k)) (cnt[p.sign] = cnt[p.sign] || []).push(p)});
    const top = Object.keys(cnt).sort((a, b) => cnt[b].length - cnt[a].length)[0];
    gather = top != null && cnt[top].length >= 3 ? "Your energy gathers in "+S[top].n+": "+listAnd(cnt[top].map(p => p.n))+" all share its style. "+READING.gather[k] : READING.spread[k];
  }
  parts.push(gather);
  /* mind, heart, drive; growth edge */
  const mer = by("mercury"), ven = by("venus"), mar = by("mars"), sat = by("saturn"), chi = by("chiron");
  parts.push("Your mind is "+titleFor(mer, k)+", your heart is "+titleFor(ven, k)+", and your drive is "+titleFor(mar, k)+"."
    +" Your growth edge is Saturn's "+noThe(titleFor(sat, k))+(chi ? ", and Chiron makes you "+titleFor(chi, k)+"." : "."));
  parts.push(READING.close[k]);
  const hc = {}; if(c.houses) c.planets.forEach(p => {if(p.house) (hc[p.house] = hc[p.house] || 0, hc[p.house]++)});
  const topH = Object.keys(hc).sort((a, b) => hc[b] - hc[a])[0];
  lastReading = {k, open:parts[0], close:READING.close[k],
    element:balanced ? "Balanced" : E.charAt(0).toUpperCase()+E.slice(1), mode:MODE_WORD[M].charAt(0).toUpperCase()+MODE_WORD[M].slice(1),
    focus:topH && hc[topH] >= 3 ? ORD(+topH)+" house" : "Spread out",
    rows:[["Mind", titleFor(mer, k)], ["Heart", titleFor(ven, k)], ["Drive", titleFor(mar, k)], ["Growth", "Saturn's "+noThe(titleFor(sat, k))]].concat(chi ? [["Healing", titleFor(chi, k)]] : []),
    big:[["Sun", S[sun.sign].n], ["Moon", moon.maybe ? "Unknown" : S[moon.sign].n], ["Rising", c.houses ? S[NDZCALC.signOf(c.houses.asc)].n : "Unknown"]]};
  return '<section class="reading" aria-labelledby="rd-h"><p class="mono">'+esc(LV.find(x => x[2] === k)[1])+' reading</p><h2 id="rd-h">Your reading</h2>'
    + parts.map((t, i) => '<p'+(i === parts.length - 1 ? ' class="rd-close"' : '')+'>'+esc(t)+'</p>').join("")
    + '<div class="pnav" style="justify-content:flex-start"><button class="btn" id="rd-save"><span>Save my reading</span></button></div>'
    + '<p class="fc-note">Assembled from your chart and your spice level, right here on your device. For fun, not diagnosis.</p></section>';
}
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
    +wheelSVG(c)+'<ul class="fc-list"><li class="fc-head" aria-hidden="true"><div>Planet</div><div>Sign</div><div>House</div></li>'+rows+'</ul>'
    +(c.houses && c.houses.system !== "Placidus" ? '<p class="fc-note">Placidus houses can\'t be drawn this far north or south, so these are Porphyry houses.</p>' : '')
    +'<div class="pnav" style="justify-content:flex-start"><button class="btn" id="fc-save">'+(saved ? "Update my placements on the Planets and Houses pages" : "Show my placements on the Planets and Houses pages")+'</button>'+(saved ? '<button class="btn" id="fc-forget">Forget my chart</button>' : '')+'</div>'
    +'<p class="fc-note">That button keeps only which sign and house each planet is in, on this device, never your birth details. Your birth details stay in this tab for this visit only. <button type="button" class="linkbtn" data-forget>Forget them now</button></p></section>';
}
out.addEventListener("click", e => {
  const rs = e.target.closest("#rd-save"); if(rs) saveReading(rs);
  if(e.target.id === "fc-save" && calc && calc.chart){
    try{store.set("ndz-chart", JSON.stringify({v:1, known:calc.chart.known, r:calc.rising === "" ? null : calc.rising, p:calc.chart.planets.map(p => ({k:p.k, s:p.maybe ? null : p.sign, h:p.house || null}))})); e.target.textContent = "Saved. Your placements now show on the Planets and Houses pages."}catch(err){}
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

/* Birth details live in this tab's session memory only: they survive moving around the
   site and are gone when the tab closes. Nothing is sent anywhere. */
const SESS = "ndz-birth";
const sess = {get(){try{return JSON.parse(sessionStorage.getItem(SESS) || "null")}catch(e){return null}}, set(v){try{sessionStorage.setItem(SESS, JSON.stringify(v))}catch(e){}}, clear(){try{sessionStorage.removeItem(SESS)}catch(e){}}};
const say = (t, extra) => {msg.textContent = t; msg.classList.add("on"); if(extra) msg.insertAdjacentHTML("beforeend", extra)};
const FORGET = ' <button type="button" class="linkbtn" data-forget>Forget my birth details now</button>';

function compute(d, tval, pl){
  const [y, mo, da] = d.split("-").map(Number);
  let hh = null, mm = null; if(tval) [hh, mm] = tval.split(":").map(Number);
  const r = NDZCALC.bigThree(y, mo, da, hh, mm, pl);
  calc = {known:r.known, sun:r.sun, rising:r.rising == null ? "" : r.rising, moon:r.moon == null ? "" : r.moon, date:r.date, place:pl, y, mo, da, hh, mm, chart:NDZCALC.fullChart(y, mo, da, hh, mm, pl)};
  const N = i => S[i].n;
  let t;
  if(r.known) t = "Your Big Three: "+N(r.sun)+" Sun, "+N(r.moon)+" Moon, "+(r.rising == null ? "and no Rising (that far north or south, the zodiac can skip the horizon)." : N(r.rising)+" Rising.");
  else{
    t = "Your Big Three so far: "+N(r.sun)+" Sun"+(r.sunAlt.length > 1 ? " (the Sun changed signs that day, so it could be "+N(r.sunAlt[1])+")" : "");
    t += r.moon != null ? ", "+N(r.moon)+" Moon." : ". Your Moon changed signs that day: it was in "+N(r.moonAlt[0])+" or "+N(r.moonAlt[1])+". A birth time would settle it.";
    t += " Your Rising needs a birth time.";
  }
  return t;
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  const d = $("b-date").value;
  if(!d){say("Add your birth date first."); $("b-date").focus(); return}
  if(!notime.checked && !tIn.value){say("Add your birth time, or tick \"I don't know my birth time\"."); tIn.focus(); return}
  if(!place){say("Pick your birthplace from the list."); city.focus(); return}
  try{await needCalc()}catch(err){say("The calculator didn't load. Check your connection and try again."); return}
  const tval = notime.checked ? null : tIn.value;
  let t = compute(d, tval, place);
  sess.set({d, t:tval, place});
  els.s.value = calc.sun; els.r.value = calc.rising; els.m.value = calc.moon;
  if(els.l.value === "") t += " Now pick your spice level.";
  say(t+" Your birth details stay in this tab for this visit only.", FORGET);
  render(true);
  if(els.l.value === "") els.l.focus(); else out.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block:"start"});
});
document.addEventListener("click", e => {
  if(e.target.closest("[data-forget]")){
    sess.clear(); calc = null; form.reset(); tIn.disabled = false; place = null;
    say("Done. Your birth details are gone from this tab."); render();
  }
});
/* Coming back during the same visit: rebuild the calculation quietly */
(async () => {
  const b = sess.get();
  if(!b || !b.d || !b.place || location.hash) return;
  try{await needCalc()}catch(err){return}
  $("b-date").value = b.d;
  if(b.t) tIn.value = b.t; else {notime.checked = true; tIn.disabled = true}
  place = b.place; city.value = label(b.place);
  const t = compute(b.d, b.t, b.place);
  for(const [k, v] of [["s", calc.sun], ["r", calc.rising], ["m", calc.moon]]) if(els[k].value === "") els[k].value = v;
  say(t+" Restored from earlier in this visit.", FORGET);
  render();
})();

async function openSky(){
  const btn = $("b-sky"); if(btn){btn.disabled = true; btn.textContent = "Loading the sky..."}
  try{await needSky(); window.NDZSKY.open(calc)}
  catch(err){if(btn) btn.textContent = "Couldn't load the sky. Try again."}
  if(btn){btn.disabled = false; setTimeout(() => {if(btn.textContent.startsWith("Loading")) btn.textContent = "See your birth sky"}, 50)}
}

window.addEventListener("hashchange", () => {fromHash(); for(const k in els) els[k].value = st[k]; render()});
render();
}
