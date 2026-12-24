/* =====================================================================
   Club del Truco de la Insulina — app.js
   Réplica en JavaScript plano (sin React, sin compilar) de la app brasileña
   "Clube do Segredo". Rutas por hash: #/ (inicio), #/jornada, #/regalos,
   #/club, #/perfil. Acceso por correo de compra (sin contraseña), igual que
   la app de Ayuno Reset: la app consulta una planilla de Google vía Apps Script.
   ===================================================================== */

/* ---------- CONFIG: lo que puedes tocar sin leer el resto ---------- */
const CONFIG = {
  MARCA: "Klub Trika",
  PROGRAMA: "Inzulinski trik",
  DRA: "Vodič kroz Trik",                 // cómo se llama la guía del Club (el original: "Dra. do Segredo")
  VERSION: "verzija 1.2",

  // --- Acceso por correo de compra (ver integracion/LEEME-integracion.md) ---
  ACCESS_URL: "https://script.google.com/macros/s/AKfycbz0zsbgcORjtZs5egRx_QvSNgWDB2K1EhE4amqcOEw2V-V2gtCLo9oOcASZ_nZEfeKOZQ/exec",   // Web App de Apps Script (planilla "Compras Truco Insulina"), conectada el 2026-10-16. Vacío = modo de prueba.
  PRODUCTO_BASE: "secreto_insulina",       // clave del producto principal en la planilla
  PRODUCTO_CLUB: "club_secreto",           // clave del upsell (Club Premium) en la planilla
  PRODUCTO_DIETA: "dieta_anti_insulina",   // clave del OTO 1 La Dieta Anti-Insulina (OTO y downsell desbloquean lo mismo)
  PRODUCTO_NOCHE: "secreto_noche",         // clave del OTO 2 El Secreto de la Noche (OTO y downsell desbloquean lo mismo)
  NOCHE_URL: "",   // HU: sin venta dentro de la app (antes checkout en español)   // checkout de El Secreto de la Noche dentro de la app (2026-10-01)
  NOCHE_PRECIO: "39,90 €",
  NOCHE_ANCLA: "79,80 €",
  DIAS_PLAN: 21,

  // --- Club Premium (upsell dentro de la app; página #/club) ---
  CLUB_URL: "",   // HU: sin Club Premium (vacío = entradas ocultas)   // checkout de la Doctora en la tienda del Truco (cambiado 2026-10-03; antes tereset). Vacío = el botón avisa que todavía no está disponible
  CLUB_PRECIO: "64,90 €",                // precio del Club (OTO 2 "La Doctora del Truco en tu WhatsApp") decidido el 2026-09-17; antes $ 11.299
  CLUB_VSL_URL: "vsl-club.html?v=2",       // VSL del Club: reproductor VTurb, vive en vsl-club.html (cargado el 2026-09-29). También acepta embed de Panda/YouTube o .mp4. Vacío = recuadro "video pendiente"
  CLUB_VSL_VERTICAL: true,                 // el VSL del OTO 2 se graba en 9:16 (decidido 2026-09-17)
  WHATSAPP: "",                            // número de la Dra. para miembros del Club, ej. "5491122334455" (sin +). Vacío = el botón avisa
  WHATSAPP_TEXTO: "Bok, ja sam u Klubu. Pišem ti u vezi svoje rutine.",
  WHATSAPP_REAL: false,                    // false = el botón de la Doctora abre el chat dentro de la app (sin Meta). true = abre WhatsApp con el número de arriba

  // --- Oferta interna que aparece en la Jornada (como "Salada de pote" en la app brasileña): La Dieta Anti-Insulina ---
  // Se muestra solo a quien NO compró la Dieta (ni en el OTO ni en el downsell). Sin VSL: tarjeta dorada → hoja con ítems, precio y botón al checkout.
  BUMP: {
    activo: true,
    producto: "dieta_anti_insulina",       // si la planilla devuelve esta clave, la tarjeta y la hoja desaparecen
    icono: "Utensils",
    titulo: "Plan prehrane bez skokova",
    nombre: "Plan prehrane bez skokova",
    sub: "Jedi sve, bez skokova šećera u krvi",
    lead: "21 dan ručkova i večera koji ne izazivaju skok inzulina. Bez odricanja od tvoje svakodnevne hrane, pa čak ni tjestenine.",
    incluye: ["Ručak i večera za 21 dan (42 svakodnevna jela)", "Pravilo redoslijeda na tanjuru", "Tjedni popis za kupnju + 15 zamjena", "Kartica za hitne slučajeve + 7 jela u 10 minuta"],
    precio: "64,90 €",                 // precio dentro de la app (decidido 2026-09-16)
    cta: "Želim Plan prehrane bez skokova za 64,90 €",
    url: "",   // HU: vacío = la Dieta no se vende dentro de la app
    aparece_desde_apertura: 3,             // se abre sola a partir de la 3ª vez que entra a la Jornada
    veces_max: 3,                          // como máximo 3 veces
    cada_horas: 48                         // y no más de una vez cada 48 h
  }
};

/* ---------- Store (localStorage) ---------- */
const KEY = "club_truco_v1";
let state = load();
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* modo privado */ } }

/* ---------- Utilidades ---------- */
const $ = (sel, el = document) => el.querySelector(sel);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad2 = n => String(n).padStart(2, "0");
function go(hash) { if (location.hash === hash) { router(); return; } location.hash = hash; }   // mismo hash = no hay evento "hashchange": se dibuja a mano
function render(html) { const app = $("#app"); app.innerHTML = html; window.scrollTo(0, 0); }

/* Íconos (Lucide, mismos que usa la app original) */
const ICON = {
  ArrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  Check: '<path d="M20 6 9 17l-5-5"/>',
  ChevronDown: '<path d="m6 9 6 6 6-6"/>',
  ChevronLeft: '<path d="m15 18-6-6 6-6"/>',
  ChevronRight: '<path d="m9 18 6-6-6-6"/>',
  CircleCheck: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  Crown: '<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>',
  Download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  FileText: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  FlaskConical: '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
  Flower2: '<path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"/><circle cx="12" cy="8" r="2"/><path d="M12 10v12"/><path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z"/><path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z"/>',
  FolderOpen: '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
  Gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  Gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  GlassWater: '<path d="M15.2 22H8.8a2 2 0 0 1-2-1.79L5 3h14l-1.81 17.21A2 2 0 0 1 15.2 22Z"/><path d="M6 12a5 5 0 0 1 6 0 5 5 0 0 0 6 0"/>',
  Info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  KeyRound: '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
  LoaderCircle: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
  Lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  LogOut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  Mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  Play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  Printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  RefreshCw: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  Clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  Coffee: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
  Headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
  CalendarDays: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>',
  Utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  Salad: '<path d="M7 21h10"/><path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M11.38 12a2.4 2.4 0 0 1-.4-4.77 2.4 2.4 0 0 1 3.2-2.77 2.4 2.4 0 0 1 3.47-.63 2.4 2.4 0 0 1 3.37 3.37 2.4 2.4 0 0 1-1.1 3.7 2.51 2.51 0 0 1 .03 1.1"/><path d="m13 12 4-4"/><path d="M10.9 7.25A3.99 3.99 0 0 0 4 10c0 .73.2 1.41.54 2"/>',
  Scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  Settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  ShieldCheck: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  Sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>',
  TriangleAlert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  Umbrella: '<path d="M22 12a10.06 10.06 1 0 0-20 0Z"/><path d="M12 12v8a2 2 0 0 0 4 0"/><path d="M12 2v1"/>',
  X: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  Camera: '<path d="M4 8h2.5L8 5.8h8L17.5 8H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.3"/>'
};
const ic = (name, cls = "", sw) => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"${sw ? ` style="stroke-width:${sw}"` : ""}>${ICON[name] || ""}</svg>`;
const WA = cls => `<svg class="i fill ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 018.413 3.488 11.82 11.82 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>`;
const LEAF = `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><defs><linearGradient id="leafHome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8CC81"/><stop offset="1" stop-color="#C7A24C"/></linearGradient></defs><path d="M24 40 L24 16" stroke="url(#leafHome)" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="24" cy="14" rx="4.6" ry="8" fill="url(#leafHome)"/><ellipse cx="17" cy="23" rx="4" ry="7" fill="url(#leafHome)" transform="rotate(-34 17 23)"/><ellipse cx="31" cy="23" rx="4" ry="7" fill="url(#leafHome)" transform="rotate(34 31 23)"/><ellipse cx="18" cy="32" rx="3.6" ry="6" fill="url(#leafHome)" transform="rotate(-34 18 32)"/><ellipse cx="30" cy="32" rx="3.6" ry="6" fill="url(#leafHome)" transform="rotate(34 30 32)"/></svg>`;
const wb = (size = 44) => `<span class="wb" style="width:${size}px;height:${size}px"><span style="font-size:${size * .4}px">KT</span></span>`;

/* ---------- Toasts ---------- */
function toast(msg, type = "success") {
  let box = $(".toasts"); if (!box) { box = document.createElement("div"); box.className = "toasts"; document.body.appendChild(box); }
  const t = document.createElement("div"); t.className = `toast ${type}`;
  const icon = type === "success" ? "CircleCheck" : type === "gold" ? "Sparkles" : "Info";
  t.innerHTML = `${ic(icon, "lead")}<span class="msg">${esc(msg)}</span>${ic("X", "x")}`;
  const quitar = () => { t.classList.add("out"); setTimeout(() => t.remove(), 250); };
  t.onclick = quitar; box.appendChild(t); setTimeout(quitar, 3200);
}

