// ===== Helpers =====
const $  = (sel, ctx=document)=>ctx.querySelector(sel);
const $$ = (sel, ctx=document)=>Array.from(ctx.querySelectorAll(sel));
const qs = new URLSearchParams(location.search);

// ===== Floaters size =====
const FLOATER_PAGE_MIN = 28, FLOATER_PAGE_MAX = 72;

// ===== Grid silhouette when few/zero stores =====
const MIN_GRID_ROWS = 2;

// ===== Dev list (used ONLY if you pass ?show=... or ?n=... but no JSON provided) =====
const DEV_STORES = [
  { slug:"everest",           name:"everest",              logo:"/static/images/everest.png",             url:"/stores/everest" },
  { slug:"goodys",            name:"Goody's",              logo:"/static/images/goodys.png",              url:"/stores/goodys" },
  { slug:"lapasteria",        name:"La Pasteria",          logo:"/static/images/lapasteriav2.png",        url:"/stores/lapasteria" },
  { slug:"everest-exclusive", name:"everest exclusive",    logo:"/static/images/everest%20exclusive.png", url:"/stores/everest-exclusive" },
  { slug:"flocafe",           name:"Flocafe",              logo:"/static/images/flocafe.png",             url:"/stores/flocafe" },
  { slug:"olympus-plaza",     name:"Olympus Plaza",        logo:"/static/images/olympus%20plaza.png",     url:"/stores/olympus-plaza" },
  { slug:"mailos",            name:"Mailo's",              logo:"/static/images/mailos.jpg",              url:"/stores/mailos" }
];

// ===== Read JSON from template (or Django json_script) =====
function parseStoresJSON(){
  const el = $("#stores-data");
  if (!el) return null;
  try {
    const data = JSON.parse(el.textContent.trim());
    return Array.isArray(data) ? data : null;
  } catch(e){
    console.warn("stores-data JSON parse error:", e);
    return null;
  }
}

// ===== Apply URL filter (?show=... or ?n=...) =====
function filterByQuery(stores){
  const show = qs.get("show"); // "everest,goodys" or "all"
  const nVal = qs.get("n");    // "5"
  let out = stores.slice();

  if (show && show !== "all"){
    const wanted = show.split(",").map(s=>s.trim()).filter(Boolean);
    out = out.filter(s => wanted.includes(s.slug));
    // keep requested order
    out.sort((a,b)=>wanted.indexOf(a.slug)-wanted.indexOf(b.slug));
  }
  if (nVal){
    const n = parseInt(nVal,10);
    if (!Number.isNaN(n) && n > 0) out = out.slice(0, n);
  }
  return out;
}

// ===== Render grid =====
function renderStores(stores){
  const grid = $("#store-grid");
  if (!grid || !stores || stores.length === 0) return;
  const frag = document.createDocumentFragment();
  stores.forEach(s => {
    const a = document.createElement("a");
    a.className = "tile tile--image";
    a.href = s.url || "#";
    a.setAttribute("data-slug", s.slug || "");
    if (s.logo) a.style.setProperty("--tile-img", `url('${s.logo}')`);
    frag.appendChild(a);
  });
  grid.appendChild(frag);
}

// ===== Keep grid height with spacers =====
function cssVarPx(el, varName){
  const d = document.createElement("div");
  d.style.width = `var(${varName})`; d.style.position="absolute"; d.style.visibility="hidden";
  el.appendChild(d);
  const px = parseFloat(getComputedStyle(d).width) || 0;
  d.remove();
  return px;
}
function padGridRows(minRows = MIN_GRID_ROWS){
  const grid = $("#store-grid");
  if (!grid) return;
  grid.querySelectorAll(".tile--spacer").forEach(n => n.remove());

  const styles  = getComputedStyle(grid);
  const gap     = parseFloat(styles.columnGap) || 0;
  const minTrack= cssVarPx(grid, "--tile-min") || 320;
  const cols    = Math.max(1, Math.floor((grid.clientWidth + gap) / (minTrack + gap)));

  const visible = grid.querySelectorAll(".tile:not(.tile--spacer)").length;
  const needed  = Math.max(0, (cols * minRows) - visible);
  for (let i=0; i<needed; i++){
    const d = document.createElement("div");
    d.className = "tile tile--spacer";
    grid.appendChild(d);
  }
}

// ===== Floaters =====
function r(min,max){ return min + Math.random()*(max-min); }
function spawnFloaters(rootId, count, min, max){
  const root = document.getElementById(rootId); if (!root) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const icons = ['#icon-cup','#icon-bag','#icon-box','#icon-bag'];
  for (let i=0;i<count;i++){
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','floater'); svg.setAttribute('viewBox','0 0 24 24');
    const use = document.createElementNS('http://www.w3.org/2000/svg','use');
    use.setAttributeNS('http://www.w3.org/1999/xlink','href', icons[(Math.random()*icons.length)|0]);
    svg.appendChild(use);
    const size=r(min,max); svg.style.width=size+'px'; svg.style.height=size+'px';
    svg.style.left=Math.random()*100+'vw'; svg.style.top=Math.random()*100+'vh';
    svg.style.setProperty('--t',(10+Math.random()*14)+'s'); svg.style.setProperty('--d',(-Math.random()*4)+'s');
    root.appendChild(svg);
  }
}

// ===== Bootstrap =====
document.addEventListener('DOMContentLoaded', () => {
  // 1) get stores from JSON (prod path)
  let stores = parseStoresJSON();

  // 2) If no JSON, but user passed ?show or ?n, use dev list for quick testing
  if ((!stores || stores.length === 0) && (qs.get('show') || qs.get('n'))){
    stores = DEV_STORES.slice();
  }

  // 3) Apply URL filter (if any)
  if (stores && stores.length) stores = filterByQuery(stores);

  // 4) Render
  renderStores(stores);

  // Keep silhouette even with 0 stores
  padGridRows(MIN_GRID_ROWS);
  window.addEventListener('resize', () => padGridRows(MIN_GRID_ROWS));

  // Example cart badges
  const n = Number(localStorage.getItem('cart_count') || 0);
  const badgeTop = document.getElementById('cart-count');
  const badgeFab = document.getElementById('cart-count-fab');
  if (badgeTop) badgeTop.textContent = n;
  if (badgeFab) badgeFab.textContent = n;

  spawnFloaters('page-floaters', 45, FLOATER_PAGE_MIN, FLOATER_PAGE_MAX);
});
