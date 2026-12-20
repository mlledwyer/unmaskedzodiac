/* Birth sky: a full-screen chart of the sky at the moment and place someone was born.
   Needs NDZCALC (assets/big3-calc.js), SKY (assets/sky-data.js) and S (assets/signs.js).
   The chart is the whole sky seen lying on your back: the edge is the horizon, the center is
   straight overhead, north is at the top and east is on the left. */
(function(){
const C = window.NDZCALC, D = typeof SKY !== "undefined" ? SKY : window.SKY;
const CON = {Scorpio:"Scorpius", Capricorn:"Capricornus"};
const conOf = sign => CON[sign] || sign;
const rad = d => d * Math.PI / 180;
const esc = t => String(t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const F = {sans:'"IBM Plex Sans", sans-serif', mono:'"IBM Plex Mono", monospace', head:'"Archivo Black", Impact, sans-serif'};
let dlg, cv, side, model, lastFocus;

/* ---------- Model: everything placed in the local sky once per opening ---------- */
function makeModel(calc){
  const sky = C.skyAt(calc.date, calc.place);
  const stars = [];
  for(let i = 0; i < D.stars.length; i += 3){const h = sky.star(D.stars[i], D.stars[i+1]); if(h.alt > -1) stars.push([h.alt, h.az, D.stars[i+2]])}
  const lines = D.lines.map(l => {const p = []; for(let i = 0; i < l.length; i += 2){const h = sky.star(l[i], l[i+1]); p.push([h.alt, h.az])} return p});
  const cons = D.cons.map(c => {const h = sky.star(c[0], c[1]); return {alt:h.alt, az:h.az, name:c[2], rank:c[3]}});
  const named = D.named.map(n => {const h = sky.star(n[0], n[1]); return {alt:h.alt, az:h.az, name:n[2]}});
  const ecl = []; for(let l = 0; l <= 360; l += 1) ecl.push(sky.ecl(l));
  const signs = []; for(let k = 0; k < 12; k++) signs.push({mid:sky.ecl(k * 30 + 15), edge:sky.ecl(k * 30), name:C.SIGNS[k]});
  return {calc, sky, stars, lines, cons, named, ecl, signs};
}

/* ---------- Words ---------- */
function facts(m){
  const {sun, moon, planets} = m.sky, up = b => b.alt > 0;
  const sep = Math.abs(((m.sky.sunLon - m.sky.moonLon + 540) % 360) - 180);
  let lead;
  if(!up(sun) && !up(moon)) lead = sep < 25 ? "Your Sun and Moon were together, beneath your feet." : "You were born at night, with the Sun and the Moon both below the horizon.";
  else if(!up(sun) && up(moon)) lead = "The Sun had set, and the Moon was up to keep you company.";
  else if(up(sun) && up(moon)) lead = sep < 25 ? "Your Sun and Moon were together, up in the daytime sky." : "You were born in daylight, with the Moon up there too.";
  else lead = "You were born in daylight, while the Moon was below the horizon.";
  const high = planets.filter(p => p.alt > 55).sort((a, b) => b.alt - a.alt)[0];
  const extra = high ? high.name+" was "+(high.alt > 75 ? "almost straight overhead" : "high overhead")+", in front of "+high.con+"." : "";
  return {lead, extra};
}
function where(b){
  return (b.alt > 0 ? "up in the sky" : "beneath the horizon")+", in front of the constellation "+b.con;
}

/* ---------- Drawing ---------- */
function proj(alt, az, cx, cy, R){
  const r = R * (90 - alt) / 90;
  return [cx - r * Math.sin(rad(az)), cy - r * Math.cos(rad(az))];
}
function draw(x, m, cx, cy, R){
  const k = R / 420, W = "#fff";
  x.save();
  x.fillStyle = "#000"; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
  x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip();
  /* altitude rings */
  x.strokeStyle = "rgba(255,255,255,.14)"; x.lineWidth = 1 * k; x.setLineDash([3 * k, 6 * k]);
  for(const a of [30, 60]){x.beginPath(); x.arc(cx, cy, R * (90 - a) / 90, 0, 7); x.stroke()}
  x.setLineDash([]);
  /* constellation lines */
  x.strokeStyle = "rgba(255,255,255,.42)"; x.lineWidth = 1.1 * k;
  for(const l of m.lines){
    x.beginPath(); let pen = false;
    for(const [alt, az] of l){
      if(alt < -20){pen = false; continue}
      const [px, py] = proj(alt, az, cx, cy, R);
      if(pen) x.lineTo(px, py); else x.moveTo(px, py); pen = true;
    }
    x.stroke();
  }
  /* ecliptic: the Sun's path, where the zodiac signs sit */
  x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 1.4 * k; x.setLineDash([7 * k, 6 * k]);
  x.beginPath(); let pen = false;
  for(const p of m.ecl){if(p.alt < -20){pen = false; continue} const [px, py] = proj(p.alt, p.az, cx, cy, R); if(pen) x.lineTo(px, py); else x.moveTo(px, py); pen = true}
  x.stroke(); x.setLineDash([]);
  for(const s of m.signs){if(s.edge.alt > 0){const [px, py] = proj(s.edge.alt, s.edge.az, cx, cy, R); x.fillStyle = W; x.fillRect(px - 2.5 * k, py - 2.5 * k, 5 * k, 5 * k)}}
  /* stars */
  x.fillStyle = W;
  for(const [alt, az, mag] of m.stars){
    if(alt < 0) continue;
    const [px, py] = proj(alt, az, cx, cy, R), r = Math.max(.45, 2.9 - .43 * mag) * k;
    x.globalAlpha = mag > 5 ? .6 : 1; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
  }
  x.globalAlpha = 1;
  /* labels, placed so they don't overlap: zodiac signs first, then Sun, Moon, planets, constellations, bright stars */
  const tk = Math.min(1.25, Math.max(.9, k)), rects = [];
  const free = r => !rects.some(o => r[0] < o[0] + o[2] && o[0] < r[0] + r[2] && r[1] < o[1] + o[3] && o[1] < r[1] + r[3]);
  const take = r => {rects.push(r); return r};
  const dz = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  const marks = [];
  if(m.sky.asc) marks.push({az:m.sky.asc.az, t:C.SIGNS[C.signOf(m.sky.asc.lon)].toUpperCase()+" RISING", solid:true});
  const sb = m.sky.sun.alt <= 0, mb = m.sky.moon.alt <= 0;
  if(sb && mb && dz(m.sky.sun.az, m.sky.moon.az) < 14) marks.push({az:(m.sky.sun.az + m.sky.moon.az) / 2, t:"SUN + MOON BELOW"});
  else{if(sb) marks.push({az:m.sky.sun.az, t:"SUN BELOW"}); if(mb) marks.push({az:m.sky.moon.az, t:"MOON BELOW"})}
  const placedM = [];
  for(const mk of marks){
    let lvl = 0; while(placedM.some(p => dz(p.az, mk.az) < 22 && p.lvl === lvl)) lvl++;
    placedM.push({az:mk.az, lvl});
    const a = rad(mk.az), ox = -Math.sin(a), oy = -Math.cos(a);
    x.font = (mk.solid ? 13 : 11.5) * tk+"px "+(mk.solid ? F.head : F.mono);
    const w = x.measureText(mk.t).width + 12 * tk, hh = 22 * tk;
    /* anchor just inside the rim, then slide the box inward so it stays inside the circle */
    let r0 = R - (16 + lvl * 28) * k, bx, by;
    for(let tries = 0; tries < 30; tries++){
      const px = cx + ox * r0, py = cy + oy * r0;
      bx = ox < -.35 ? px : ox > .35 ? px - w : px - w / 2;
      by = oy < -.35 ? py : oy > .35 ? py - hh : py - hh / 2;
      const corners = [[bx, by], [bx + w, by], [bx, by + hh], [bx + w, by + hh]];
      if(corners.every(([qx, qy]) => Math.hypot(qx - cx, qy - cy) < R - 3 * k)) break;
      r0 -= 6 * k;
    }
    take([bx, by, w, hh]);
    x.fillStyle = mk.solid ? W : "#000"; x.fillRect(bx, by, w, hh);
    if(!mk.solid){x.strokeStyle = W; x.lineWidth = 1.5 * k; x.strokeRect(bx, by, w, hh)}
    x.fillStyle = mk.solid ? "#000" : W; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(mk.t, bx + w / 2, by + hh / 2 + .5 * tk);
  }
  x.textBaseline = "middle";
  x.textAlign = "center"; x.font = "500 "+(11 * tk)+"px "+F.mono;
  for(const s of m.signs){
    if(s.mid.alt < 5) continue;
    const [px, py] = proj(s.mid.alt, s.mid.az, cx, cy, R), t = s.name.toUpperCase(), w = x.measureText(t).width + 10 * tk, hh = 18 * tk;
    const sr = [px - w / 2, py - hh / 2, w, hh]; if(!free(sr)) continue; take(sr);
    x.fillStyle = "#000"; x.fillRect(px - w / 2, py - hh / 2, w, hh);
    x.strokeStyle = W; x.lineWidth = 1 * k; x.strokeRect(px - w / 2, py - hh / 2, w, hh);
    x.fillStyle = W; x.fillText(t, px, py + .5 * tk);
  }
  /* a labelled point: tries right, left, below and above */
  const point = (px, py, t, font, gap) => {
    x.font = font; const w = x.measureText(t).width, hh = 14 * tk;
    for(const [ox, oy, al] of [[gap, 0, "left"], [-gap, 0, "right"], [0, gap + hh / 2, "center"], [0, -gap - hh / 2, "center"]]){
      const lx = al === "left" ? px + ox : al === "right" ? px + ox - w : px - w / 2, r = [lx - 2, py + oy - hh / 2, w + 4, hh];
      if(free(r)){take(r); x.textAlign = al; x.fillText(t, px + ox, py + oy); return true}
    }
    return false;
  };
  const big = (b, name) => {
    if(b.alt <= 0) return;
    const [px, py] = proj(b.alt, b.az, cx, cy, R);
    x.fillStyle = W; x.strokeStyle = W; x.lineWidth = 2 * k;
    if(name === "SUN"){x.fillStyle = "#000"; x.beginPath(); x.arc(px, py, 9 * k, 0, 7); x.fill(); x.stroke(); x.fillStyle = W; x.beginPath(); x.arc(px, py, 2.6 * k, 0, 7); x.fill()}
    else{x.beginPath(); x.arc(px, py, 8 * k, 0, 7); x.fill()}
    take([px - 10 * k, py - 10 * k, 20 * k, 20 * k]);
    x.fillStyle = W; point(px, py, name, (13 * tk)+"px "+F.head, 13 * tk);
  };
  big(m.sky.sun, "SUN"); big(m.sky.moon, "MOON");
  for(const p of m.sky.planets){
    if(p.alt <= 0) continue;
    const [px, py] = proj(p.alt, p.az, cx, cy, R);
    x.fillStyle = W; x.beginPath(); x.arc(px, py, 3.4 * k, 0, 7); x.fill();
    point(px, py, p.name.toUpperCase(), "500 "+(11 * tk)+"px "+F.mono, 7 * tk);
  }
  x.fillStyle = "rgba(255,255,255,.62)";
  for(const c of m.cons){
    if(!(c.alt > 6 && (c.rank === 1 || R > 330))) continue;
    const [px, py] = proj(c.alt, c.az, cx, cy, R);
    x.font = (12.5 * tk)+"px "+F.sans; const w = x.measureText(c.name).width, r = [px - w / 2, py - 8 * tk, w, 16 * tk];
    if(free(r)){take(r); x.textAlign = "center"; x.fillText(c.name, px, py)}
  }
  x.fillStyle = "rgba(255,255,255,.5)";
  for(const n of m.named){if(n.alt > 4){const [px, py] = proj(n.alt, n.az, cx, cy, R); point(px, py, n.name, (10.5 * tk)+"px "+F.sans, 5 * tk)}}
  x.restore();
  /* horizon ring and directions */
  x.strokeStyle = W; x.lineWidth = 3 * k; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke();
  x.fillStyle = "rgba(255,255,255,.8)"; x.font = "500 "+(12 * Math.min(1.25, Math.max(.9, k)))+"px "+F.mono; x.textAlign = "center"; x.textBaseline = "middle";
  for(const [t, az] of [["N", 0], ["E", 90], ["S", 180], ["W", 270]]){const r = R - 16 * k; x.fillText(t, cx - r * Math.sin(rad(az)), cy - r * Math.cos(rad(az)))}
  /* edge arrows for Rising and anything below the horizon (labels were placed inside) */
  for(const mk of marks){
    const a = rad(mk.az), ox = -Math.sin(a), oy = -Math.cos(a), tip = [cx + ox * (R - 1 * k), cy + oy * (R - 1 * k)], base = R + 15 * k;
    x.beginPath(); x.moveTo(tip[0], tip[1]);
    x.lineTo(cx + ox * base - oy * 8 * k, cy + oy * base + ox * 8 * k); x.lineTo(cx + ox * base + oy * 8 * k, cy + oy * base - ox * 8 * k); x.closePath();
    if(mk.solid){x.fillStyle = W; x.fill()} else {x.fillStyle = "#000"; x.fill(); x.strokeStyle = W; x.lineWidth = 2 * k; x.stroke()}
  }
  x.restore();
}

/* ---------- Dialog ---------- */
function build(){
  dlg = document.createElement("dialog"); dlg.className = "sky"; dlg.setAttribute("aria-labelledby", "sky-h");
  dlg.innerHTML = '<div class="sky-top"><h2 id="sky-h" tabindex="-1">Your birth sky</h2><div class="sky-acts"><button class="btn" id="sky-save"><span>Save<i> as Story</i></span></button><button class="btn" id="sky-close"><span>Close</span></button></div></div><div class="sky-body"><div class="sky-chart" id="sky-wrap"><canvas id="sky-cv" role="img"></canvas></div><aside class="sky-side" id="sky-side"></aside></div>';
  document.body.appendChild(dlg);
  cv = dlg.querySelector("#sky-cv"); side = dlg.querySelector("#sky-side");
  dlg.querySelector("#sky-close").addEventListener("click", () => dlg.close());
  dlg.querySelector("#sky-save").addEventListener("click", save);
  dlg.addEventListener("close", () => {document.documentElement.classList.remove("sky-open"); if(lastFocus) lastFocus.focus()});
  window.addEventListener("resize", () => {if(dlg.open) paint()});
}
function paint(){
  const wrap = dlg.querySelector("#sky-wrap"), cs = getComputedStyle(wrap);
  const iw = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ih = wrap.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const size = Math.max(240, Math.floor(Math.min(iw, ih > 0 ? ih : iw)));
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  cv.style.width = cv.style.height = size+"px"; cv.width = cv.height = Math.round(size * dpr);
  const x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, size, size);
  const R = size / 2 - Math.max(18, size * .03);
  draw(x, model, size / 2, size / 2, R);
}
function sideHTML(m){
  const c = m.calc, tz = c.place.tz, d = c.date;
  const when = d.toLocaleDateString("en-US", {timeZone:tz, month:"long", day:"numeric", year:"numeric"})+" \u00b7 "+d.toLocaleTimeString("en-US", {timeZone:tz, hour:"numeric", minute:"2-digit"});
  const placeName = c.place.n+(c.place.r ? ", "+c.place.r : "");
  const {lead, extra} = facts(m);
  const rise = m.sky.asc ? C.SIGNS[C.signOf(m.sky.asc.lon)] : null;
  const sunSign = C.SIGNS[C.signOf(m.sky.sunLon)], moonSign = C.SIGNS[C.signOf(m.sky.moonLon)];
  let h = '<p class="mono">'+esc(when)+' \u00b7 '+esc(placeName)+'</p><p class="sky-lead">'+esc(lead)+'</p>'+(extra ? '<p>'+esc(extra)+'</p>' : '');
  h += '<ul class="sky-keys">';
  h += '<li><b>'+sunSign+' Sun.</b> The Sun was '+esc(where(m.sky.sun))+'.</li>';
  h += '<li><b>'+moonSign+' Moon.</b> The Moon was '+esc(where(m.sky.moon))+'.</li>';
  if(rise) h += '<li><b>'+rise+' Rising.</b> The part of the zodiac coming up over the eastern horizon. It\'s marked with the solid arrow on the edge.</li>';
  h += '</ul>';
  h += '<p class="sky-how">How to read it: this is the whole sky, as if you were lying on your back. The edge is the horizon and the center is straight overhead. North is at the top and east is on the left. The dashed line is the Sun\'s path, where the zodiac signs sit.'+(m.sky.sun.alt > 0 ? ' The stars are drawn even though it was daytime, as if the sky were dark.' : '')+'</p>';
  if(m.sky.sun.con && m.sky.sun.con !== conOf(sunSign)){
    h += '<p class="sky-note"><b>Why does it say '+esc(m.sky.sun.con)+'?</b> Astrology\'s signs are tied to the seasons. The constellations behind them have slowly drifted about 24\u00b0 over the last 2,000 years, so on your birthday the Sun sat in front of '+esc(m.sky.sun.con)+', even though your sign is '+sunSign+'. Both are true: your sign comes from the season, and the constellation comes from the stars behind the Sun.</p>';
  }
  h += '<p class="sky-credit">Calculated on your device with Astronomy Engine. Stars from the Hipparcos catalog via d3-celestial. Places from GeoNames.</p>';
  return h;
}
async function fonts(){
  try{await Promise.all(['12px "IBM Plex Mono"', '500 12px "IBM Plex Mono"', '12px "IBM Plex Sans"', '12px "Archivo Black"'].map(f => document.fonts.load(f)))}catch(e){}
}
async function open(calc){
  if(!dlg) build();
  model = makeModel(calc);
  side.innerHTML = sideHTML(model);
  const rise = model.sky.asc ? ", "+C.SIGNS[C.signOf(model.sky.asc.lon)]+" Rising" : "";
  cv.setAttribute("aria-label", "Sky chart for your birth: "+C.SIGNS[C.signOf(model.sky.sunLon)]+" Sun, "+C.SIGNS[C.signOf(model.sky.moonLon)]+" Moon"+rise+". "+facts(model).lead);
  lastFocus = document.activeElement;
  await fonts();
  dlg.showModal(); document.documentElement.classList.add("sky-open");
  dlg.querySelector("#sky-h").focus();
  paint();
}

/* ---------- Save as a Story graphic (no birth date or place on it) ---------- */
async function save(){
  const btn = dlg.querySelector("#sky-save"), lab = btn.querySelector("span"), old = lab.innerHTML;
  btn.disabled = true; lab.textContent = "Preparing...";
  try{
    await fonts();
    const dark = window.NDZ && window.NDZ.isDark ? window.NDZ.isDark() : false;
    const BG = dark ? "#000" : "#fff", INK = dark ? "#fff" : "#000";
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
    const x = c.getContext("2d"), m = model, L = 56, RW = 6;
    x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
    /* top bar, like the other graphics */
    x.fillStyle = INK; x.fillRect(0, 0, 1080, 96);
    x.fillStyle = BG; x.textBaseline = "middle"; x.font = "500 26px "+F.mono;
    x.textAlign = "left"; x.fillText("THE UNMASKED ZODIAC", L, 49); x.textAlign = "right"; x.fillText("BIRTH SKY", 1080 - L, 49);
    /* title */
    x.fillStyle = INK; x.textAlign = "left"; x.textBaseline = "alphabetic"; x.font = "118px "+F.head; x.fillText("MY BIRTH SKY", L - 4, 250);
    /* Big Three row, boxed like the spice row */
    const cells = [["SUN", C.SIGNS[C.signOf(m.sky.sunLon)]], ["MOON", C.SIGNS[C.signOf(m.sky.moonLon)]], ["RISING", m.sky.asc ? C.SIGNS[C.signOf(m.sky.asc.lon)] : "Unknown"]];
    const rx = L - 2, ry = 296, rw = 1080 - 2 * rx, rh = 150, cw = (rw - RW * 4) / 3;
    x.fillStyle = INK; x.fillRect(rx, ry, rw, rh);
    let cfs = 44; x.font = cfs+"px "+F.head;
    while(cells.some(([, v]) => x.measureText(v.toUpperCase()).width > cw - 52) && cfs > 24){cfs -= 2; x.font = cfs+"px "+F.head}
    cells.forEach(([k, v], n) => {
      const cx0 = rx + RW + n * (cw + RW);
      x.fillStyle = BG; x.fillRect(cx0, ry + RW, cw, rh - 2 * RW);
      x.fillStyle = INK; x.textAlign = "left";
      x.font = "500 24px "+F.mono; x.fillText(k, cx0 + 26, ry + 58);
      x.font = cfs+"px "+F.head;
      x.fillText(v.toUpperCase(), cx0 + 26, ry + 116);
    });
    /* the sky, always night */
    const sy = 486, ss = 1080 - 2 * rx;
    x.fillStyle = "#000"; x.fillRect(rx, sy, ss, ss);
    if(!dark){x.strokeStyle = INK; x.lineWidth = RW; x.strokeRect(rx + RW / 2, sy + RW / 2, ss - RW, ss - RW)}
    draw(x, m, 540, sy + ss / 2, ss / 2 - 34);
    /* the headline fact */
    const {lead, extra} = facts(m);
    const wrap = (t, y, lh, maxw) => {const w = t.split(" "); let line = ""; for(const word of w){const tr = line ? line+" "+word : word; if(x.measureText(tr).width > maxw){x.fillText(line, L, y); y += lh; line = word} else line = tr} if(line){x.fillText(line, L, y); y += lh} return y};
    x.fillStyle = INK; x.textAlign = "left"; x.font = "48px "+F.head;
    let y = wrap(lead.toUpperCase(), sy + ss + 84, 56, 968);
    if(extra){x.font = "34px "+F.sans; wrap(extra, y + 10, 46, 968)}
    /* footer */
    x.font = "500 26px "+F.mono; x.textAlign = "left"; x.fillText("UNMASKEDZODIAC.COM", L, 1868);
    x.textAlign = "right"; x.fillText("FOR FUN, NOT DIAGNOSIS", 1080 - L, 1868);
    const blob = await new Promise(r => c.toBlob(r, "image/png"));
    const file = new File([blob], dark ? "my-birth-sky-dark.png" : "my-birth-sky.png", {type:"image/png"});
    if(matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({files:[file]})){try{await navigator.share({files:[file]})}catch(e){}}
    else{const a = document.createElement("a"), u = URL.createObjectURL(file); a.href = u; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000)}
    lab.innerHTML = old;
  }catch(e){lab.textContent = "Couldn't save"; setTimeout(() => lab.innerHTML = old, 2500)}
  btn.disabled = false;
}

window.NDZSKY = {open};
})();