/* ---------- Cuenta / acceso por correo de compra ---------- */
const accesoActivo = () => !!CONFIG.ACCESS_URL;
// 22/12 (Max): acceso libre, sin correo. Lo que se vende en el post-compra (principal, Dieta, Noche) queda abierto para todos.
const ABIERTOS = [CONFIG.PRODUCTO_BASE, CONFIG.PRODUCTO_DIETA, CONFIG.PRODUCTO_NOCHE];
function tiene(producto) {
  if (ABIERTOS.includes(producto)) return true;
  if (!accesoActivo()) {   // modo de prueba: se simula desde Mi cuenta
    if (producto === CONFIG.PRODUCTO_BASE) return true;
    if (producto === CONFIG.PRODUCTO_DIETA) return state.pruebaDieta === true;
    if (producto === CONFIG.PRODUCTO_NOCHE) return state.pruebaNoche === true;
    return state.pruebaPremium === true;
  }
  return !!(state.cuenta && (state.cuenta.productos || []).includes(producto));
}
const esPremium = () => tiene(CONFIG.PRODUCTO_CLUB);
async function consultarAcceso(email) {
  // Apps Script tarda entre 3 y 6 s y a veces un pedido se cuelga o devuelve una página de error.
  // En vez de esperar a que falle para reintentar, lanzamos hasta 3 pedidos escalonados (0 s, 3 s, 6 s)
  // y nos quedamos con el primero que responde bien. Tope total: 20 s.
  const base = CONFIG.ACCESS_URL + (CONFIG.ACCESS_URL.includes("?") ? "&" : "?") + "e=" + encodeURIComponent(email);
  const ctls = []; const timers = [];
  const pedir = (n) => new Promise((ok, mal) => {
    timers.push(setTimeout(async () => {
      const ctl = new AbortController(); ctls.push(ctl);
      try {
        const r = await fetch(base + "&t=" + Date.now() + "-" + n, { redirect: "follow", cache: "no-store", signal: ctl.signal });
        const j = JSON.parse(await r.text());
        if (j && typeof j.ok !== "undefined") ok(j); else mal(new Error("respuesta inesperada"));
      } catch (e) { mal(e); }
    }, n * 3000));
  });
  const tope = new Promise((_, mal) => timers.push(setTimeout(() => mal(new Error("tiempo agotado")), 20000)));
  try { return await Promise.race([Promise.any([pedir(0), pedir(1), pedir(2)]), tope]); }
  finally { timers.forEach(clearTimeout); ctls.forEach(c => { try { c.abort(); } catch (e) {} }); }
}
// Despierta a Apps Script mientras la persona escribe su correo (así el pedido real sale más rápido)
let precalentado = false;
function precalentarAcceso() {
  if (precalentado || !accesoActivo()) return; precalentado = true;
  try { fetch(CONFIG.ACCESS_URL + (CONFIG.ACCESS_URL.includes("?") ? "&" : "?") + "e=ping&t=" + Date.now(), { cache: "no-store" }).catch(() => {}); } catch (e) {}
}
function guardarCuenta(email, productos, verificado, fechaCompra) {
  const previa = state.cuenta || {};
  state.cuenta = { email, productos: productos || [], verificado: !!verificado, fecha: new Date().toISOString(),
                   inicio: fechaCompra || previa.inicio || new Date().toISOString() };
  save();
}
async function reverificarSilencioso() {
  const c = state.cuenta; if (!accesoActivo() || !c || !c.email) return;
  const hace = (Date.now() - new Date(c.fecha || 0).getTime()) / 60000;
  if (c.verificado && hace < 60 * 12) return;                      // verificada hace menos de 12 h
  try { const r = await consultarAcceso(c.email); if (r.ok && r.encontrado) { const antes = (c.productos || []).join(); guardarCuenta(c.email, r.productos, true, r.fecha); if (antes !== r.productos.join()) router(); } } catch (e) { /* sin red */ }
}
let acc = { email: "", estado: "form", msg: "", cargando: false };
const SPARKS = [{ top: "10%", left: "16%", s: 6, d: 0 }, { top: "16%", left: "82%", s: 4, d: .8 }, { top: "30%", left: "70%", s: 5, d: 1.6 }, { top: "26%", left: "30%", s: 3, d: .4 }, { top: "44%", left: "88%", s: 4, d: 2.2 }, { top: "52%", left: "10%", s: 5, d: 1.2 }, { top: "64%", left: "78%", s: 3, d: .6 }, { top: "8%", left: "50%", s: 4, d: 2.6 }];
function viewAcceso() {
  document.title = CONFIG.MARCA;
  render(`<div class="login">
    <div class="blob blob-a"></div><div class="blob blob-b"></div><div class="blob blob-c"></div>
    ${SPARKS.map(p => `<span class="spark" style="top:${p.top};left:${p.left};width:${p.s}px;height:${p.s}px;animation-delay:${p.d}s"></span>`).join("")}
    <div class="vignette"></div>
    <div class="login-inner">
      <div class="login-hero">
        <div class="logo-card-wrap"><div class="logo-card"><img src="assets/logo.jpg" alt="${esc(CONFIG.MARCA)}" draggable="false"></div></div>
        <p class="login-quote">Nisi sama.<br>Nema pritiska, samo smjernice.</p>
      </div>
      <div class="login-card">
        <h2>Dobro došla 💛</h2>
        <p class="lead">Prijavi se e-adresom koju si koristila pri kupnji. Nema lozinke: tvoja e-adresa je tvoj pristup.</p>
        <form id="f-acceso" style="margin-top:1.25rem" onsubmit="accBuscar(event)">
          <div class="field-row">${ic("Mail")}<input class="input-bare" id="f-email" type="email" inputmode="email" autocomplete="email" placeholder="E-pošta s kojom si kupila" value="${esc(acc.email)}" required></div>
          ${acc.estado === "error" ? `<div class="notice">${esc(acc.msg)}</div>` : ""}
          ${acc.estado === "ok" ? `<div class="notice ok">${esc(acc.msg)}</div>` : ""}
          <button class="btn gold lg full" type="submit" style="margin-top:1.25rem" ${acc.cargando ? "disabled" : ""}>${acc.cargando ? ic("LoaderCircle", "spin") + "Tražimo tvoju kupnju…" : "Prijavi se " + ic("ArrowRight")}</button>
          ${acc.cargando ? `<p id="acc-espera" class="login-help" style="margin-top:.75rem">Ovo traje nekoliko sekundi. Nemoj zatvoriti ni osvježiti stranicu.</p>` : ""}
        </form>
        <p class="login-help">${acc.estado === "error" ? `Jesi li kupila s drugom e-poštom? Pokušaj s njom. Ako je ne nađeš, piši nam i aktivirat ćemo ti pristup.` : `Upravo si kupila? Aktivacija može potrajati nekoliko minuta.`}</p>
      </div>
    </div>
  </div>`);
  if (!acc.cargando) setTimeout(() => $("#f-email")?.focus(), 400);
  precalentarAcceso();
}
window.accBuscar = async (ev) => {
  ev?.preventDefault();
  if (acc.cargando) return;                                       // ya hay una búsqueda en curso
  const email = ($("#f-email")?.value || "").trim().toLowerCase();
  if (!email.includes("@")) { toast("Prvo upiši svoju e-adresu.", "info"); return; }
  acc.email = email;
  const entrar = (msg, tipo) => { acc = { email: "", estado: "form", msg: "", cargando: false }; toast(msg, tipo); if (location.hash === "#/") router(); else location.hash = "#/"; };
  if (!accesoActivo()) { guardarCuenta(email, [CONFIG.PRODUCTO_BASE], false); entrar("Testni način: otvoren pristup 💛", "gold"); return; }
  acc.cargando = true; acc.estado = "form"; viewAcceso();
  const aviso = setTimeout(() => { const el = $("#acc-espera"); if (el) el.textContent = "Skoro smo gotovi: još uvijek tražimo tvoju kupnju. Nemoj zatvoriti stranicu."; }, 7000);
  try {
    const r = await consultarAcceso(email);
    clearTimeout(aviso); acc.cargando = false;
    if (r.ok && r.encontrado && r.productos.includes(CONFIG.PRODUCTO_BASE)) {
      guardarCuenta(email, r.productos, true, r.fecha);
      entrar("Pronašli smo tvoju kupnju! Dobro došla 💛"); return;
    }
    acc.estado = "error"; acc.msg = "Ne nalazimo nijednu kupnju s ovom e-adresom. Provjeri je li to ista ona koju si koristila za plaćanje.";
  } catch (e) { clearTimeout(aviso); acc.cargando = false; acc.estado = "error"; acc.msg = "Ovo traje dulje nego inače. Ponovno pritisni „Enter”: tvoja e-adresa je već upisana."; }
  viewAcceso();
};
window.accActualizar = async () => {
  const c = state.cuenta; if (!c?.email) { accSalir(); return; }
  if (!accesoActivo()) { toast("Testni način: nijedna tablica nije povezana.", "info"); return; }
  toast("Provjeravamo tvoje kupnje…", "info");
  try {
    const r = await consultarAcceso(c.email);
    if (r.ok && r.encontrado) { const antes = (c.productos || []).join(); guardarCuenta(c.email, r.productos, true, r.fecha); toast(antes !== r.productos.join() ? "Sve je u redu! Tvoji pristupi su ažurirani 💛" : "Tvoje kupnje su ažurirane."); router(); }
    else toast("Na ovoj adresi još nije zabilježena nijedna kupnja.", "info");
  } catch (e) { toast("Povezivanje nije uspjelo. Pokušaj ponovno.", "info"); }
};
window.accSalir = () => { delete state.cuenta; delete state.pruebaPremium; delete state.pruebaDieta; delete state.pruebaNoche; save(); acc = { email: "", estado: "form", msg: "", cargando: false }; go("#/"); };

/* ---------- Día actual del recorrido ---------- */
function diaActual() {
  const inicio = state.cuenta?.inicio ? new Date(state.cuenta.inicio) : new Date();
  const d = Math.floor((Date.now() - inicio.getTime()) / 86400000) + 1;
  return Math.max(1, Math.min(CONFIG.DIAS_PLAN, d));
}

/* ---------- Materiales ---------- */
const REGALOS = [
  { titulo: "Biljni čajevi za osjećaj lakoće", desc: "Cjelovit recept za biljne čajeve", archivo: "regalos/suero-de-la-delgadez-tes.pdf" },
  { titulo: "20 laganih smoothieja", desc: "Praktični smoothieji za svaki dan", archivo: "regalos/20-licuados-adelgazantes.pdf" },
  { titulo: "20 recepata za lakše tijelo", desc: "Da bi se osjećala lakše i svježije", archivo: "regalos/20-recetas-detox.pdf" },
  { titulo: "40 deserata", desc: "Slastice koje su prijatelji tvog metabolizma", archivo: "regalos/40-postres-metabolismo.pdf" },
  { titulo: "Trikovi za brži početak", desc: "Kako bi napredak bio lakši", archivo: "regalos/tips-para-acelerar.pdf" }
];
const PROTOCOLOS = ["Jutro", "Večer", "Zabava", "Putovanje", "Gosti", "Bezvoljna i umorna", "Dostava", "Vikend", "PMS i ciklus", "Stres i nemir"]
  .map((t, i) => ({ titulo: t, archivo: `materiales/protocolos/protocolo-${pad2(i + 1)}.html` }));
const RECETAS = ["Voda s patlidžanom i limunom", "Smoothie s mrkvom i đumbirom", "Smoothie sa zelenom bananom i cimetom", "Sok od cikle i naranče", "Sok od lubenice i mente", "Voda s krastavcem i mentom", "Sok od ananasa i kurkume", "Sok od tamnog grožđa i cimeta", "Sok od jagoda i chia sjemenki", "Limunada s đumbirom i mentom", "Smoothie s papajom i lanenim sjemenkama", "Smoothie s ciklom i jabukom", "Smoothie s marakujom i zobi", "Sok od mrkve i naranče"]
  .map((t, i) => ({ titulo: t, archivo: `materiales/recetas/receta-${pad2(i + 1)}.html` }));
const RITUALES = ["Pokreni cirkulaciju", "Osjećaj se manje naduto", "Ublaži bolove", "Pokreni probavu", "Osjećaj se lakše"]
  .map((t, i) => ({ titulo: t, archivo: `materiales/rituales/ritual-${pad2(i + 1)}.html` }));

/* ---------- La Dieta Anti-Insulina (OTO 1): módulo para quien la compró ---------- */
const DIETA = {
  nombre: "Plan prehrane bez skokova", sub: "21 dan ručkova i večera",
  semanas: { 1: "1. tjedan · Resetiranje", 2: "2. tjedan · Aktivacija", 3: "3. tjedan · Učvršćivanje" },
  materiales: [
    { titulo: "Redoslijed na tanjuru", sub: "Trik od 10 sekundi", icono: "Utensils", archivo: "dieta/regla.html" },
    { titulo: "Tjedni popis za kupnju", sub: "3 tjedna + 15 zamjena", icono: "FileText", archivo: "dieta/compras.html" },
    { titulo: "Kartica za hitne slučajeve", sub: "Pizzerija, roštilj, gotova hrana, dostava", icono: "Umbrella", archivo: "dieta/emergencia.html" },
    { titulo: "7 jela u 10 minuta", sub: "Za dane kad dođeš kući potpuno iscrpljena", icono: "Sparkles", archivo: "dieta/rapidos.html" }
  ]
};
const tieneDieta = () => tiene(CONFIG.PRODUCTO_DIETA);
window.abrirDietaDia = d => abrirHtml(`dieta/dia-${pad2(d)}.html`, `Dan ${d} · Moj tanjur`);
window.abrirDietaMat = i => { const m = DIETA.materiales[i]; abrirHtml(m.archivo, m.titulo); };

