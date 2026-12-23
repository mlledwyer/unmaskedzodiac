/* Planets and houses pages: mark the visitor's spice level and, if they chose to save
   their chart on this device, show where this planet or house sits in it. */
(function(){
  const store = window.NDZ.store;
  try{
    const v = JSON.parse(store.get("ndz") || "null");
    if(v && v.c){
      const k = ["adhd", "aut", "aud"][Math.min(2, v.l | 0)];
      document.querySelectorAll('.b-part[data-lv="'+k+'"]').forEach(el => el.classList.add("mine"));
    }
  }catch(e){}
  const box = document.querySelector(".yours");
  if(!box) return;
  let c = null; try{c = JSON.parse(store.get("ndz-chart") || "null")}catch(e){}
  if(!c || !c.p) return;
  const SIGNS = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
  const ORD = n => n+(n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");
  const GLY = {sun:"\u2609", moon:"\u263D", mercury:"\u263F", venus:"\u2640", mars:"\u2642", jupiter:"\u2643", saturn:"\u2644", uranus:"\u2645", neptune:"\u2646", pluto:"\u2647", chiron:"\u26B7"};
  const NAME = {sun:"Sun", moon:"Moon", mercury:"Mercury", venus:"Venus", mars:"Mars", jupiter:"Jupiter", saturn:"Saturn", uranus:"Uranus", neptune:"Neptune", pluto:"Pluto", chiron:"Chiron"};
  const link = (h, t) => '<a href="'+h+'">'+t+'</a>';
  let html = "";
  const cards = document.querySelectorAll(".p-card");
  if(!box.dataset.k){
    /* overview page: put each placement on its card */
    cards.forEach(card => {
      let t = "";
      if(card.dataset.kind === "planets"){
        const p = c.p.find(x => x.k === card.dataset.k);
        if(p) t = (p.s == null ? "Sign needs a birth time" : SIGNS[p.s])+(p.h ? " \u00b7 "+ORD(p.h)+" house" : "");
      }else if(c.known){
        /* Houses: lit when your planets are here, dimmed when empty */
        const here = c.p.filter(x => String(x.h) === card.dataset.k);
        const el = document.createElement("span"); el.className = "p-yours p-tags";
        card.classList.add(here.length ? "p-on" : "p-off");
        if(here.length){
          here.forEach(x => {const g = document.createElement("i"); g.textContent = GLY[x.k]+"\uFE0E "+NAME[x.k]; el.appendChild(g)});
          el.setAttribute("aria-label", "Your planets here: "+here.map(x => NAME[x.k]).join(", "));
        }else el.textContent = "Empty house";
        card.appendChild(el); return;
      }
      if(t){const el = document.createElement("span"); el.className = "p-yours"; el.textContent = "Yours: "+t; card.appendChild(el)}
    });
    box.innerHTML = '<p class="mono">Your chart</p><p>Your placements are showing on each card below. <button type="button" class="linkbtn" id="yours-forget">Forget my chart</button></p>';
    box.hidden = false;
    box.querySelector("#yours-forget").addEventListener("click", () => {store.set("ndz-chart", ""); location.reload()});
    return;
  }
  if(box.dataset.kind === "planets"){
    const p = c.p.find(x => x.k === box.dataset.k);
    if(!p) return;
    const sign = p.s == null ? null : SIGNS[p.s];
    html = "Your "+NAME[p.k]+" is "+(sign ? "in "+link("/signs/"+sign.toLowerCase()+"/", sign) : "in one of two signs (a birth time would settle it)")
      +(p.h ? ", in your "+link("/houses/"+p.h+"/", ORD(p.h)+" house") : "")+".";
  }else{
    if(!c.known) return;
    const here = c.p.filter(x => String(x.h) === box.dataset.k).map(x => NAME[x.k]);
    html = here.length ? "In your chart: "+(here.length === 1 ? here[0]+" is" : here.slice(0, -1).join(", ")+" and "+here[here.length - 1]+" are")+" in this house."
      : "In your chart, no planets sit in this house. That's common, and the room still matters: its sign sets the tone.";
  }
  box.innerHTML = '<p class="mono">Your chart</p><p>'+html+'</p>';
  box.hidden = false;
})();
