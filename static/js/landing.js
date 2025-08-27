// Floating product icons + language switch
document.addEventListener("DOMContentLoaded", () => {
  // ===== FLOATERS =====
  const root = document.getElementById("floaters");
  if (root) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motionOK = !reduce.matches;

    // Weight cups higher by listing them twice
    const icons  = ["#icon-cup", "#icon-cup", "#icon-bag", "#icon-box", "#icon-bowl", "#icon-tray", "#icon-tub"];
    const colors = ["var(--accent-1)", "var(--accent-2)", "var(--accent-3)", "var(--accent-4)"];

    const count = Math.min(24, Math.max(14, Math.floor(window.innerWidth / 80)));
    const rnd = (min, max) => Math.random() * (max - min) + min;
    const pick = (arr) => arr[Math.floor(rnd(0, arr.length))];

    function createFloater() {
      const el = document.createElement("span");
      el.className = "floater";

      // Size range (bigger, as requested)
      const size  = rnd(32, 60);
      const xvw   = rnd(4, 96).toFixed(2) + "vw";
      const yvh   = rnd(6, 94).toFixed(2) + "vh";
      const op    = rnd(0.22, 0.42).toFixed(2);
      const color = pick(colors);

      const bob   = rnd(8, 12).toFixed(2) + "s";
      const drift = rnd(10, 14).toFixed(2) + "s";
      const spin  = rnd(24, 40).toFixed(2) + "s";
      const moveD = rnd(14, 22).toFixed(2) + "s";
      const delay = (-1 * rnd(0, 6)).toFixed(2) + "s";

      el.style.setProperty("--size", size + "px");
      el.style.setProperty("--x", xvw);
      el.style.setProperty("--y", yvh);
      el.style.setProperty("--o", op);
      el.style.setProperty("--c", color);
      el.style.setProperty("--bob-d", bob);
      el.style.setProperty("--drift-d", drift);
      el.style.setProperty("--spin-d", spin);
      el.style.setProperty("--move-d", moveD);

      const w = document.createElement("span");
      w.className = "w";  w.style.animationDelay = delay;

      const i = document.createElement("span");
      i.className = "i";  i.style.animationDelay = delay;

      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 64 64");
      svg.setAttribute("width",  String(size)); // fallback if CSS doesn't load
      svg.setAttribute("height", String(size));
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");

      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", pick(icons));
      svg.appendChild(use);

      i.appendChild(svg);
      w.appendChild(i);
      el.appendChild(w);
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
      document.querySelectorAll(".floater").forEach(el => {
        el.style.setProperty("--x", rnd(4, 96).toFixed(2) + "vw");
        el.style.setProperty("--y", rnd(6, 94).toFixed(2) + "vh");
      });
    });
  }

  // ===== LANGUAGE SWITCH =====
  const i18n = {
    el: {
      title: "Καλώς ορίσατε στο B2B σύστημα παραγγελιών",
      subtitle: "Γρήγορες και αξιόπιστες παραγγελίες για την επιχείρησή σας — 24/7.",
      cta: "Σύνδεση",
      ctaAria: "Μετάβαση στη σελίδα σύνδεσης",
      region: "Πίνακας καλωσορίσματος",
      langAttr: "el"
    },
    en: {
      title: "Welcome to your B2B Ordering",
      subtitle: "Fast, reliable ordering for your business—anytime.",
      cta: "Proceed to Login",
      ctaAria: "Proceed to B2B login",
      region: "Welcome panel",
      langAttr: "en"
    }
  };

  const btns  = document.querySelectorAll(".lang-btn");
  const title = document.getElementById("hero-title");
  const sub   = document.getElementById("hero-subtitle");
  const cta   = document.getElementById("hero-cta");
  const region= document.getElementById("hero-region");

  if (btns.length && title && sub && cta && region) {
    function setLang(code){
      const t = i18n[code] || i18n.en;
      title.textContent = t.title;
      sub.textContent   = t.subtitle;
      cta.textContent   = t.cta;
      cta.setAttribute("aria-label", t.ctaAria);
      region.setAttribute("aria-label", t.region);
      document.documentElement.lang = t.langAttr;
      btns.forEach(b => b.classList.toggle("active", b.dataset.lang === code));
      localStorage.setItem("lang", code);
    }

    const saved = localStorage.getItem("lang") || (navigator.language?.startsWith("el") ? "el" : "en");
    setLang(saved);

    btns.forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));
  }
});