/* ---------- Visor de páginas HTML (días, protocolos, recetas, rituales, evolución) ---------- */
let visor = null;
window.abrirHtml = (src, titulo) => {
  cerrarHtml(true);
  const el = document.createElement("div"); el.className = "viewer";
  el.innerHTML = `<header><button class="vback" onclick="cerrarHtml()" aria-label="Natrag">${ic("ChevronLeft")}</button><p class="vtitle truncate">${esc(titulo)}</p><button class="vprint" onclick="imprimirHtml()" aria-label="Ispiši ili spremi kao PDF">${ic("Printer")} Ispiši</button></header><iframe src="${esc(src)}" title="${esc(titulo)}"></iframe>`;
  document.body.appendChild(el); document.body.style.overflow = "hidden"; visor = el;
  history.pushState({ overlay: true }, "");
  const fr = el.querySelector("iframe");
  fr.onload = () => {
    try {
      const w = fr.contentWindow, d = fr.contentDocument; if (!w || !d) return;
      // Las páginas llaman a sendPrompt('Volver' | 'Regalos' | 'Club' | 'Evolución' | 'Dra.')
      w.sendPrompt = (txt) => {
        const c = (txt || "").toLowerCase();
        if (c.includes("volver") || c.includes("voltar") || c.includes("vissza") || c.includes("retour") || c.includes("tilbake") || c.includes("natrag")) return cerrarHtml();
        if (c.includes("regalo") || c.includes("presente") || c.includes("ajándék") || c.includes("cadeau") || c.includes("gave")) { cerrarHtml(); go("#/regalos"); return; }
        if (c.includes("club") || c.includes("premium") || c.includes("klub")) { cerrarHtml(); go("#/club"); return; }
        if (c.includes("evoluci") || c.includes("fejlőd") || c.includes("évolution") || c.includes("evolution") || c.includes("utvikling")) { cerrarHtml(); setTimeout(abrirEvolucion, 50); return; }
        if (c.includes("dra") || c.includes("whatsapp") || c.includes("doktor") || c.includes("docteur")) { cerrarHtml(); abrirWhatsApp(); return; }
        if (c.includes("regla") || c.includes("szabály") || c.includes("tányérsorrend") || c.includes("règle") || c.includes("regle") || c.includes("ordre de l") || c.includes("regel")) { cerrarHtml(true); setTimeout(() => abrirDietaMat(0), 30); return; }
        if (c.includes("compra") || c.includes("bevásárl") || c.includes("courses") || c.includes("handle")) { cerrarHtml(true); setTimeout(() => abrirDietaMat(1), 30); return; }
        if (c.includes("emergencia") || c.includes("vészhelyzet") || c.includes("urgence") || c.includes("krise")) { cerrarHtml(true); setTimeout(() => abrirDietaMat(2), 30); return; }
        if (c.includes("rápido") || c.includes("rapido") || c.includes("10 perc") || c.includes("rapide") || c.includes("10 minutes") || c.includes("rask")) { cerrarHtml(true); setTimeout(() => abrirDietaMat(3), 30); return; }
        if (c.includes("dieta") || c.includes("étrend") || c.includes("plan repas") || c.includes("måltidsplan")) { cerrarHtml(); go("#/dieta"); return; }
      };
      const st = d.createElement("style");
      st.textContent = `.topbar,.backlink{display:none!important}.screen{min-height:auto!important}.body{padding-top:14px!important}
        @media print{html,body{height:auto!important;background:#fff!important}body{display:block!important}.screen{min-height:auto!important;box-shadow:none!important;background:#fff!important;max-width:none!important}
        .topbar,.backlink,.share-btn,.tag-reg{display:none!important}*{animation:none!important;transition:none!important;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
        .acc,.day,.gift-card,.summary,.day-row,.seg,.acc-head{opacity:1!important;transform:none!important}.acc-body{max-height:none!important;overflow:visible!important}.acc .chev{display:none!important}}`;
      d.head.appendChild(st);
    } catch (e) { /* distinto origen */ }
  };
};
window.cerrarHtml = (silencioso) => {
  if (!visor) return; visor.remove(); visor = null; document.body.style.overflow = "";
  if (!silencioso && history.state && history.state.overlay) history.back();
};
window.imprimirHtml = () => {
  const fr = visor?.querySelector("iframe"); const w = fr?.contentWindow;
  if (!w) return window.print();
  try { fr.contentDocument?.querySelectorAll(".acc").forEach(a => a.classList.add("open")); w.focus(); w.print(); } catch (e) { window.print(); }
};
window.addEventListener("popstate", () => { if (visor) cerrarHtml(true); if (hoja) cerrarHoja(true); });
window.abrirEvolucion = () => abrirHtml("evolucion.html", "Moj napredak");
// El botón de la Doctora abre el chat de la app (#/doctora). Si algún día se conecta el número de Meta,
// poner CONFIG.WHATSAPP_REAL = true y el botón vuelve a abrir WhatsApp de verdad.
window.abrirWhatsApp = () => {
  if (!esPremium()) { go("#/club"); return; }
  if (CONFIG.WHATSAPP_REAL && CONFIG.WHATSAPP) { window.open(`https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent(CONFIG.WHATSAPP_TEXTO)}`, "_blank", "noopener"); return; }
  go("#/doctora");
};


/* Respuestas armadas de la Doctora (sin IA ni costo por uso) */
function respuestaDoctora(txt) {
  const t = (txt || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const dia = diaActual();
  const R = [
    [/dulce|antojo|chocolate|postre|azucar|golosina|edes|csoki|sutemeny|desszert|nassol|sovarg|cukor|sucre|sucré|fringale|gateau|dessert|bonbon|grignot|søtt|søtsug|sjokolade|sukker|godteri|kake/, "Želja za slatkim znači da tvoj inzulin vapi za brzim šećerom 🍫 Pokušaj ovo: popij svoj smoothie iz Trika, pričekaj 15 minuta i pojedi nešto bogato proteinima (jaje, malo običnog jogurta ili šaku orašastih plodova). Ako i dalje želiš nešto slatko, odaberi jedan od 40 deserata u Mojim darovima: osmišljeni su tako da ne izazivaju skok inzulina. Ti to možeš! 💛"],
    [/hinchad|inflamad|panza dura|gases|digest|retencion|retengo|puffad|felfuv|felfuj|gazos|emeszt|vizvisszatart|gonfl|ballonn|ventre|retention|oppblåst|hard mage|luft|fordøyelse|vann i kroppen|hovne/, "Nadutost često postaje puno bolja već prvih dana ako si dosljedna 💧 Danas: popij smoothie na prazan želudac, dodaj 2 litre vode, izbjegavaj bijelo brašno i gazirana pića te isprobaj ritual „Manje naduta” pod Resursi. Ako se navečer osjećaš teško, večernji biljni čaj jako pomaže."],
    [/cumple|fiesta|asado|salida|restaurant|evento|casamiento|reunion|szulinap|buli|parti|lakodalom|eskuvo|etterem|vendeg|unnep|karacsony|grill|anniversaire|fete|soiree|mariage|resto|repas de famille|noel|apero|barbecue|bursdag|fest|selskap|bryllup|julebord|jul|middag/, "Uživaj bez grižnje savjesti! 🎉 Tri ključa: 1) popij smoothie prije nego što kreneš, 2) uvijek počni sa salatom ili mesom, a kruh i desert ostavi za kraj, 3) sljedeći dan vrati se svojoj uobičajenoj rutini bez kompenziranja. Pod Resursi pronaći ćeš protokol „Zabava” sa svime korak po korak."],
    [/no baje|no bajo|estancad|no adelgaz|igual peso|mismo peso|no funciona|nem fogy|nem megy le|ugyanannyi|megallt|nem mukodik|nem mozdul|stagn|bloque|rien ne bouge|marche pas|fonctionne pas|pas perdu|går ikke ned|står stille|samme vekt|funker ikke|virker ikke/, "Vrlo je uobičajeno stagnirati nekoliko dana: tijelo se prilagođava prije nego što ponovno otpusti 💪 Idemo provjeriti: piješ li smoothie svaki dan u isto vrijeme? Spavaš li barem 7 sati? Pratiš li redoslijed na tanjuru (povrće → proteini → ugljikohidrati)? Osloni se i na opseg struka i svoju odjeću, a ne samo na vagu: često se to prvo primijeti na trapericama."],
    [/que (truco|mezcla|tomo)|cual tomo|receta|preparo|licuado|ingrediente|recept|turmix|mit igyak|melyik|hozzavalo|recette|smoothie|astuce|quel|ingredient|prepar|hvilket triks|hvilken blanding|hva skal jeg drikke|oppskrift|hva lager jeg|ingrediens/, "Za danas (dan " + dia + ") preporučujem uobičajeni smoothie iz Trika na prazan želudac i recept iz Resursi → Recepti sredinom poslijepodneva 🥤 Ako ti dosadi, možeš zamijeniti vodom s krastavcem i metvicom, sokom od ananasa i kurkume ili smoothiejem s papajom i lanenim sjemenkama."],
    [/hambre|ansiedad|ansiosa|picoteo|como mucho|ehes|eheseg|szorong|falatoz|sokat eszem|farkaseh|faim|anxi|stress|je mange trop|craque|sulten|sult|stressa|småspising|spiser for mye|ulvehunger/, "Kada si jako gladna, gotovo uvijek nedostaje proteina ili sna 😊 Dodaj proteine u svaki obrok, pij vodu prije jela i ne preskači ručak. Ako se navečer javi želja za grickanjem, protokol „Stres i nemir” pod Resursi će ti pomoći."],
    [/dormir|sueno|insomnio|cansad|energia|fiaca|pereza|alvas|aludni|alszom|almatlan|faradt|lusta|dormir|sommeil|insomni|fatigu|energie|flemme|sove|søvn|søvnløs|trøtt|slapp|giddesløs/, "Odmor je apsolutno ključan da bi se inzulin snizio 🌙 Pokušaj večerati 2 sata prije spavanja, ugasi ekrane 20 minuta prije i popij umirujući biljni čaj. Ako ti nedostaje energije tijekom dana, pogledaj protokol „Bezvoljna i umorna” pod Resursi."],
    [/medic|pastilla|diabet|presion|embaraz|lactanc|tiroides|enfermedad|gyogyszer|tabletta|cukorbeteg|vernyomas|terhes|szoptat|pajzsmirigy|betegseg|orvos|medicament|traitement|diabete|tension|enceinte|allait|thyroide|maladie|medecin|medisin|lijek|tablet|dijabet|secerna|tlak|trudn|doji|stitnj|bolest|lijecnik|pille|blodtrykk|gravid|ammer|stoffskifte|sykdom|lege/, "O ovome svakako moraš razgovarati sa svojim liječnikom 🩺 Ja ti pomažem s rutinom i navikama, ali ne zamjenjujem liječnički pregled. Nikada ne smiješ mijenjati lijekove bez razgovora sa svojim liječnikom."],
    [/hola|buen dia|buenas|como estas|szia|sziasztok|hello|jo reggelt|jo napot|hogy vagy|bonjour|salut|coucou|bonsoir|ca va|hei|hallo|god morgen|god dag|hvordan går det|heisann/, "Bok! 💛 Tako mi je drago čuti te. Danas si na danu " + dia + " od 21. Reci mi: kako si se jučer osjećala sa smoothiejem i svojim obrocima?"],
    [/gracias|genial|buenisimo|perfecto|joya|koszi|koszonom|szuper|tokeletes|klassz|merci|super|genial|parfait|takk|supert|kjempebra|perfekt|nydelig/, "Nema na čemu! 💛 Samo tako nastavi, odlično ti ide. Ovdje sam kad god me trebaš."]
  ];
  for (const [re, r] of R) if (re.test(t)) return r;
  return "Slušam te 💛 Kako bih ti mogla bolje pomoći, reci mi malo više: na kojem si danu u rutini i što ti je trenutno najteže (želja za slatkim, glad, nadutost, planiranje obroka)? U međuvremenu, zapamti: smoothie na prazan želudac, redoslijed na tanjuru i 2 litre vode. Dan po dan!";
}
/* ---------- Chat con la Doctora del Truco (aspecto de WhatsApp, responde con IA) ---------- */
const CHAT_MAX = 120;                       // mensajes que se guardan en el teléfono
let chatEnviando = false;
const horaCorta = t => new Date(t).toLocaleTimeString("hr-HR", { hour: "2-digit", minute: "2-digit" });
const textoChat = s => esc(s).replace(/\n/g, "<br>");
function chatMensajes() {
  if (!Array.isArray(state.chatDoctora) || !state.chatDoctora.length) {
    const nombre = ((state.cuenta && state.cuenta.email) || "").split("@")[0].split(/[._\-+\d]/)[0];
    const n = nombre ? nombre.charAt(0).toUpperCase() + nombre.slice(1) : "";
    state.chatDoctora = [{ rol: "doctora", texto: `Bok${n ? " " + n : ""} 💛 Ja sam Claudijina asistentica. Ovdje sam cijeli dan kako bih te podržala kroz tvoj 21 dan.\n\nReci mi, na kojem si danu u rutini i kako ti danas mogu pomoći?`, t: Date.now(), bienvenida: true }];
    save();
  }
  return state.chatDoctora;
}
const SUGERENCIAS = ["Imam želju za slatkim 🍫", "Koji smoothie trebam danas popiti?", "Osjećam se naduto", "Idem na rođendan", "Ništa se nije dogodilo ovaj tjedan"];
function burbuja(m) {
  const yo = m.rol === "usuaria";
  return `<div class="wa-row ${yo ? "yo" : "ella"}"><div class="wa-msg ${m.error ? "err" : ""}"><span class="txt">${textoChat(m.texto)}</span><span class="meta">${horaCorta(m.t)}${yo ? ` <svg class="ticks" viewBox="0 0 16 11"><path d="M11.07.65 4.6 7.12 1.93 4.45.5 5.88l4.1 4.1L12.5 2.07zM15.5 2.07 14.07.65 7.6 7.12l-.9-.9-1.43 1.43 2.33 2.33z" fill="currentColor"/></svg>` : ""}</span></div></div>`;
}
function viewDoctora() {
  if (!esPremium()) { location.replace("#/club"); return; }
  document.title = CONFIG.DRA;
  const msgs = chatMensajes();
  const soloBienvenida = msgs.length === 1;
  render(`<div class="wa-screen">
    <header class="wa-top">
      <button class="wa-back" onclick="go('#/')" aria-label="Natrag">${ic("ChevronLeft")}</button>
      <img class="wa-av" src="assets/doctora.jpg" alt="">
      <div class="wa-who"><p class="n">${esc(CONFIG.DRA)}</p><p class="s" id="wa-estado">na mreži</p></div>
    </header>
    <div class="wa-body" id="wa-body">
      <div class="wa-day"><span>DANAS</span></div>
      <div class="wa-cifrado">🔒 Poruke su privatne. Savjetnica je Claudijina asistentica, obučena u njezinoj metodi. Ona ne zamjenjuje tvog liječnika.</div>
      ${msgs.map(burbuja).join("")}
      <div class="wa-row ella" id="wa-typing" hidden><div class="wa-msg typing"><i></i><i></i><i></i></div></div>
    </div>
    ${soloBienvenida ? `<div class="wa-sug" id="wa-sug">${SUGERENCIAS.map(x => `<button onclick="chatSugerencia(this)">${esc(x)}</button>`).join("")}</div>` : ""}
    <form class="wa-bar" onsubmit="chatEnviar(event)">
      <textarea id="wa-input" rows="1" placeholder="Poruka" oninput="chatAutoAlto(this)" onkeydown="if(event.key==='Enter'&&!event.shiftKey&&window.innerWidth>700){event.preventDefault();chatEnviar(event)}"></textarea>
      <button class="wa-send" type="submit" aria-label="Pošalji"><svg viewBox="0 0 24 24"><path d="M1.1 21.8 23 12 1.1 2.2 1 9.8l15.7 2.2L1 14.2z" fill="currentColor"/></svg></button>
    </form>
  </div>`);
  chatAbajo();
}
function chatAbajo() { const b = $("#wa-body"); if (b) b.scrollTop = b.scrollHeight; }
window.chatAutoAlto = el => { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 120) + "px"; };
window.chatSugerencia = btn => { const i = $("#wa-input"); i.value = btn.textContent.replace(/\s*[🍫]\s*$/u, "").trim(); chatEnviar(); };
window.chatEnviar = async (ev) => {
  ev?.preventDefault();
  const input = $("#wa-input"); const texto = (input?.value || "").trim();
  if (!texto || chatEnviando) return;
  chatEnviando = true; input.value = ""; chatAutoAlto(input); $("#wa-sug")?.remove();
  const msgs = chatMensajes();
  const historial = msgs.filter(m => !m.error && !m.bienvenida).slice(-14).map(m => ({ rol: m.rol, texto: m.texto }));
  const mio = { rol: "usuaria", texto, t: Date.now() };
  msgs.push(mio); save();
  const typing = $("#wa-typing"); typing.insertAdjacentHTML("beforebegin", burbuja(mio));
  setTimeout(() => { typing.hidden = false; const e = $("#wa-estado"); if (e) e.textContent = "piše…"; chatAbajo(); }, 600);
  chatAbajo();
  let resp;
  await new Promise(r => setTimeout(r, 1400 + Math.random() * 1200));
  resp = { rol: "doctora", texto: respuestaDoctora(texto, historial), t: Date.now() };
  if (!resp) { resp = { rol: "doctora", texto: "Veza je prekinuta 😕 Pošalji svoju poruku ponovno za minutu.", t: Date.now(), error: true }; if (input && !input.value) input.value = texto; }
  msgs.push(resp); state.chatDoctora = msgs.slice(-CHAT_MAX); save();
  typing.hidden = true; const e = $("#wa-estado"); if (e) e.textContent = "na mreži";
  typing.insertAdjacentHTML("beforebegin", burbuja(resp)); chatAbajo();
  chatEnviando = false;
};

