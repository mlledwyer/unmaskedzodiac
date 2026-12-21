/* Planets and houses pages: mark the visitor's own spice level, if they've picked one. */
(function(){
  try{
    const v = JSON.parse(window.NDZ.store.get("ndz") || "null");
    if(!v || !v.c) return;
    const k = ["adhd", "aut", "aud"][Math.min(2, v.l | 0)];
    document.querySelectorAll('.b-part[data-lv="'+k+'"]').forEach(el => el.classList.add("mine"));
  }catch(e){}
})();
