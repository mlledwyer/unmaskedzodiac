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

const api = {SIGNS, signOf, localToUTC, tzOffset, bigThree, skyAt};
if(typeof module !== "undefined" && module.exports) module.exports = api; else root.NDZCALC = api;
})(typeof window !== "undefined" ? window : globalThis);