/* ---------- Hoja inferior (bottom sheet) ---------- */
let hoja = null;
function abrirHoja(html, titulo) {
  cerrarHoja(true);
  const el = document.createElement("div"); el.className = "sheet-wrap";
  el.innerHTML = `<div class="sheet-bg" onclick="cerrarHoja()"></div><div class="sheet"><div class="handle"></div><div class="head">${titulo ? `<h2 class="truncate">${esc(titulo)}</h2>` : "<span></span>"}<button class="close" onclick="cerrarHoja()" aria-label="Zatvori">${ic("X")}</button></div><div class="content">${html}</div></div>`;
  document.body.appendChild(el); document.body.style.overflow = "hidden"; hoja = el; history.pushState({ overlay: true }, "");
}
window.cerrarHoja = (silencioso) => { if (!hoja) return; hoja.remove(); hoja = null; document.body.style.overflow = ""; if (!silencioso && history.state && history.state.overlay) history.back(); };

/* ---------- Cabeceras ---------- */
function topbarJornada() {
  const premium = esPremium();
  const derecha = premium
    ? `<button class="action" onclick="abrirWhatsApp()"><span class="ic">${WA("")}</span><span>${esc(CONFIG.DRA)}</span></button>
       <button class="action" onclick="abrirEvolucion()"><span class="ic">${ic("Camera", "", 1.8)}</span><span>Moj napredak</span></button>
       <button class="action" onclick="go('#/regalos')"><span class="ic">${ic("Gift", "", 1.8)}</span><span>Darovi</span></button>`
    : `<button class="chip-gift" onclick="go('#/regalos')">${ic("Gift")}<span>Darovi</span></button>
       ${CONFIG.CLUB_URL ? `<button class="chip-banner" onclick="go('#/club')">${WA("wa")}<span class="t truncate">${esc(CONFIG.DRA)} na WhatsAppu</span><span class="go">${ic("ChevronRight")}</span></button>` : ""}`;
  return `<header class="topbar"><div class="row"><button class="logo-btn" onclick="go('#/')" aria-label="Natrag na početnu">${wb(44)}</button>${derecha}</div></header>`;
}
const topbarSimple = (titulo, back = "history.back()") => `<header class="topbar simple"><div class="row"><button class="back-btn" onclick="${back}" aria-label="Natrag">${ic("ChevronLeft")}</button><h1 class="truncate">${esc(titulo)}</h1></div></header>`;
const brand = compact => `<div class="brand ${compact ? "compact" : ""}">${wb(compact ? 52 : 74)}<p class="word">KLUB<em>·</em>TRIKA</p><div class="divider"><i></i><span>✦</span><i></i></div></div>`;

/* ---------- INICIO ---------- */
function viewHome() {
  const premium = esPremium();
  const cuerpo = premium
    ? `<div class="premium-home">
        <div class="crown">${ic("Crown")}</div>
        <p class="pre">Ti si dio</p>
        <h1>Premium kluba</h1>
        <p>I imaš pristup <b>${esc(CONFIG.DRA)} na svom WhatsAppu</b>.</p>
        <button class="btn-club" onclick="go('#/jornada')">${ic("Crown", "", 1.8)}<span>Otvori moj klub</span>${ic("ChevronRight", "", 2.2)}</button>
      </div>
      <div style="margin-top:1.25rem">${dietaCard()}${nocheCard()}${extrasCards()}</div>`
    : `<p class="eyebrow">Moji pristupi</p>
      <button class="access-card" onclick="go('#/jornada')"><span class="ic">${LEAF}</span><span class="mid"><span class="t">${esc(CONFIG.PROGRAMA)}</span><span class="s">Moja rutina</span></span>${ic("ChevronRight", "chev")}</button>
      ${dietaCard()}${nocheCard()}${extrasCards()}
      ${CONFIG.CLUB_URL ? `<button class="gold-card" onclick="go('#/club')">
        <span class="wa">${WA("")}</span>
        <span class="pre">Imaj</span>
        <span class="big">${esc(CONFIG.DRA)} na svom WhatsAppu</span>
        <span class="divider"><i></i><span>✦</span><i></i></span>
        <span class="txt">${esc(CONFIG.PROGRAMA)} ti pokazuje put; ${esc(CONFIG.DRA)} ga prolazi s tobom na WhatsAppu.</span>
        <span class="go">${ic("ChevronRight")}</span>
      </button>` : ""}`;
  render(`<div class="screen home">
    <button class="settings" onclick="go('#/perfil')" aria-label="Moj račun">${ic("Settings")}</button>
    ${brand(premium)}
    ${cardInstalar()}
    ${cuerpo}
  </div>`);
}

const dietaCard = () => tieneDieta()
  ? `<button class="access-card dieta" onclick="go('#/dieta')"><span class="ic">${ic("Utensils")}</span><span class="mid"><span class="t">${esc(DIETA.nombre)}</span><span class="s">${esc(DIETA.sub)} · Dan ${diaActual()}</span></span>${ic("ChevronRight", "chev")}</button>`
  : bumpVisible() ? `<button class="access-card locked" onclick="abrirBump()"><span class="ic">${ic("Lock")}</span><span class="mid"><span class="t">${esc(DIETA.nombre)}</span><span class="s">${esc(DIETA.sub)} · ${esc(CONFIG.BUMP.precio)}</span></span>${ic("ChevronRight", "chev")}</button>` : "";

