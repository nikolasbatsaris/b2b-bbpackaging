// ===== UTIL =====
function $(sel, ctx=document){ return ctx.querySelector(sel); }
function $all(sel, ctx=document){ return Array.from(ctx.querySelectorAll(sel)); }
function log(...a){ if (window.localStorage) { console.log("[login]", ...a); } }

// ===== FLOATING ICONS =====
(function(){
  const root = $("#floaters");
  if (!root) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const motionOK = !reduce.matches;

  const icons  = ["#icon-cup", "#icon-cup", "#icon-bag", "#icon-box", "#icon-bag", "#icon-bag", "#icon-cup", ];
  const colors = ["var(--accent-1)", "var(--accent-2)", "var(--accent-3)", "var(--accent-4)"];
  const count  = Math.min(18, Math.max(10, Math.floor(window.innerWidth / 90)));
  const rnd  = (min, max) => Math.random() * (max - min) + min;
  const pick = (arr) => arr[Math.floor(rnd(0, arr.length))];

  function createFloater() {
    const el   = document.createElement("span");
    el.className = "floater";

    const size  = rnd(28, 46);
    const xvw   = rnd(4, 96).toFixed(2) + "vw";
    const yvh   = rnd(6, 94).toFixed(2) + "vh";
    const op    = rnd(0.22, 0.40).toFixed(2);
    const color = pick(colors);

    const bob   = rnd(8, 12).toFixed(2) + "s";
    const drift = rnd(10, 14).toFixed(2) + "s";
    const spin  = rnd(26, 42).toFixed(2) + "s";
    const moveD = rnd(14, 22).toFixed(2) + "s";
    const delay = (-1 * rnd(0, 6)).toFixed(2) + "s";

    el.style.setProperty("--size", size + "px");
    el.style.setProperty("--x", xvw);
    el.style.setProperty("--y", yvh);
    el.style.setProperty("--o", op);
    el.style.setProperty("--c", color);
    el.style.setProperty("--bob-d", bob);
    el.style.setProperty("--drift-d", drift);
    el.style.setProperty("--spin-d",  spin);
    el.style.setProperty("--move-d",  moveD);

    const w = document.createElement("span"); w.className = "w"; w.style.animationDelay = delay;
    const i = document.createElement("span"); i.className = "i"; i.style.animationDelay = delay;

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("width",  String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", pick(icons));
    svg.appendChild(use);

    i.appendChild(svg); w.appendChild(i); el.appendChild(w);
    root.appendChild(el);

    if (motionOK) {
      const hop = () => {
        const nx = rnd(4, 96).toFixed(2) + "vw";
        const ny = rnd(6, 94).toFixed(2) + "vh";
        const nd = rnd(14, 22).toFixed(2) + "s";
        el.style.setProperty("--x", nx);
        el.style.setProperty("--y", ny);
        el.style.setProperty("--move-d", nd);
        if (Math.random() < 0.4) el.style.color = pick(colors);
        setTimeout(hop, parseFloat(nd) * 1000);
      };
      setTimeout(hop, rnd(0, 2000));
    }
  }

  for (let k = 0; k < count; k++) createFloater();

  window.addEventListener("resize", () => {
    $all(".floater").forEach(el => {
      const rnd = (min, max) => Math.random() * (max - min) + min;
      el.style.setProperty("--x", rnd(4, 96).toFixed(2) + "vw");
      el.style.setProperty("--y", rnd(6, 94).toFixed(2) + "vh");
    });
  });
})();

// ===== DISABLE DOUBLE SUBMIT =====
(function(){
  const form = $("form.form");
  const btn  = $("#btn-submit");
  const txt  = $("#btn-text");
  if (!form || !btn || !txt) return;
  form.addEventListener("submit", () => {
    btn.disabled = true;
    txt.textContent = "Signing in…";
  });
})();

// ===== LANGUAGE TOGGLE (EL/EN) =====
(function(){
  const dict = {
    el: {
      title: "Συνδεθείτε στον λογαριασμό B2B",
      subtitle: "Πρόσβαση σε παραγγελίες, τιμολόγια και αποστολές.",
      username: "Όνομα χρήστη",
      password: "Κωδικός",
      forgot: "Ξεχάσατε τον κωδικό;",
      cta: "Σύνδεση",
      ctaAria: "Σύνδεση",
      region: "Πίνακας σύνδεσης",
      langAttr: "el"
    },
    en: {
      title: "Sign in to your B2B account",
      subtitle: "Access orders, invoices, and delivery tracking.",
      username: "Username",
      password: "Password",
      forgot: "Forgot password?",
      cta: "Sign in",
      ctaAria: "Sign in",
      region: "Login panel",
      langAttr: "en"
    }
  };

  const title   = $("#hero-title");
  const sub     = $("#hero-subtitle");
  const cta     = $("#hero-cta");
  const region  = $("#hero-region");
  const lUser   = $("#label-username");
  const lPass   = $("#label-password");
  const lForgot = $("#link-forgot");

  // Essentials must exist
  if (!title || !sub || !cta || !region) {
    log("lang init skipped (missing essentials)");
    return;
  }

  function applyLang(code){
    const t = dict[code] || dict.en;
    title.textContent = t.title;
    sub.textContent   = t.subtitle;
    if (lUser)   lUser.textContent = t.username;
    if (lPass)   lPass.textContent = t.password;
    if (lForgot) lForgot.textContent = t.forgot;
    cta.textContent   = t.cta;
    cta.setAttribute("aria-label", t.ctaAria);
    region.setAttribute("aria-label", t.region);
    document.documentElement.lang = t.langAttr;
    $all(".lang-btn").forEach(b => b.classList.toggle("active", b.dataset.lang === code));
    try { localStorage.setItem("lang", code); } catch(_) {}
    log("language applied:", code);
  }

  // Initial language
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch(_) {}
  const initial = saved || ((navigator.language || "").toLowerCase().startsWith("el") ? "el" : "en");
  applyLang(initial);

  // Event delegation: any click on a .lang-btn switches language
  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".lang-btn");
    if (!btn) return;
    const code = btn.dataset.lang;
    if (!code) return;
    applyLang(code);
  });
})();
