/* Wheel, spice level, profiles, weekly forecast and "your sign today".
   Needs assets/signs.js (S) and assets/site.js (NDZ) loaded first.
   Each page opts in through <body data-page="home|signs|week"> and the
   elements it contains; anything missing is skipped. */
{
const {store, saveImg} = window.NDZ;
const page = document.body.dataset.page;
const $ = id => document.getElementById(id);
const LV = [{k:"adhd",n:"ADHD",f:1},{k:"aut",n:"Autism",f:2},{k:"aud",n:"AuDHD",f:3}];
const KEYS = ["adhd","autism","audhd"], LVF = ["2-adhd","3-autism","4-audhd"], LVN = ["adhd","autism","audhd"];
const slug = i => S[i].n.toLowerCase();
const ABR=["Ari","Tau","Gem","Can","Leo","Vir","Lib","Sco","Sag","Cap","Aqu","Pis"];

const esc = t => String(t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const pd = t => {const [y,m,d] = String(t).split("-").map(Number); return new Date(y, m-1, d)};
const DL = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1v9M4 6l4 4 4-4M2 14h12" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
const flame = n => {let o = '<svg viewBox="0 0 '+(n*16)+' 22" width="'+(n*16)+'" aria-hidden="true">'; for(let i=0;i<n;i++) o += '<path transform="translate('+(i*16)+',0)" fill="currentColor" d="M8 1c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 1 1 2 2 2 4 1-3 2-5 2-9z"/>'; return o + '</svg>'};
const bat = n => '<span class="bat" aria-label="Social battery '+n+' of 5">'+[1,2,3,4,5].map(i => '<i'+(i<=n?' class="f"':'')+'></i>').join("")+'</span>';

/* Remembered choice: sign, spice level, and whether the visitor picked it */
let si = 8, li = 2, chosen = false;
try{const v = JSON.parse(store.get("ndz") || "null"); if(v){si = (v.s|0) % 12; li = Math.min(2, v.l|0); chosen = !!v.c}}catch(e){}
if(document.body.dataset.sign) si = +document.body.dataset.sign;
const save = () => store.set("ndz", JSON.stringify({s:si, l:li, c:chosen?1:0}));

let WEEK = null, WERR = false;
const wd = (i,o) => {const b = pd(WEEK.start); return new Date(b.getFullYear(), b.getMonth(), b.getDate()+i).toLocaleDateString("en-US", o)};

/* Spice selector */
const sp = $("spice");
if(sp){
  sp.insertAdjacentHTML("beforeend", LV.map((l,i) => '<button data-l="'+i+'"><span>'+l.n+'</span>'+flame(l.f)+'</button>').join(""));
  sp.addEventListener("click", e => {const b = e.target.closest("button[data-l]"); if(!b) return; li = +b.dataset.l; if(!sp.closest("#picker")) chosen = true; render()});
}

/* Wheel */
const W = $("wheel");
if(W){
  const C=200, R1=200, R2=118, rad = a => (a-90)*Math.PI/180, pt = (r,a) => [C+r*Math.cos(rad(a)), C+r*Math.sin(rad(a))];
  W.innerHTML = '<circle cx="200" cy="200" r="200" vector-effect="non-scaling-stroke" style="fill:var(--bg);stroke:var(--ink);stroke-width:3px"/>'+S.map((s,i) => {
    const a0=i*30-15, a1=a0+30, [x1,y1]=pt(R1,a0), [x2,y2]=pt(R1,a1), [x3,y3]=pt(R2,a1), [x4,y4]=pt(R2,a0), [tx,ty]=pt((R1+R2)/2,i*30);
    return '<g class="seg" data-i="'+i+'" tabindex="0" role="button" aria-label="'+s.n+'"><path d="M'+x1+' '+y1+'A'+R1+' '+R1+' 0 0 1 '+x2+' '+y2+'L'+x3+' '+y3+'A'+R2+' '+R2+' 0 0 0 '+x4+' '+y4+'Z"/><text x="'+tx+'" y="'+ty+'">'+s.g+'\uFE0E</text></g>'}).join("")
    +'<circle cx="200" cy="200" r="'+(R2-10)+'" style="fill:var(--ink)"/><text class="hub-name" id="hn" x="200" y="196"></text><text class="hub-date" id="hd" x="200" y="222"></text><text class="hub-el" id="he" x="200" y="244"></text>';
  W.addEventListener("click", e => {const g = e.target.closest(".seg"); if(g) pick(+g.dataset.i)});
  W.addEventListener("keydown", e => {const g = e.target.closest(".seg"); if(g && (e.key === "Enter" || e.key === " ")){e.preventDefault(); pick(+g.dataset.i)}});
  document.addEventListener("keydown", e => {if(e.target.closest("input,textarea,summary")) return; if(e.key === "ArrowRight") pick(si+1); if(e.key === "ArrowLeft") pick(si-1)});
}
function pick(i){si = (i+12) % 12; chosen = true; render()}
if($("prev")) $("prev").onclick = () => pick(si-1);
if($("next")) $("next").onclick = () => pick(si+1);

/* Sign grid: links that switch in place where the page has a wheel */
const grid = $("grid");
if(grid){
  grid.addEventListener("click", e => {
    const a = e.target.closest("[data-i]"); if(!a || !W) return;
    e.preventDefault(); pick(+a.dataset.i);
    const tgt = $("card") || $("wv"); if(tgt) tgt.scrollIntoView({behavior:"smooth", block:"start"});
  });
}

/* Save buttons */
if($("savecard")) $("savecard").addEventListener("click", e => {const k = slug(si); saveImg(e.currentTarget, "/graphics/profiles/"+k+"-"+LVF[li]+".png", "unmasked-zodiac-"+k+"-"+LVN[li]+".png")});
document.addEventListener("click", e => {
  const b = e.target.closest("[data-save]"); if(!b || !WEEK) return;
  const k = slug(si), base = "/graphics/weeks/"+encodeURIComponent(WEEK.start)+"/"+k;
  if(b.dataset.save === "week") saveImg(b, base+"-week.png", "unmasked-zodiac-"+k+"-week-"+WEEK.start+".png");
  else {const i = (+b.dataset.i)+1; saveImg(b, base+"-story-"+i+".png", "unmasked-zodiac-"+k+"-"+WEEK.start+"-day-"+i+"-"+LVN[li]+".png", li)}
});
document.addEventListener("click", e => {const g = e.target.closest("[data-go]"); if(g){e.preventDefault(); pick(+g.dataset.go)}});
document.addEventListener("click", e => {const c = e.target.closest("[data-change]"); if(c){e.preventDefault(); chosen = false; render()}
  const t = e.target.closest("[data-tl]"); if(t){li = +t.dataset.tl; render()}});

function dayHTML(d, i){
  const n = Math.max(0, Math.min(5, Number(d.battery) || 0));
  return '<div class="day"><div class="dn"><span class="mono">'+wd(i,{weekday:"short"})+'</span><b>'+wd(i,{day:"numeric"})+'</b><span class="mono">'+wd(i,{month:"short"})+'</span>'+bat(n)+'<span class="mono">Battery '+n+'/5</span></div><div class="db"><h3>'+esc(d.title)+'</h3><p>'+esc(d[KEYS[li]])+'</p><p class="win"><b>Tiny win:</b> '+esc(d.win)+'</p><button class="dl sm" data-save="story" data-i="'+i+'">'+DL+'<span>Save story</span></button></div></div>';
}
function weekDays(){return WEEK && WEEK.signs && WEEK.signs[slug(si)]}
function comingSoon(){
  const have = S.findIndex((x,i) => WEEK.signs && WEEK.signs[slug(i)]);
  return '<div class="note"><h2>'+S[si].n+' week coming soon</h2><p>This week\'s forecast hasn\'t been written for '+S[si].n+' yet.</p>'+(have >= 0 ? '<button data-go="'+have+'">Open the '+S[have].n+' week</button>' : '')+'</div>';
}

function render(){
  const s = S[si], l = LV[li], v = s[l.k];
  document.querySelectorAll(".seg").forEach(g => g.classList.toggle("on", +g.dataset.i === si));
  if(sp) sp.querySelectorAll("button[data-l]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.l === li));
  if($("hn")){$("hn").textContent = s.n; $("hd").textContent = s.d; $("he").textContent = s.e.split(",")[0]}

  const card = $("card");
  if(card) card.innerHTML = '<div class="mono">'+l.n+' '+s.n+' \u00b7 '+s.e+'</div><h2>'+v[0]+'</h2><p>'+v[1]+'</p><ul>'+v[2].map(t => '<li>'+t+'</li>').join("")+'</ul>';
  if(page === "signs"){
    const url = "/signs/"+slug(si)+"/";
    if(location.pathname !== url) try{history.replaceState(null, "", url)}catch(e){}
    document.title = l.n+" "+s.n+": "+v[0]+" \u00b7 The Unmasked Zodiac";
  }

  const wv = $("wv");
  if(wv){
    const days = weekDays();
    if(!WEEK) wv.innerHTML = '<div class="note"><h2>'+(WERR ? 'Forecast unavailable' : 'Loading the week')+'</h2><p>'+(WERR ? 'This week\'s forecast could not be loaded. Try again in a moment.' : 'One moment.')+'</p></div>';
    else if(Array.isArray(days) && days.length){
      const end = wd(days.length-1, {month:"short", day:"numeric", year:"numeric"});
      wv.innerHTML = '<div class="wh"><p class="mono" style="margin:0">'+l.n+' '+s.n+' \u00b7 week of '+esc(wd(0,{month:"short",day:"numeric"}))+' to '+esc(end)+'</p><button class="dl" data-save="week">'+DL+'<span>Save week graphic</span></button></div>'+days.map(dayHTML).join("");
    } else wv.innerHTML = comingSoon();
  }

  const today = $("today");
  if(today){
    const pickBox = $("picker"), sub = $("todaySub");
    if(sub) sub.textContent = chosen ? "Your "+l.n+" "+s.n+" forecast for today. Switch your spice level or sign any time." : "Pick your spice level, then your sign. The site remembers both on this device.";
    if(!chosen){
      today.hidden = true; if(pickBox) pickBox.hidden = false;
    } else {
      today.hidden = false; if(pickBox) pickBox.hidden = true;
      const days = weekDays();
      let body;
      if(!WEEK) body = '<p>'+(WERR ? 'Today\'s forecast could not be loaded.' : 'Loading today\'s forecast.')+'</p>';
      else if(Array.isArray(days) && days.length){
        const now = new Date(); now.setHours(0,0,0,0);
        let i = Math.round((now - pd(WEEK.start)) / 864e5); i = Math.max(0, Math.min(days.length-1, i));
        const d = days[i];
        body = '<div class="mono">'+l.n+' '+s.n+' \u00b7 '+esc(wd(i,{weekday:"long", month:"long", day:"numeric"}))+'</div>'+dayHTML(d, i);
      } else body = comingSoon();
      today.innerHTML = '<div class="today-head"><span class="g">'+s.g+'\uFE0E</span><h2>Your '+s.n+' today</h2><div class="today-lv" role="group" aria-label="Spice level">'+LV.map((x, i) => '<button type="button" data-tl="'+i+'" aria-pressed="'+(i === li)+'">'+x.n+'</button>').join("")+'</div></div>'+body+'<div class="pnav"><a class="btn" href="/week/">See the whole week</a><button class="btn" data-change>Change sign</button></div>';
    }
  }

  if(grid){
    const t = $("allTitle"); if(t) t.textContent = "All twelve signs at "+l.n+" level";
    grid.innerHTML = S.map((x,i) => '<a class="mini'+(i===si && W ? ' on' : '')+'" href="/signs/'+slug(i)+'/" data-i="'+i+'" aria-label="'+x.n+': '+x[l.k][0]+'"><b><span class="g">'+x.g+'\uFE0E</span><span class="nm">'+x.n+'</span><span class="ab">'+ABR[i]+'</span></b><span class="ar">'+x[l.k][0]+'</span></a>').join("");
  }
  const pg = $("pickgrid");
  if(pg) pg.innerHTML = S.map((x,i) => '<button class="mini" data-pick="'+i+'" aria-label="'+x.n+', '+x.d+'"><b><span class="g">'+x.g+'\uFE0E</span><span class="nm">'+x.n+'</span><span class="ab">'+ABR[i]+'</span></b><span class="ar">'+x.d+'</span></button>').join("");
  save();
}
const pgEl = $("pickgrid");
if(pgEl) pgEl.addEventListener("click", e => {const b = e.target.closest("[data-pick]"); if(b){si = +b.dataset.pick; chosen = true; render(); const t = $("today"); if(t) t.scrollIntoView({behavior:"smooth", block:"start"})}});

render();
if($("wv") || $("today")){
  (async () => {
    try{
      const list = await (await fetch("/weeks/index.json", {cache:"no-store"})).json();
      const now = new Date(); now.setHours(0,0,0,0);
      const ok = list.filter(d => pd(d) <= now).sort(); const pickd = ok.length ? ok[ok.length-1] : list.slice().sort()[0];
      WEEK = await (await fetch("/weeks/"+encodeURIComponent(pickd)+".json", {cache:"no-store"})).json();
    }catch(e){WERR = true}
    render();
  })();
}
}

// Home sky band: the page is built with the season of its build day; switch if the season has changed since.
(function(){
  const band = document.querySelector('.skyband[data-sky="season"]');
  if(!band || typeof S === "undefined") return;
  const M = {Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12}, t = new Date(), md = (t.getMonth()+1)*100 + t.getDate();
  const i = S.findIndex(x => {const [a, b] = x.d.split(" to ").map(p => M[p.split(" ")[0]]*100 + +p.split(" ")[1]); return a <= b ? md >= a && md <= b : md >= a || md <= b});
  if(i < 0) return;
  const slug = S[i].n.toLowerCase();
  if(band.dataset.sign === slug) return;
  fetch("/assets/constellations/" + slug + ".svg").then(r => r.ok ? r.text() : null).then(svg => {
    if(!svg) return;
    band.querySelector("svg").outerHTML = svg; band.dataset.sign = slug;
    return fetch("/assets/constellations/names.json").then(r => r.json()).then(n => {
      band.querySelector(".sb-k").textContent = S[i].n + " season";
      band.querySelector(".sb-n").textContent = n[slug].la + ", " + n[slug].en;
    });
  }).catch(() => {});
})();