/* ---------- JORNADA (21 días) ---------- */
function viewJornada() {
  const premium = esPremium(); const hoy = diaActual(); const hechos = hoy - 1; const pct = Math.round(hechos / CONFIG.DIAS_PLAN * 100);
  const dias = Array.from({ length: CONFIG.DIAS_PLAN }, (_, i) => i + 1).map(d => {
    const done = d < hoy, today = d === hoy;
    return `<button class="day ${done ? "done" : ""} ${today ? "today" : ""}" onclick="abrirDia(${d})">${today ? `<span class="hoy">Danas</span>` : ""}<span class="l">dan</span><span class="n">${d}</span>${done ? `<span class="chk">${ic("Check")}</span>` : ""}</button>`;
  }).join("");
  const B = CONFIG.BUMP; const bump = bumpVisible() ? `<div style="margin-bottom:1.5rem"><button class="bump-card" onclick="abrirBump()"><span class="ic">${ic(B.icono || "Salad")}</span><span class="mid"><p class="t">${esc(B.titulo)}</p><p class="s">${esc(B.sub)} · ${esc(B.precio)}</p></span>${ic("ChevronRight", "chev")}</button></div>` : "";
  render(`<div class="screen">
    ${topbarJornada()}
    <div class="jornada-body">
      <div class="jornada-head">
        <p class="pre">Tvoje putovanje</p>
        <h1>21 dan za tvoj rezultat</h1>
        <div class="progress"><div class="track"><i class="fill" style="width:${pct}%"></i></div><span class="n">${hechos} / ${CONFIG.DIAS_PLAN}</span></div>
      </div>
      ${bump}
      ${tieneDieta() ? `<button class="plato-hoy" onclick="abrirDietaDia(${hoy})"><span class="ic">${ic("Utensils")}</span><span class="mid"><p class="t">Današnji tanjur · Dan ${hoy}</p><p class="s">${esc(platoDe(hoy))}</p></span>${ic("ChevronRight", "chev")}</button>` : ""}
      <div class="days">${dias}</div>
    </div>
  </div>`);
  bumpAutomatico();
}
window.abrirDia = d => abrirHtml(`dias/dia-${pad2(d)}${esPremium() ? "-premium" : ""}.html`, `Dan ${d}`);

/* Oferta interna (aparece sola algunas veces, como en la app original) */

/* Atribución de las compras hechas desde la app (igual que Noctra): el quiz guarda en este navegador
   los UTMs del anuncio (localStorage "truco_attr_ls", 30 días) y aquí se los pasamos al checkout.
   Si no hay datos guardados, la venta queda marcada como utm_source=app para verla agrupada en UTMify. */
const ATTR_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_adset", "utm_id", "fbclid", "gclid", "ttclid", "msclkid"];
function conAtrib(url) {
  try {
    const u = new URL(url, location.href);
    let st = {};
    try { const raw = JSON.parse(localStorage.getItem("truco_attr_ls") || "null"); if (raw && raw.t && Date.now() - raw.t < 30 * 864e5) st = raw.v || {}; } catch (e) {}
    const hayUtm = ATTR_KEYS.some((k) => st[k]);
    if (hayUtm) ATTR_KEYS.forEach((k) => { if (st[k] && !u.searchParams.has(k)) u.searchParams.set(k, st[k]); });
    else { if (!u.searchParams.has("utm_source")) u.searchParams.set("utm_source", "app"); if (!u.searchParams.has("utm_campaign")) u.searchParams.set("utm_campaign", "club"); }
    const ck = (n) => { const m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? decodeURIComponent(m[1]) : null; };
    const fbp = ck("_fbp"), fbc = ck("_fbc");
    if (fbp && !u.searchParams.has("fbp")) u.searchParams.set("fbp", fbp);
    if (fbc && !u.searchParams.has("fbc")) u.searchParams.set("fbc", fbc);
    return u.toString();
  } catch (e) { return url; }
}
const bumpVisible = () => { const B = CONFIG.BUMP; return !!(B.activo && B.url && !(B.producto && tiene(B.producto))); };
function bumpAutomatico() {
  if (!bumpVisible()) return; const B = CONFIG.BUMP;
  const s = state.bump || { aperturas: 0, veces: 0, ultima: 0, cerrada: false };
  s.aperturas += 1;
  const puede = !s.cerrada && s.veces < B.veces_max && (Date.now() - s.ultima) > B.cada_horas * 3600000 && s.aperturas >= B.aparece_desde_apertura;
  if (puede) { s.veces += 1; s.ultima = Date.now(); setTimeout(abrirBump, 600); }
  state.bump = s; save();
}
window.abrirBump = () => {
  const B = CONFIG.BUMP;
  abrirHoja(`<div class="bump-hero"><span class="ic">${ic(B.icono || "Salad")}</span><p class="pre">Ekskluzivna ponuda za tebe</p><h2>${esc(B.nombre)}</h2><p>${esc(B.lead)}</p></div>
    <div class="bump-list">${B.incluye.map(i => `<div class="row">${ic("Check")}<p>${esc(i)}</p></div>`).join("")}</div>
    <div class="bump-price"><p class="l">Jednokratno plaćanje</p><p class="p">${esc(B.precio)}</p></div>
    <button class="btn gold lg full" style="margin-top:1rem" onclick="irBump()">${esc(B.cta || ("Želim: " + B.nombre + " – " + B.precio))}</button>
    <button class="bump-no" onclick="cerrarHoja()">Ne sada</button><div style="height:.5rem"></div>`);
};
window.irBump = () => {
  state.bump = { ...(state.bump || {}), cerrada: true }; save();
  const u = CONFIG.BUMP.url; const email = state.cuenta?.email ? (u.includes("?") ? "&" : "?") + "e=" + encodeURIComponent(state.cuenta.email) : "";
  window.open(conAtrib(u + email), "_blank", "noopener,noreferrer"); cerrarHoja();
};

/* ---------- DIETA (#/dieta) ---------- */
const PLATOS = window.DIETA_PLATOS || {};   // {n: "Almuerzo · Cena"} lo llena dieta-platos.js
const platoDe = d => PLATOS[d] || "Ručak i večera prema redoslijedu na tanjuru";
function viewDieta() {
  if (!tieneDieta()) { go("#/"); return; }
  const hoy = diaActual(); const hechos = hoy - 1; const pct = Math.round(hechos / CONFIG.DIAS_PLAN * 100);
  const dias = Array.from({ length: CONFIG.DIAS_PLAN }, (_, i) => i + 1).map(d => {
    const done = d < hoy, today = d === hoy;
    return `<button class="day ${done ? "done" : ""} ${today ? "today" : ""}" onclick="abrirDietaDia(${d})">${today ? `<span class="hoy">Danas</span>` : ""}<span class="l">dan</span><span class="n">${d}</span>${done ? `<span class="chk">${ic("Check")}</span>` : ""}</button>`;
  }).join("");
  const mats = DIETA.materiales.map((m, i) => `<button class="list-row" onclick="abrirDietaMat(${i})">${ic(m.icono, "lead")}<span class="t">${esc(m.titulo)}<small>${esc(m.sub)}</small></span>${ic("ChevronRight", "chev")}</button>`).join("");
  render(`<div class="screen">
    ${topbarSimple(DIETA.nombre, "go('#/')")}
    <div class="jornada-body">
      <div class="jornada-head">
        <p class="pre">${esc(DIETA.semanas[hoy <= 7 ? 1 : hoy <= 14 ? 2 : 3])}</p>
        <h1>Tvoj 21 dan s ručkom i večerom</h1>
        <div class="progress"><div class="track"><i class="fill" style="width:${pct}%"></i></div><span class="n">${hechos} / ${CONFIG.DIAS_PLAN}</span></div>
      </div>
      <div class="regla-box"><p class="t">Redoslijed na tanjuru</p><div class="r"><span><b>1</b>Povrće</span><i>›</i><span><b>2</b>Proteini</span><i>›</i><span><b>3</b>Ugljikohidrati</span></div></div>
      <button class="plato-hoy" onclick="abrirDietaDia(${hoy})"><span class="ic">${ic("Utensils")}</span><span class="mid"><p class="t">Današnji tanjur · Dan ${hoy}</p><p class="s">${esc(platoDe(hoy))}</p></span>${ic("ChevronRight", "chev")}</button>
      <div class="days">${dias}</div>
      <p class="sec-eyebrow" style="margin-top:1.5rem">Resursi</p>
      <div class="list-card">${mats}</div>
    </div>
  </div>`);
}

/* ---------- EL SECRETO DE LA NOCHE (#/noche) ---------- */
const NOCHE = window.NOCHE || { audios: [], infusiones: [], focos: [], semanas: [] };
const tieneNoche = () => tiene(CONFIG.PRODUCTO_NOCHE);
const nocheCard = () => tieneNoche()
  ? `<button class="access-card noche" onclick="go('#/noche')"><span class="ic">${LUNA}</span><span class="mid"><span class="t">${esc(NOCHE.nombre)}</span><span class="s">Večeras · noć ${diaActual()} od 21</span></span>${ic("ChevronRight", "chev")}</button>`
  : CONFIG.NOCHE_URL ? `<button class="access-card locked noche-lock" onclick="go('#/noche')"><span class="ic">${ic("Lock")}</span><span class="mid"><span class="t">${esc(NOCHE.nombre)}</span><span class="s">Spavaj bolje, osjećaj se lakše · ${esc(CONFIG.NOCHE_PRECIO)}</span></span>${ic("ChevronRight", "chev")}</button>` : "";
