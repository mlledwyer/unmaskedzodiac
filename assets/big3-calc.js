/* Big Three calculator and sky positions. Everything runs on the visitor's device.
   Needs assets/vendor/astronomy.min.js (global Astronomy in the browser).
   Signs are tropical (Western astrology). Star positions are J2000 and are turned into the
   local sky with the same rotation used for the Sun, Moon and planets. */
(function(root){
const A = root.Astronomy || (typeof require === "function" ? require("./vendor/astronomy.min.js") : null);
const SIGNS = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
const norm = d => ((d % 360) + 360) % 360;
const signOf = lon => Math.floor(norm(lon) / 30);

/* Time zone offset (minutes ahead of UTC) for a moment, from the browser's time zone database */
function tzOffset(ms, tz){
  const f = new Intl.DateTimeFormat("en-US", {timeZone:tz, hourCycle:"h23", year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit"});
  const p = {}; for(const x of f.formatToParts(new Date(ms))) p[x.type] = x.value;
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, (+p.hour) % 24, +p.minute, +p.second);
  return Math.round((asUTC - ms) / 60000);
}
/* Local wall-clock time in a time zone to a real moment */
function localToUTC(y, mo, d, h, mi, tz){
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const o1 = tzOffset(guess, tz);
  let utc = guess - o1 * 60000;
  const o2 = tzOffset(utc, tz);
  if(o2 !== o1) utc = guess - o2 * 60000;
  return new Date(utc);
}

function horRot(time, obs){ return A.Rotation_EQJ_HOR(time, obs) }
function toHor(rot, time, raDeg, decDeg){
  const v = A.VectorFromSphere(new A.Spherical(decDeg, raDeg, 1), time);
  const h = A.HorizonFromVector(A.RotateVector(rot, v), "");
  return {alt:h.lat, az:norm(h.lon)};
}
/* A point on the true ecliptic of date, as seen in the local sky */
function eclToHor(rotEH, time, lon){
  const v = A.VectorFromSphere(new A.Spherical(0, lon, 1), time);
  const h = A.HorizonFromVector(A.RotateVector(rotEH, v), "");
  return {alt:h.lat, az:norm(h.lon)};
}

/* The Ascendant: the point of the ecliptic crossing the eastern horizon */
function ascendant(time, obs){
  const rot = A.CombineRotation(A.Rotation_ECT_EQJ(time), horRot(time, obs));
  let prev = eclToHor(rot, time, 0), found = null;
  for(let l = 1; l <= 360 && found == null; l++){
    const cur = eclToHor(rot, time, l);
    if(prev.alt >= 0 && cur.alt < 0){
      let a = l - 1, b = l;
      for(let i = 0; i < 40; i++){const m = (a + b) / 2; if(eclToHor(rot, time, m).alt >= 0) a = m; else b = m}
      /* There is exactly one point where the ecliptic goes from above to below the horizon as
         longitude increases: that point is the one rising right now. */
      found = {lon:norm(a), az:eclToHor(rot, time, a).az};
    }
    prev = cur;
  }
  return found;
}

const sunLon = t => A.SunPosition(t).elon;
const moonLon = t => A.EclipticGeoMoon(t).lon;

/* Main entry. place: {lat, lon, tz}. Time may be null when the birth time is unknown. */
function bigThree(y, mo, d, h, mi, place){
  const known = h != null && mi != null;
  if(known){
    const date = localToUTC(y, mo, d, h, mi, place.tz), t = A.MakeTime(date);
    const obs = new A.Observer(place.lat, place.lon, 0);
    const asc = ascendant(t, obs);
    const s = sunLon(t), m = moonLon(t);
    return {date, known:true, sun:signOf(s), moon:signOf(m), rising:asc ? signOf(asc.lon) : null, sunLon:s, moonLon:m, ascLon:asc ? asc.lon : null, moonAlt:[signOf(m)]};
  }
  /* Unknown time: check the whole local day */
  const t0 = A.MakeTime(localToUTC(y, mo, d, 0, 0, place.tz)), t1 = A.MakeTime(localToUTC(y, mo, d, 23, 59, place.tz));
  const tm = A.MakeTime(localToUTC(y, mo, d, 12, 0, place.tz));
  const m0 = signOf(moonLon(t0)), m1 = signOf(moonLon(t1));
  const s0 = signOf(sunLon(t0)), s1 = signOf(sunLon(t1));
  return {date:null, known:false, sun:signOf(sunLon(tm)), sunAlt:s0 === s1 ? [s0] : [s0, s1], moon:m0 === m1 ? m0 : null, moonAlt:m0 === m1 ? [m0] : [m0, m1], rising:null};
}

/* Everything the sky chart needs for one moment and place */
function skyAt(date, place){
  const t = A.MakeTime(date), obs = new A.Observer(place.lat, place.lon, 0);
  const rot = horRot(t, obs), rotE = A.CombineRotation(A.Rotation_ECT_EQJ(t), rot);
  const body = name => {
    const eq = A.Equator(A.Body[name], t, obs, false, true);
    const hz = toHor(rot, t, eq.ra * 15, eq.dec);
    let con = ""; try{con = A.Constellation(eq.ra, eq.dec).name}catch(e){}
    return {name, alt:hz.alt, az:hz.az, con};
  };
  const asc = ascendant(t, obs);
  return {
    star: (ra, dec) => toHor(rot, t, ra, dec),
    ecl: lon => eclToHor(rotE, t, lon),
    sun: body("Sun"), moon: body("Moon"),
    planets: ["Mercury","Venus","Mars","Jupiter","Saturn"].map(body),
    asc, sunLon:sunLon(t), moonLon:moonLon(t)
  };
}

/* ---------- Full chart: planets, Chiron and houses ---------- */
const BODIES = ["Sun","Moon","Mercury","Venus","Mars","Jupiter","Saturn","Uranus","Neptune","Pluto"];
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
/* Geocentric apparent longitude on the true ecliptic of date (tropical zodiac) */
function bodyLon(name, t){
  if(name === "Sun") return sunLon(t);
  if(name === "Moon") return moonLon(t);
  const v = A.GeoVector(A.Body[name], t, true);
  const eqd = A.RotateVector(A.Rotation_EQJ_EQD(t), v);
  const ect = A.RotateVector(A.Rotation_EQD_ECT(t), eqd);
  return norm(deg(Math.atan2(ect.y, ect.x)));
}
/* Chiron from the precomputed table (assets/chiron.js), cubic interpolation */
let chironTab = null;
function chironLon(t){
  const C = root.CHIRON || (typeof CHIRON !== "undefined" ? CHIRON : null);
  if(!C) return null;
  if(!chironTab){let v = 0; chironTab = C.d.map((d, i) => (v = i ? v + d : d) / 100)}
  const jd = t.ut + 2451545.0, x = (jd - C.jd0) / C.step, i = Math.floor(x), f = x - i;
  if(i < 1 || i + 2 >= chironTab.length) return null;
  const [p0, p1, p2, p3] = [chironTab[i-1], chironTab[i], chironTab[i+1], chironTab[i+2]];
  const v = p1 + .5 * f * (p2 - p0 + f * (2*p0 - 5*p1 + 4*p2 - p3 + f * (3*(p1 - p2) + p3 - p0)));
  return norm(v);
}
/* Placidus houses, with Porphyry when Placidus can't be drawn (beyond the polar circles) */
function houses(t, lat, lon){
  const eps = A.e_tilt(t).tobl, e = rad(eps), phi = rad(lat);
  const ramc = norm(A.SiderealTime(t) * 15 + lon);
  const raToLon = ra => norm(deg(Math.atan2(Math.sin(rad(ra)), Math.cos(rad(ra)) * Math.cos(e))));
  const mc = raToLon(ramc);
  const obs = new A.Observer(lat, lon, 0), asc = ascendant(t, obs).lon;
  let cusps = new Array(12);
  cusps[0] = asc; cusps[9] = mc; cusps[6] = norm(asc + 180); cusps[3] = norm(mc + 180);
  let system = "Placidus";
  const plac = (f, above) => {
    /* f: fraction of the semi-arc from the meridian. above: east of MC (houses 11, 12) */
    let lam = norm(mc + (above ? 1 : -1) * f * 90);
    for(let k = 0; k < 60; k++){
      const dec = Math.asin(Math.sin(e) * Math.sin(rad(lam)));
      const x = Math.tan(phi) * Math.tan(dec);
      if(Math.abs(x) >= 1) return null;
      const dsa = 90 + deg(Math.asin(x));
      const ra = norm(ramc + (above ? 1 : -1) * f * dsa);
      const nl = raToLon(ra);
      if(Math.abs(((nl - lam + 540) % 360) - 180) < 1e-7){lam = nl; break}
      lam = nl;
    }
    return lam;
  };
  const c11 = plac(1/3, true), c12 = plac(2/3, true), c9 = plac(1/3, false), c8 = plac(2/3, false);
  if([c11, c12, c9, c8].some(v => v == null)){
    system = "Porphyry";
    const arcMA = (asc - mc + 360) % 360, arcAI = (norm(mc + 180) - asc + 360) % 360;
    cusps[10] = norm(mc + arcMA / 3); cusps[11] = norm(mc + 2 * arcMA / 3);
    cusps[1] = norm(asc + arcAI / 3); cusps[2] = norm(asc + 2 * arcAI / 3);
  }else{
    cusps[10] = c11; cusps[11] = c12; cusps[8] = c9; cusps[7] = c8;
    cusps[2] = norm(c9 + 180); cusps[1] = norm(c8 + 180);
  }
  cusps[4] = norm(cusps[10] + 180); cusps[5] = norm(cusps[11] + 180);
  cusps[7] = norm(cusps[1] + 180); cusps[8] = norm(cusps[2] + 180);
  return {cusps, asc, mc, system};
}
function houseOf(lon, cusps){
  for(let i = 0; i < 12; i++){
    const a = cusps[i], b = cusps[(i + 1) % 12], span = (b - a + 360) % 360, d = (lon - a + 360) % 360;
    if(d < span) return i + 1;
  }
  return 1;
}
/* Everything for the chart. With no birth time: signs at local noon, no houses. */
function fullChart(y, mo, d, h, mi, place){
  const known = h != null && mi != null;
  const date = localToUTC(y, mo, d, known ? h : 12, known ? mi : 0, place.tz), t = A.MakeTime(date);
  const hs = known ? houses(t, place.lat, place.lon) : null;
  const list = BODIES.map(n => ({k:n.toLowerCase(), n, lon:bodyLon(n, t)}));
  const ch = chironLon(t); if(ch != null) list.push({k:"chiron", n:"Chiron", lon:ch});
  /* without a time, flag anything that changed sign during that local day */
  let t0, t1;
  if(!known){t0 = A.MakeTime(localToUTC(y, mo, d, 0, 0, place.tz)); t1 = A.MakeTime(localToUTC(y, mo, d, 23, 59, place.tz))}
  for(const p of list){
    p.sign = signOf(p.lon); p.deg = Math.floor(norm(p.lon) % 30);
    if(hs) p.house = houseOf(p.lon, hs.cusps);
    if(!known){
      const a = p.k === "chiron" ? chironLon(t0) : bodyLon(p.n, t0), b = p.k === "chiron" ? chironLon(t1) : bodyLon(p.n, t1);
      if(a != null && b != null && signOf(a) !== signOf(b)) p.maybe = [signOf(a), signOf(b)];
    }
  }
  return {known, date, planets:list, houses:hs};
}

const api = {SIGNS, signOf, localToUTC, tzOffset, bigThree, skyAt, fullChart, houses, bodyLon, chironLon};
if(typeof module !== "undefined" && module.exports) module.exports = api; else root.NDZCALC = api;
})(typeof window !== "undefined" ? window : globalThis);
