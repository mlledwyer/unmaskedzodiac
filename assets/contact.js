// Contact form: Cloudflare Turnstile spam check, then the shop Worker emails the message (no address on the site).
(function(){
const f = document.getElementById("cform"); if(!f) return;
const st = document.getElementById("cf-status"), btn = document.getElementById("cf-send"), key = f.dataset.sitekey;
const topic = document.getElementById("cf-topic"), hint = document.getElementById("cf-hint");
topic.addEventListener("change", () => {hint.hidden = topic.value !== "Order question"});
let token = "", wid = null;
if(!key){btn.disabled = true; st.textContent = "The contact form opens very soon. Thanks for your patience."; return}
const dark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
window.uzTurnstile = () => {
  wid = turnstile.render("#cf-ts", {sitekey: key, theme: dark() ? "dark" : "light", callback: t => {token = t}, "expired-callback": () => {token = ""}, "error-callback": () => {token = ""}});
};
const s = document.createElement("script");
s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=uzTurnstile&render=explicit"; s.async = true;
s.onerror = () => {st.textContent = "The spam check didn't load. If you use a blocker, please allow challenges.cloudflare.com on this page."};
document.head.appendChild(s);
f.addEventListener("submit", async e => {
  e.preventDefault(); st.textContent = "";
  const d = Object.fromEntries(new FormData(f));
  for(const [id, ok, msg] of [["cf-name", d.name.trim(), "Please add your name."], ["cf-email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim()), "Please add a valid email."], ["cf-topic", d.topic, "Please choose a topic."], ["cf-msg", d.message.trim(), "Please write your message."]]){
    if(!ok){st.textContent = msg; document.getElementById(id).focus(); return}
  }
  if(!token){st.textContent = "Please finish the quick check above the button."; return}
  btn.disabled = true; btn.textContent = "Sending";
  try{
    const r = await fetch(f.dataset.worker + "/contact", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({...d, token})});
    const j = await r.json().catch(() => ({}));
    if(r.ok && j.ok){f.innerHTML = '<p class="mono">Sent</p><h2>Thank you. Your message is on its way.</h2><p>A real person reads every message, and we\'ll write back to the email you gave.</p>'; f.focus(); return}
    st.textContent = j.error || "Your message didn't send. Please try again.";
  }catch(err){st.textContent = "Your message didn't send. Please check your connection and try again."}
  btn.disabled = false; btn.textContent = "Send message"; token = "";
  try{turnstile.reset(wid)}catch(e){}
});
})();