// 22/12 (Max): Antojos y Licuados (upsells post-compra) también en «Mis accesos»; abren su propia página.
const extrasCards = () => `<button class="access-card" onclick="location.href='antojos/'"><span class="ic" style="font-size:1.6rem">🍫</span><span class="mid"><span class="t">Slatko bez skokova</span><span class="s">30 recepata</span></span>${ic("ChevronRight", "chev")}</button><button class="access-card" onclick="location.href='licuados/'"><span class="ic" style="font-size:1.6rem">🥤</span><span class="mid"><span class="t">30 novih smoothieja</span><span class="s">Novi za svaki dan</span></span>${ic("ChevronRight", "chev")}</button>`;
const LUNA = `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>`;
const DIAS_SEMANA = ["Nedjelja", "Ponedjeljak", "Utorak", "Srijeda", "Četvrtak", "Petak", "Subota"];
function fechaNoche(n) { const ini = state.cuenta?.inicio ? new Date(state.cuenta.inicio) : new Date(); const d = new Date(ini.getTime()); d.setDate(d.getDate() + n - 1); return d; }
const infusionDe = n => NOCHE.infusiones.find(x => x.dia === DIAS_SEMANA[fechaNoche(n).getDay()]) || NOCHE.infusiones[0];
const audioDe = n => NOCHE.audios[(n - 1) % NOCHE.audios.length];
const nochesHechas = () => (state.noche && state.noche.hechas) || {};
window.marcarNoche = n => { state.noche = state.noche || { hechas: {} }; state.noche.hechas = state.noche.hechas || {}; if (state.noche.hechas[n]) delete state.noche.hechas[n]; else state.noche.hechas[n] = true; save(); viewNoche(location.hash.slice(8)); };
function nocheTop(titulo, atras) {
  return `<header class="noche-top"><button class="wa-back" onclick="${atras || "go('#/noche')"}" aria-label="Natrag">${ic("ChevronLeft")}</button><p class="t truncate">${esc(titulo)}</p></header>`;
}
function viewNoche(sub) {
  if (!tieneNoche()) { if (CONFIG.NOCHE_URL) nocheLanding(); else go("#/"); return; }
  document.title = NOCHE.nombre;
  const parte = (sub || "").split("/")[0];
  if (parte === "ritual") return nocheRitual();
  if (parte === "infusiones") return nocheInfusiones();
  if (parte === "audios") return nocheAudios();
  if (parte === "cena") return nocheCena();
  if (parte === "plan") return noche21();
  const n = diaActual(); const inf = infusionDe(n); const au = audioDe(n); const hecha = !!nochesHechas()[n];
  const mods = [
    ["ritual", "Clock", "Ritual od 20 minuta", "5 koraka prije spavanja"],
    ["infusiones", "Coffee", "7 biljnih čajeva za noć", "Jedan za svaki dan u tjednu"],
    ["audios", "Headphones", "7 audiozapisa za spavanje", "Pritisni play, zatvori oči"],
    ["cena", "Utensils", "Večera koja ti daje spavati", "Što jesti za večeru i kada"],
    ["plan", "CalendarDays", "Plan za 21 noć", "Jedna noć za svaki dan tvog programa"]
  ];
  render(`<div class="screen noche-screen">
    ${nocheTop(NOCHE.nombre, "go('#/')")}
    <div class="noche-body">
      <div class="noche-hero"><span class="moon">${LUNA}</span><p class="pre">${esc(NOCHE.semanas[n <= 7 ? 0 : n <= 14 ? 1 : 2] || "")}</p><h1>Večeras · Noć ${n}</h1><p class="foco">${esc(NOCHE.focos[n - 1] || "")}</p></div>
      <div class="tonight">
        <button class="tn-row" onclick="go('#/noche/infusiones')"><span class="emo">${inf.emoji}</span><span class="mid"><span class="l">Današnji biljni čaj · ${esc(inf.dia)}</span><span class="v">${esc(inf.nombre)}</span></span>${ic("ChevronRight", "chev")}</button>
        <button class="tn-row" onclick="abrirAudio(${au.n})"><span class="emo">🎧</span><span class="mid"><span class="l">Večerašnji audiozapis</span><span class="v">${au.n} · ${esc(au.titulo)}</span></span>${ic("ChevronRight", "chev")}</button>
        <button class="tn-check ${hecha ? "on" : ""}" onclick="marcarNoche(${n})">${hecha ? ic("CircleCheck") + " Večeras sam napravila svoju rutinu" : "Označi: večeras sam napravila svoju rutinu"}</button>
      </div>
      <p class="intro-noche">${esc(NOCHE.intro)}</p>
      <div class="list-card">${mods.map(m => `<button class="list-row" onclick="go('#/noche/${m[0]}')">${ic(m[1], "lead")}<span class="t">${esc(m[2])}<small>${esc(m[3])}</small></span>${ic("ChevronRight", "chev")}</button>`).join("")}</div>
    </div>
  </div>`);
}
/* ---------- Mini landing de venta de El Secreto de la Noche (para quien no lo compró) ---------- */
function nocheLanding() {
  document.title = NOCHE.nombre;
  const mods = [
    ["ritual", "Ritual od 20 minuta", "Ono što radiš prije spavanja, korak po korak, kako bi isključila kortizol. Bez ekrana, bez trošenja ijednog eura. I verzija od 10 minuta za one večeri kada si potpuno iscrpljena."],
    ["infusiones", "7 biljnih čajeva za noć", "Jedan za svaki dan u tjednu: lipa, kamilica i sporiš, matičnjak, pasiflora… Sve se može naći u dm-u, ništa skupo."],
    ["audios", "Audiozapisi za spavanje", "Kratki audiozapisi s Claudijinim glasom koje možeš slušati u krevetu kako bi smirila misli koje ti se vrte po glavi."],
    ["cena", "Večera koja ti daje spavati", "Što jesti za večeru i kada, kako te probava ne bi probudila u 3 ujutro. I što učiniti ako se ipak probudiš."],
    ["plan", "Plan za 21 noć", "Jedna noć za svaki dan tvog programa, kako bi tvoj san pratio smoothie od početka do kraja."]
  ];
  render(`<div class="screen noche-screen">
    ${nocheTop(NOCHE.nombre, "go('#/')")}
    <div class="noche-body nl">
      <p class="nl-kicker">Samo za one koje su već započele s Inzulinskim trikom</p>
      <h1 class="nl-h1">Danju radiš sve kako treba… <span>a noću to kvariš</span></h1>
      <p class="nl-lead">Ako se budiš naduta iako si dobro jela, ako se budiš u 3 ujutro s rojem misli, ili ako bi popodne mogla pojesti sve što ti se nađe na putu, problem nije u onome što jedeš. <b>Problem je u načinu na koji spavaš.</b></p>
      <div class="nl-img"><img src="assets/noche/portada.jpg" alt="Tajna noći u aplikaciji"></div>

      <h2 class="nl-h2">Što se događa dok spavaš</h2>
      <p class="nl-p">Tijekom dana, smoothie ti pomaže sniziti inzulin. Ali kada loše spavaš, tvoje tijelo luči <b>kortizol</b>. A kortizol daje signal jetri da otpusti šećer u krv.</p>
      <p class="nl-p">Rezultat: budiš se s <b>već visokim skokom inzulina prije nego što si uzela ijedan zalogaj</b>. To je kao da danju čistiš odvod, a noću ga ponovno začepiš. Svaki dan.</p>
      <div class="nl-dato"><b>Gotovo 20 %</b><span>: toliko tvoja osjetljivost na inzulin može pasti nakon <b>samo jedne</b> prekratke noći. Zamisli godine lošeg sna.</span></div>
      <div class="nl-msgs">
        <div class="nl-msg">„Radim sve kako treba, ali se i dalje budim naduta.”</div>
        <div class="nl-msg">„Spavam šest sati i budim se umornija nego kad sam legla.”</div>
      </div>
      <p class="nl-big">Nisu godine. Nije nedostatak snage volje. <span>Kortizol je.</span></p>
      <p class="nl-p">I to se rješava bez spavanja deset sati: isključivanjem kortizola u <b>zadnjih 20 minuta dana</b>. Kad kortizol padne, tijelo prelazi u način obnove: inzulin pada, tijelo troši svoje rezerve za energiju, a ti se budiš i osjećaš se <b>lakše</b>.</p>

      <h2 class="nl-h2">Ovo ćeš pronaći unutra</h2>
      ${mods.map((m, i) => `<div class="nl-mod"><img src="assets/noche/${m[0]}.jpg" alt=""><div class="mid"><p class="n">${i + 1}</p><p class="t">${esc(m[1])}</p><p class="d">${esc(m[2])}</p></div></div>`).join("")}
      <p class="nl-p" style="text-align:center">Sve se nalazi u ovoj aplikaciji, <b>uz tvoj program</b>. Aktiviraš je danas, a već večeras radiš svoj prvi ritual.</p>

      <div class="nl-precio">
        <p class="pre">Koliko vrijedi probuditi se bez nadutosti, s niskom razinom inzulina prije doručka?</p>
        <p class="ancla">Vrijednost: <s>${esc(CONFIG.NOCHE_ANCLA)}</s></p>
        <p class="hoy">Danas, u aplikaciji</p>
        <p class="precio">${esc(CONFIG.NOCHE_PRECIO)}</p>
        <p class="once">Jednokratno plaćanje · bez pretplate · tvoje zauvijek</p>
      </div>
      <div class="nl-gar">${ic("ShieldCheck")}<div><p class="t">Jamstvo od 30 dana</p><p class="d">Ako ne spavaš bolje i ne budiš se osjećajući se lakše, piši nam i vratit ćemo ti novac. Bez pitanja.</p></div></div>
      <ul class="nl-bullets">${["Trenutačan pristup, u ovoj istoj aplikaciji", "Prijavljuješ se istom e-poštom", "Bez opreme, s običnim sastojcima iz supermarketa"].map(b => `<li>${ic("Check")} ${esc(b)}</li>`).join("")}</ul>
      <p class="nl-final">Možeš nastaviti raditi sve ispravno danju i pokvariti to noću… ili se pobrinuti da <b>tvoje tijelo radi za tebe dok spavaš</b>.</p>
      <p class="nl-ya">Već si kupila? <button onclick="accActualizar()">Ažuriraj moje kupnje</button></p>
    </div>
    <div class="cta-bar"><button class="cta-gold" onclick="comprarNoche()">${LUNA}<span>DODAJEM TAJNU NOĆI U SVOJ PROGRAM · ${esc(CONFIG.NOCHE_PRECIO)}</span></button></div>
  </div>`);
}
window.comprarNoche = () => {
  const u = CONFIG.NOCHE_URL; if (!u) return;
  const email = state.cuenta?.email ? (u.includes("?") ? "&" : "?") + "e=" + encodeURIComponent(state.cuenta.email) : "";
  window.open(conAtrib(u + email), "_blank", "noopener");
};
function nocheRitual() {
  const R = NOCHE.ritual;
  render(`<div class="screen noche-screen">${nocheTop(R.titulo)}
    <div class="noche-body">
      <p class="lead-noche">${esc(R.bajada)}</p>
      <div class="cuando">${ic("Clock")} ${esc(R.cuando)}</div>
      ${R.pasos.map(p => `<div class="paso"><span class="num">${p.n}</span><div class="mid"><p class="t">${esc(p.titulo)} <small>${p.min} min</small></p><p class="d">${esc(p.texto)}</p><p class="tip">💡 ${esc(p.tip)}</p></div></div>`).join("")}
      <div class="corto"><p class="t">${esc(R.corto.titulo)}</p><p class="d">${esc(R.corto.texto)}</p><ol>${R.corto.pasos.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
    </div></div>`);
}
function nocheInfusiones() {
  const hoy = DIAS_SEMANA[new Date().getDay()];
  render(`<div class="screen noche-screen">${nocheTop("7 čajeva Tajne noći")}
    <div class="noche-body">
      <p class="lead-noche">Po jedan za svaki dan u tjednu. Sve se nalazi u trgovini zdrave hrane ili u supermarketu. Pije se mlako, bez šećera, 30 minuta prije spavanja.</p>
      ${NOCHE.infusiones.map(x => `<div class="infu ${x.dia === hoy ? "hoy" : ""}">
        <div class="head"><span class="emo">${x.emoji}</span><div><p class="dia">${esc(x.dia)}${x.dia === hoy ? ` <b>DANAS</b>` : ""}</p><p class="n">${esc(x.nombre)}</p></div></div>
        <p class="para">${esc(x.para)}</p>
        <p class="lbl">Sastojci</p><ul>${x.ingredientes.map(i => `<li>${esc(i)}</li>`).join("")}</ul>
        <p class="lbl">Priprema</p><p class="d">${esc(x.prep)}</p>
        <p class="warn">⚠️ ${esc(x.cuidado)}</p><p class="donde">🛒 ${esc(x.donde)}</p>
      </div>`).join("")}
    </div></div>`);
  setTimeout(() => document.querySelector(".infu.hoy")?.scrollIntoView({ block: "start", behavior: "smooth" }), 250);
}
let audioAbierto = null;
window.abrirAudio = n => { audioAbierto = n; go("#/noche/audios"); setTimeout(() => document.getElementById("au-" + n)?.scrollIntoView({ block: "start", behavior: "smooth" }), 250); };
window.verGuion = n => { const el = document.getElementById("gu-" + n); if (el) el.hidden = !el.hidden; };
function nocheAudios() {
  const src = n => `audios/noche/audio-${pad2(n)}.mp3`;   // HU: carpeta propia (los mp3 de audios/noche/ están en español); si falta el archivo se muestra el texto
  render(`<div class="screen noche-screen">${nocheTop("7 audiozapisa za san")}
    <div class="noche-body">
      <p class="lead-noche">Kratki zvučni zapisi s Claudijinim glasom za smirivanje misli koje se vrte. Legni, ugasi svjetlo, pritisni play i zatvori oči. Ako zaspiš prije kraja, znači da je djelovalo.</p>
      ${NOCHE.audios.map(a => `<div class="audio-card ${audioAbierto === a.n ? "on" : ""}" id="au-${a.n}">
        <div class="head"><span class="num">${a.n}</span><div class="mid"><p class="t">${esc(a.titulo)}</p><p class="s">${esc(a.para)}</p></div></div>
        <audio controls preload="none" src="${src(a.n)}" data-n="${a.n}"></audio>
        <p class="sin-audio" hidden>Zvučni zapis bit će uskoro dostupan. U međuvremenu možeš polako i mirno pročitati tekst.</p>
        <button class="ver-guion" onclick="verGuion(${a.n})">Tekst zvučnog zapisa</button>
        <div class="guion" id="gu-${a.n}" hidden>${esc(a.guion).replace(/\n/g, "<br>")}</div>
      </div>`).join("")}
    </div></div>`);
  // Si el mp3 de un audio todavía no está subido, se oculta el reproductor y se muestra el texto para leer
  document.querySelectorAll(".audio-card audio").forEach(el => {
    fetch(el.getAttribute("src"), { method: "HEAD" }).then(r => { if (!r.ok) throw 0; }).catch(() => {
      el.hidden = true; el.nextElementSibling.hidden = false; const g = document.getElementById("gu-" + el.dataset.n); if (g) g.hidden = false;
      const b = el.parentElement.querySelector(".ver-guion"); if (b) b.hidden = true;
    });
  });
}
function nocheCena() {
  const C = NOCHE.cena;
  render(`<div class="screen noche-screen">${nocheTop(C.titulo)}
    <div class="noche-body">
      <p class="lead-noche">${esc(C.bajada)}</p>
      <div class="cuando">${ic("Clock")} ${esc(C.horario)}</div>
      <p class="sec-eyebrow">3 pogreške za večeru</p>
      ${C.errores.map((e, i) => `<div class="paso"><span class="num rojo">${i + 1}</span><div class="mid"><p class="t">${esc(e.t)}</p><p class="d">${esc(e.d)}</p></div></div>`).join("")}
      <div class="regla-box" style="margin:1rem 0"><p class="t">Redoslijed na tanjuru važan je i navečer</p><p class="d" style="font-size:14px;line-height:1.5;margin-top:.4rem">${esc(C.plato)}</p></div>
      <p class="sec-eyebrow">10 večera koje ti pomažu zaspati</p>
      <div class="cenas">${C.platos.map((x, i) => `<div class="cena"><span class="n">${i + 1}</span><div><p class="t">${esc(x.n)}</p><p class="d">${esc(x.p)}</p></div></div>`).join("")}</div>
      <div class="corto"><p class="t">${esc(C.despertar.titulo)}</p><ol>${C.despertar.pasos.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
    </div></div>`);
}
function noche21() {
  const hoy = diaActual(); const h = nochesHechas(); const cuantas = Object.keys(h).length;
  const fila = (s) => Array.from({ length: 7 }, (_, i) => s * 7 + i + 1).map(n => `<button class="moon-day ${h[n] ? "done" : ""} ${n === hoy ? "today" : ""} ${n > hoy ? "futura" : ""}" onclick="detalleNoche(${n})"><span>${n}</span>${n === hoy ? "<i>DANAS</i>" : ""}</button>`).join("");
  render(`<div class="screen noche-screen">${nocheTop("Plan od 21 noći")}
    <div class="noche-body">
      <p class="lead-noche">Jedna noć za svaki dan tvog programa, tako da san prati smoothie od početka do kraja. Pritisni noć da vidiš što trebaš napraviti.</p>
      <div class="progress" style="margin:.5rem 0 1.25rem"><div class="track"><i class="fill" style="width:${Math.round(cuantas / 21 * 100)}%"></i></div><span class="n">${cuantas} / 21</span></div>
      ${[0, 1, 2].map(s => `<p class="sec-eyebrow">${esc(NOCHE.semanas[s])}</p><div class="moon-row">${fila(s)}</div>`).join("")}
      <div id="det-noche"></div>
    </div></div>`);
  detalleNoche(hoy);
}
window.detalleNoche = n => {
  const el = document.getElementById("det-noche"); if (!el) return;
  const inf = infusionDe(n), au = audioDe(n), hecha = !!nochesHechas()[n];
  el.innerHTML = `<div class="det"><p class="t">${n}. noć${n === diaActual() ? " · Danas" : ""}</p><p class="d">${esc(NOCHE.focos[n - 1] || "")}</p>
    <p class="d">${inf.emoji} ${esc(inf.nombre)} &nbsp;·&nbsp; 🎧 Zvučni zapis ${au.n}: ${esc(au.titulo)}</p>
    ${n <= diaActual() ? `<button class="tn-check ${hecha ? "on" : ""}" onclick="marcarNoche(${n})">${hecha ? ic("CircleCheck") + " Obavljeno" : "Označi kao obavljeno"}</button>` : ""}</div>`;
};

/* ---------- REGALOS ---------- */
let ui = { matAbierto: false, grupos: {} };
function viewRegalos() {
  const premium = esPremium();
  const grupo = (id, label, icono, lista) => `<div class="group ${ui.grupos[id] ? "open" : ""}">
      <button class="group-head" onclick="toggleGrupo('${id}')"><span class="ic">${ic(icono)}</span><span class="mid"><span class="t">${esc(label)}</span><span class="s">${lista.length} resursa · pritisni za otvaranje</span></span>${ic("ChevronDown", "chev")}</button>
      ${ui.grupos[id] ? `<div class="group-body">${lista.map(m => `<button class="mat-item" onclick="abrirHtml('${m.archivo}', '${esc(m.titulo).replace(/'/g, "\\'")}')"><span class="dot">${ic("ChevronRight")}</span><span class="t truncate">${esc(m.titulo)}</span>${ic("Download", "end")}</button>`).join("")}</div>` : ""}
    </div>`;
  render(`<div class="screen">
    ${topbarSimple("Moji darovi")}
    <div class="regalos-body">
      <p class="intro">Tvoji bonusi: preuzmi ih i koristi kad god želiš.</p>
      <p class="sec-eyebrow">Za preuzimanje</p>
      <div class="stack">${REGALOS.map(r => `<a class="gift-card" href="${r.archivo}" target="_blank" rel="noopener"><span class="ic">${ic("FileText")}</span><span class="mid"><span class="t">${esc(r.titulo)}</span><span class="s">${esc(r.desc)}</span></span><span class="end">${ic("Download")}</span></a>`).join("")}</div>
      ${premium ? `
      <button class="club-mat ${ui.matAbierto ? "open" : ""}" onclick="toggleMat()"><span class="ic">${ic("FolderOpen")}</span><span class="mid"><span class="t">${ic("Sparkles")} Ekskluzivni resursi Kluba</span><span class="s">${ui.matAbierto ? "Pritisni za zatvaranje" : "Pritisni ovdje za otvaranje"}</span></span>${ic("ChevronDown", "chev")}</button>
      ${ui.matAbierto ? `<div class="stack" style="margin-top:.75rem">
        ${grupo("prot", "Protokoli za nepredviđene situacije", "Umbrella", PROTOCOLOS)}
        ${grupo("rec", "Ekskluzivni recepti", "GlassWater", RECETAS)}
        ${grupo("rit", "Rutine od 7 minuta", "Flower2", RITUALES)}
      </div>` : ""}` : ""}
    </div>
  </div>`);
}
window.toggleMat = () => { ui.matAbierto = !ui.matAbierto; viewRegalos(); };
window.toggleGrupo = id => { ui.grupos[id] = !ui.grupos[id]; viewRegalos(); };

/* ---------- CLUB (página de oferta del upsell) ---------- */
function viewClub() {
  const v = CONFIG.CLUB_VSL_URL; const esMp4 = /\.(mp4|webm|m4v)(\?|$)/i.test(v);
  const video = !v ? `<div class="placeholder">${ic("Play")}<span>Prezentacijski video<br>(učitava se)</span></div>`
    : esMp4 ? `<video src="${esc(v)}" playsinline controls></video>` : `<iframe src="${esc(v)}" title="Video" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  const feats = [
    { icon: ic("Gauge"), t: "Protokoli za nepredviđene situacije", s: "Zabava, putovanje, teški dani u mjesecu, lijenost: spremni za upotrebu." },
    { icon: WA(""), t: `${CONFIG.DRA} osobno na WhatsAppu`, s: "Blisko praćenje, nikad nisi sama." },
    { icon: ic("Scale"), t: "Moj napredak", s: "Fotografija, težina i kako se osjećaš, iz dana u dan." }
  ];
  render(`<div class="screen">
    ${topbarSimple(CONFIG.DRA)}
    <div class="club-body">
      <div class="club-hero"><div class="wa">${WA("")}</div><h1>${esc(CONFIG.DRA)} na WhatsAppu</h1><p>${esc(CONFIG.PROGRAMA)} ti pokazuje put; ${esc(CONFIG.DRA)} ga prolazi s tobom na WhatsAppu.</p></div>
      <div class="video-card"><div class="ratio ${CONFIG.CLUB_VSL_VERTICAL ? "vertical" : ""}">${video}</div></div>
      <p class="video-note">${ic("Play")} Pogledaj video prije nego što odlučiš</p>
      <div class="features">${feats.map(f => `<div class="feature"><span class="ic">${f.icon}</span><div><p class="t">${esc(f.t)}</p><p class="s">${esc(f.s)}</p></div></div>`).join("")}</div>
      <div class="price-card"><p class="pre">Potpuni pristup</p><p class="price">${esc(CONFIG.CLUB_PRECIO)}</p><p class="once">jednokratno plaćanje</p><p class="desc">${esc(CONFIG.DRA)} 21 dan + protokoli i resursi zauvijek.</p><p class="gar">${ic("ShieldCheck")} 7 dana bezuvjetnog jamstva</p></div>
      <ul class="bullets">${["Trenutačan pristup nakon plaćanja", "Bez pretplate, bez iznenađenja", "Prijavljuješ se istom e-poštom"].map(b => `<li>${ic("Check")} ${esc(b)}</li>`).join("")}</ul>
    </div>
    <div class="cta-bar"><button class="cta-gold" onclick="irClub()">${WA("wa")}<span>Želim da mi ${esc(CONFIG.DRA)} bude na WhatsAppu</span></button></div>
  </div>`);
}
window.irClub = () => {
  if (!CONFIG.CLUB_URL) { toast("Stranica za plaćanje za Klub još nije konfigurirana.", "info"); return; }
  const email = state.cuenta?.email ? (CONFIG.CLUB_URL.includes("?") ? "&" : "?") + "e=" + encodeURIComponent(state.cuenta.email) : "";
  window.open(conAtrib(CONFIG.CLUB_URL + email), "_blank", "noopener");
};

/* ---------- MI CUENTA ---------- */
function viewPerfil() {
  const c = state.cuenta || {}; const premium = esPremium();
  const nombre = (c.email || "Ti").split("@")[0];
  render(`<div class="screen">
    ${topbarSimple("Moj račun")}
    <div class="perfil-body">
      <div class="me-card">${wb(56)}<div class="mid"><p class="name truncate">${esc(nombre)}</p><p class="mail truncate">${esc(c.email || "")}</p><span class="badge ${premium ? "gold" : "verde"}">${premium ? ic("Crown") : ""}${premium ? "Članica Kluba" : "Osnovni pristup"}</span></div></div>
      <div class="list-card">
        ${tieneDieta() ? `<button class="list-row" onclick="go('#/dieta')">${ic("Utensils", "lead")}<span class="t">${esc(DIETA.nombre)}<small>Tvoj 21 dan ručkova i večera</small></span>${ic("ChevronRight", "chev")}</button>` : ""}
        ${mostrarInstalar() ? `<button class="list-row" onclick="instalarApp()">${ic("Download", "lead")}<span class="t">Instaliraj aplikaciju na moj telefon<small>Ikona će biti pored tvojih ostalih aplikacija</small></span>${ic("ChevronRight", "chev")}</button>` : ""}
        <button class="list-row" onclick="accActualizar()">${ic("RefreshCw", "lead")}<span class="t">Ažuriraj moje kupnje<small>Ako si napravila novu kupnju, pritisni ovdje</small></span>${ic("ChevronRight", "chev")}</button>"}
        ${!premium && CONFIG.CLUB_URL ? `<button class="list-row" onclick="go('#/club')">${ic("Crown", "lead")}<span class="t">Otkrij Premium klub</span>${ic("ChevronRight", "chev")}</button>` : ""}
      </div>
      ${c.verificado === false && accesoActivo() ? `<div class="notice">Tvoja e-pošta još nije potvrđena. Ako si već kupila, pritisni „Ažuriraj moje kupnje”.</div>` : ""}
      ${!accesoActivo() && CONFIG.CLUB_URL ? `<div class="test-box"><p class="t">${ic("FlaskConical")} Testni način – gledaj kao…</p><div class="grid">
        <button class="opt ${!premium ? "on-verde" : ""}" onclick="pruebaPlan(false)">Osnovni pristup</button>
        <button class="opt ${premium ? "on-gold" : ""}" onclick="pruebaPlan(true)">Premium</button>
        <button class="opt ${state.pruebaDieta ? "on-gold" : ""}" onclick="pruebaDieta()">${state.pruebaDieta ? "S Planom prehrane ✓" : "Bez Plana prehrane"}</button><button class="opt ${state.pruebaNoche ? "on-gold" : ""}" onclick="pruebaNoche()">${state.pruebaNoche ? "S Tajnom noći ✓" : "Bez Tajne noći"}</button></div></div>` : ""}
      <div style="margin-top:1.5rem"><button class="btn outline lg full" onclick="accSalir()">${ic("LogOut")} Odjavi se</button></div>
      <p class="version">${esc(CONFIG.MARCA)} · ${esc(CONFIG.VERSION)}</p>
    </div>
  </div>`);
}
window.pruebaNoche = () => { state.pruebaNoche = !state.pruebaNoche; save(); toast(state.pruebaNoche ? "Sada imaš Tajnu noći 🌙" : "Više nemaš Tajnu noći"); viewPerfil(); };
window.pruebaDieta = () => { state.pruebaDieta = !state.pruebaDieta; save(); toast(state.pruebaDieta ? "Sada imaš Plan prehrane bez skokova 🍽️" : "Više nemaš Plan prehrane"); viewPerfil(); };
window.pruebaPlan = (premium) => { state.pruebaPremium = premium; save(); toast(premium ? "Sada si članica Kluba 💛" : "Sada imaš osnovni pristup"); viewPerfil(); };

/* ---------- Instalar la app en el celular (ícono en la pantalla de inicio) ---------- */
// Android/Chrome: botón propio con el aviso nativo (beforeinstallprompt). iPhone: Apple no lo permite, mostramos los 3 pasos de Safari.
// Dentro de Instagram/Facebook/TikTok/etc. no se puede instalar: avisamos y damos el link para abrirlo en el navegador.
let avisoInstalar = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); avisoInstalar = e; if (location.hash === "" || location.hash === "#/") { if (state.cuenta) viewHome(); } });
window.addEventListener("appinstalled", () => { state.instalada = true; save(); avisoInstalar = null; toast("Tako je! Aplikacija je na tvom mobitelu 💛"); if (state.cuenta && (location.hash === "" || location.hash === "#/")) viewHome(); });
const UA = navigator.userAgent || "";
const enApp = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
const esIOS = () => !/Android/i.test(UA) && (/iPhone|iPad|iPod/i.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
const esAndroid = () => /Android/i.test(UA);
function navegadorInterno() {
  if (/Instagram/i.test(UA)) return "Instagram";
  if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(UA)) return "Facebook";
  if (/musical_ly|BytedanceWebview|TikTok/i.test(UA)) return "TikTok";
  if (/WhatsApp/i.test(UA)) return "WhatsApp";
  if (/Line\//i.test(UA)) return "Line";
  if (/GSA\//i.test(UA)) return "Google aplikacija";
  if (esAndroid() && /; wv\)/.test(UA)) return "ova aplikacija";
  return "";
}
const mostrarInstalar = () => !enApp() && !state.instalada;
const SVG_COMPARTIR = '<svg viewBox="0 0 24 24" class="paso-ic" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M8 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2"/></svg>';
const SVG_AGREGAR = '<svg viewBox="0 0 24 24" class="paso-ic" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>';
const SVG_MENU = '<svg viewBox="0 0 24 24" class="paso-ic" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
function cardInstalar() {
  if (!mostrarInstalar()) return "";
  if (state.instalarOculto && Date.now() - state.instalarOculto < 3 * 864e5) return "";   // "Ahora no": vuelve a aparecer a los 3 días
  return `<div class="install-card">
    <div class="ic">${ic("Download", "", 2)}</div>
    <div class="mid"><p class="t">Instaliraj aplikaciju na svoj mobitel</p><p class="s">Ikona će biti pored tvojih ostalih aplikacija i ulazit ćeš izravno bez traženja poveznice.</p></div>
    <div class="acciones"><button class="btn gold sm" onclick="instalarApp()">📲 Instaliraj</button><button class="btn ghost sm" onclick="ocultarInstalar()">Ne sada</button></div>
  </div>`;
}
window.ocultarInstalar = () => { state.instalarOculto = Date.now(); save(); viewHome(); };
const paso = (n, icono, txt) => `<div class="paso"><span class="n">${n}</span><span class="txt">${txt}</span>${icono ? `<span class="pic">${icono}</span>` : ""}</div>`;
window.instalarApp = async () => {
  if (enApp()) { toast("Već koristiš aplikaciju 💛"); return; }
  const interno = navegadorInterno();
  const link = location.origin + location.pathname + (state.cuenta?.email ? "?e=" + encodeURIComponent(state.cuenta.email) : "");
  if (interno) {
    const chrome = esAndroid() ? `<a class="btn gold lg full" href="intent://${location.host}${location.pathname}${state.cuenta?.email ? "?e=" + encodeURIComponent(state.cuenta.email) : ""}#Intent;scheme=https;package=com.android.chrome;end">Otvori u Chromeu</a>` : "";
    abrirHoja(`<div class="install-sheet">
      <p class="lead">Gledaš aplikaciju u pregledniku <b>${esc(interno)}</b>, a odatle se ne može instalirati. Otvori je u pregledniku ${esIOS() ? "<b>Safari</b>" : "<b>Chrome</b>"}:</p>
      ${chrome}
      ${paso(1, SVG_MENU, `Dodirni <b>tri točkice</b> (gore ili dolje desno).`)}
      ${paso(2, "", `Odaberi <b>„Otvori u pregledniku”</b>${esIOS() ? " ili <b>„Otvori u Safariju”</b>" : " ili <b>„Otvori u Chromeu”</b>"}.`)}
      ${paso(3, "", `Ondje ponovno dodirni <b>📲 Instaliraj</b>.`)}
      <p class="o">Ne vidiš ovu opciju? Kopiraj poveznicu i zalijepi je u ${esIOS() ? "Safari" : "Chrome"}:</p>
      <button class="btn outline lg full" onclick="copiarLinkApp('${esc(link)}')">${ic("FileText")} Kopiraj poveznicu aplikacije</button>
    </div>`, "Instaliraj aplikaciju");
    return;
  }
  if (avisoInstalar) {                                   // Android/Chrome: aviso nativo
    avisoInstalar.prompt();
    const r = await avisoInstalar.userChoice.catch(() => null); avisoInstalar = null;
    if (r && r.outcome === "accepted") { state.instalada = true; save(); toast("Sve je u redu! Potraži ikonu „Klub Trika” na svom mobitelu 💛"); viewHome(); }
    return;
  }
  if (esIOS()) {
    // En iPhone la app instalada no comparte la memoria de Safari: guardamos el correo en el link para que entre sola la primera vez
    if (state.cuenta?.email) history.replaceState(history.state, "", location.pathname + "?e=" + encodeURIComponent(state.cuenta.email) + location.hash);
    const safari = !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(UA);
    abrirHoja(`<div class="install-sheet">
      ${safari ? "" : `<p class="lead">Na iPhoneu je najbolje to napraviti iz <b>Safarija</b>. Ako ne vidiš tu mogućnost, kopiraj poveznicu i otvori je u Safariju.</p>`}
      ${paso(1, SVG_COMPARTIR, `Dodirni gumb <b>Dijeli</b> (kvadrat sa strelicom prema gore), dolje na sredini zaslona.`)}
      ${paso(2, SVG_AGREGAR, `Pomakni se dolje i dodirni <b>„Dodaj na početni zaslon”</b>.`)}
      ${paso(3, "", `Gore desno dodirni <b>„Dodaj”</b>. Gotovo! Ikona <b>Kluba Trika</b> pojavit će se uz tvoje aplikacije.`)}
      <img class="install-icono" src="icons/icon-192.png" alt="Ikona Kluba Trika">
      <button class="btn soft lg full" onclick="marcarInstalada()">Dodala sam je ✓</button>
      ${safari ? "" : `<button class="btn outline lg full" style="margin-top:.5rem" onclick="copiarLinkApp('${esc(link)}')">${ic("FileText")} Kopiraj poveznicu</button>`}
    </div>`, "Instaliraj aplikaciju");
    return;
  }
  abrirHoja(`<div class="install-sheet">
    ${paso(1, SVG_MENU, `Dodirni <b>tri točkice</b> gore desno u Chromeu.`)}
    ${paso(2, SVG_AGREGAR, `Odaberi <b>„Instaliraj aplikaciju”</b> ili <b>„Dodaj na početni zaslon”</b>.`)}
    ${paso(3, "", `Potvrdi s <b>„Instaliraj”</b>. Ikona <b>Kluba Trika</b> bit će uz tvoje aplikacije.`)}
    <img class="install-icono" src="icons/icon-192.png" alt="Ikona Kluba Trika">
    <button class="btn soft lg full" onclick="marcarInstalada()">Instalirala sam je ✓</button>
  </div>`, "Instaliraj aplikaciju");
};
window.marcarInstalada = () => { state.instalada = true; save(); cerrarHoja(); toast("Super! Od sada ulaziš preko ikone 💛"); viewHome(); };
window.copiarLinkApp = async (link) => {
  try { await navigator.clipboard.writeText(link); toast("Poveznica je kopirana. Zalijepi je u svoj preglednik 💛"); }
  catch (e) { prompt("Kopiraj ovu poveznicu i zalijepi je u svoj preglednik:", link); }
};

/* ---------- Router ---------- */
function router() {
  cerrarHtml(true); cerrarHoja(true); document.title = CONFIG.MARCA;
  if (!state.cuenta) guardarCuenta("", ABIERTOS, true);        // acceso libre: sin pedir correo
  const h = (location.hash || "#/").replace(/^#/, "");
  if (h === "/jornada") viewJornada();
  else if (h === "/regalos") viewRegalos();
  else if (h === "/club") { if (CONFIG.CLUB_URL) viewClub(); else { location.replace("#/"); return; } }   // HU: sin Club, #/club vuelve al inicio
  else if (h === "/perfil") viewPerfil();
  else if (h === "/dieta") viewDieta();
  else if (h === "/doctora") viewDoctora();
  else if (h === "/noche" || h.startsWith("/noche/")) viewNoche(h.slice(7));
  else if (h !== "/") { location.replace("#/"); return; }
  else viewHome();
}
window.addEventListener("hashchange", router);
// Netlify agrega su cartel "Powered by Netlify" abajo a la derecha: si aparece, subimos la barra del chat y los botones fijos para que no queden tapados
(function vigilarBadge(n) { if (document.getElementById("nl-badge-frame")) { document.body.classList.add("con-badge"); return; } if (n < 20) setTimeout(() => vigilarBadge(n + 1), 500); })(0);
window.addEventListener("load", () => {
  render(`<div class="splash"><span class="cs-round">KT</span></div>`);
  const eLink = new URLSearchParams(location.search).get("e");   // la app instalada en iPhone arranca con ?e=correo (no comparte la memoria de Safari)
  setTimeout(() => { router(); setTimeout(reverificarSilencioso, 1500);
    if (eLink && !state.cuenta && eLink.includes("@")) { acc.email = eLink.trim().toLowerCase(); viewAcceso(); accBuscar(); }
    if (enApp() && !state.instalada) { state.instalada = true; save(); }
  }, 120);   // la app pinta enseguida; la re-verificación va después y en segundo plano
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
});
