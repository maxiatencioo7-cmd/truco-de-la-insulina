/* =====================================================================
   Club del Truco de la Insulina — app.js
   Réplica en JavaScript plano (sin React, sin compilar) de la app brasileña
   "Clube do Segredo". Rutas por hash: #/ (inicio), #/jornada, #/regalos,
   #/club, #/perfil. Acceso por correo de compra (sin contraseña), igual que
   la app de Ayuno Reset: la app consulta una planilla de Google vía Apps Script.
   ===================================================================== */

/* ---------- CONFIG: lo que puedes tocar sin leer el resto ---------- */
const CONFIG = {
  MARCA: "Inzulintrükk Klub",
  PROGRAMA: "Az Inzulintrükk",
  DRA: "Trükk Doktornő",                 // cómo se llama la guía del Club (el original: "Dra. do Segredo")
  VERSION: "1.2-es verzió",

  // --- Acceso por correo de compra (ver integracion/LEEME-integracion.md) ---
  ACCESS_URL: "https://script.google.com/macros/s/AKfycbz0zsbgcORjtZs5egRx_QvSNgWDB2K1EhE4amqcOEw2V-V2gtCLo9oOcASZ_nZEfeKOZQ/exec",   // Web App de Apps Script (planilla "Compras Truco Insulina"), conectada el 2026-10-16. Vacío = modo de prueba.
  PRODUCTO_BASE: "secreto_insulina",       // clave del producto principal en la planilla
  PRODUCTO_CLUB: "club_secreto",           // clave del upsell (Club Premium) en la planilla
  PRODUCTO_DIETA: "dieta_anti_insulina",   // clave del OTO 1 La Dieta Anti-Insulina (OTO y downsell desbloquean lo mismo)
  PRODUCTO_NOCHE: "secreto_noche",         // clave del OTO 2 El Secreto de la Noche (OTO y downsell desbloquean lo mismo)
  NOCHE_URL: "",   // HU: sin venta dentro de la app (antes checkout en español)   // checkout de El Secreto de la Noche dentro de la app (2026-10-01)
  NOCHE_PRECIO: "39,90 USD",
  NOCHE_ANCLA: "79,90 USD",
  DIAS_PLAN: 21,

  // --- Club Premium (upsell dentro de la app; página #/club) ---
  CLUB_URL: "",   // HU: sin Club Premium (vacío = entradas ocultas)   // checkout de la Doctora en la tienda del Truco (cambiado 2026-10-03; antes tereset). Vacío = el botón avisa que todavía no está disponible
  CLUB_PRECIO: "64,90 USD",                // precio del Club (OTO 2 "La Doctora del Truco en tu WhatsApp") decidido el 2026-09-17; antes $ 11.299
  CLUB_VSL_URL: "vsl-club.html?v=2",       // VSL del Club: reproductor VTurb, vive en vsl-club.html (cargado el 2026-09-29). También acepta embed de Panda/YouTube o .mp4. Vacío = recuadro "video pendiente"
  CLUB_VSL_VERTICAL: true,                 // el VSL del OTO 2 se graba en 9:16 (decidido 2026-09-17)
  WHATSAPP: "",                            // número de la Dra. para miembros del Club, ej. "5491122334455" (sin +). Vacío = el botón avisa
  WHATSAPP_TEXTO: "Szia, doktornő! A Klub tagja vagyok, a rutinom miatt írok.",
  WHATSAPP_REAL: false,                    // false = el botón de la Doctora abre el chat dentro de la app (sin Meta). true = abre WhatsApp con el número de arriba

  // --- Oferta interna que aparece en la Jornada (como "Salada de pote" en la app brasileña): La Dieta Anti-Insulina ---
  // Se muestra solo a quien NO compró la Dieta (ni en el OTO ni en el downsell). Sin VSL: tarjeta dorada → hoja con ítems, precio y botón al checkout.
  BUMP: {
    activo: true,
    producto: "dieta_anti_insulina",       // si la planilla devuelve esta clave, la tarjeta y la hoja desaparecen
    icono: "Utensils",
    titulo: "Inzulinbarát Étrend",
    nombre: "Inzulinbarát Étrend",
    sub: "Mindent ehetsz, cukorcsúcs nélkül",
    lead: "21 napnyi ebéd és vacsora, ami nem ébreszti fel az inzulint. Nem kell lemondanod a megszokott ételeidről, még a tésztáról sem.",
    incluye: ["A 21 nap ebédjei és vacsorái (42 hétköznapi étel)", "A tányérsorrend szabálya", "Heti bevásárlólista + 15 csereötlet", "Vészhelyzeti kártya + 7 étel 10 perc alatt"],
    precio: "59,90 USD",                 // precio dentro de la app (decidido 2026-09-16)
    cta: "Kérem az Étrendet 59,90 USD-ért",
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
const wb = (size = 44) => `<span class="wb" style="width:${size}px;height:${size}px"><span style="font-size:${size * .4}px">TK</span></span>`;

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
        <p class="login-quote">Nem vagy egyedül.<br>Semmi nyomás, csak egy irány.</p>
      </div>
      <div class="login-card">
        <h2>Üdv itt! 💛</h2>
        <p class="lead">Lépj be azzal az e-mail-címmel, amellyel vásároltál. Nincs jelszó: az e-mail-címed a belépőd.</p>
        <form id="f-acceso" style="margin-top:1.25rem" onsubmit="accBuscar(event)">
          <div class="field-row">${ic("Mail")}<input class="input-bare" id="f-email" type="email" inputmode="email" autocomplete="email" placeholder="A vásárláskor megadott e-mail-címed" value="${esc(acc.email)}" required></div>
          ${acc.estado === "error" ? `<div class="notice">${esc(acc.msg)}</div>` : ""}
          ${acc.estado === "ok" ? `<div class="notice ok">${esc(acc.msg)}</div>` : ""}
          <button class="btn gold lg full" type="submit" style="margin-top:1.25rem" ${acc.cargando ? "disabled" : ""}>${acc.cargando ? ic("LoaderCircle", "spin") + "Keressük a vásárlásodat…" : "Belépés " + ic("ArrowRight")}</button>
          ${acc.cargando ? `<p id="acc-espera" class="login-help" style="margin-top:.75rem">Ez eltart néhány másodpercig. Ne zárd be és ne frissítsd az oldalt.</p>` : ""}
        </form>
        <p class="login-help">${acc.estado === "error" ? `Más e-mail-címmel vásároltál? Próbáld meg azzal. Ha így sem megy, írj nekünk, és aktiváljuk.` : `Most vásároltál? Pár percig eltarthat, mire aktiválódik.`}</p>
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
  if (!email.includes("@")) { toast("Előbb írd be az e-mail-címedet.", "info"); return; }
  acc.email = email;
  const entrar = (msg, tipo) => { acc = { email: "", estado: "form", msg: "", cargando: false }; toast(msg, tipo); if (location.hash === "#/") router(); else location.hash = "#/"; };
  if (!accesoActivo()) { guardarCuenta(email, [CONFIG.PRODUCTO_BASE], false); entrar("Tesztmód: nyitott hozzáférés 💛", "gold"); return; }
  acc.cargando = true; acc.estado = "form"; viewAcceso();
  const aviso = setTimeout(() => { const el = $("#acc-espera"); if (el) el.textContent = "Mindjárt megvan: még keressük a vásárlásodat. Ne zárd be az oldalt."; }, 7000);
  try {
    const r = await consultarAcceso(email);
    clearTimeout(aviso); acc.cargando = false;
    if (r.ok && r.encontrado && r.productos.includes(CONFIG.PRODUCTO_BASE)) {
      guardarCuenta(email, r.productos, true, r.fecha);
      entrar("Megtaláltuk a vásárlásodat! Üdv itt 💛"); return;
    }
    acc.estado = "error"; acc.msg = "Nem találunk vásárlást ezzel az e-mail-címmel. Nézd meg, hogy ugyanazt adtad-e meg, amivel fizettél.";
  } catch (e) { clearTimeout(aviso); acc.cargando = false; acc.estado = "error"; acc.msg = "A szokásosnál tovább tart. Koppints újra a „Belépés” gombra: az e-mail-címed már be van írva."; }
  viewAcceso();
};
window.accActualizar = async () => {
  const c = state.cuenta; if (!c?.email) { accSalir(); return; }
  if (!accesoActivo()) { toast("Tesztmód: nincs csatlakoztatott táblázat.", "info"); return; }
  toast("Lekérdezzük a vásárlásaidat…", "info");
  try {
    const r = await consultarAcceso(c.email);
    if (r.ok && r.encontrado) { const antes = (c.productos || []).join(); guardarCuenta(c.email, r.productos, true, r.fecha); toast(antes !== r.productos.join() ? "Kész! Frissültek a hozzáféréseid 💛" : "A vásárlásaid naprakészek."); router(); }
    else toast("Ezzel az e-mail-címmel még nem látszik vásárlás.", "info");
  } catch (e) { toast("Nem sikerült kapcsolódni. Próbáld újra.", "info"); }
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
  { titulo: "Teák a könnyedségért", desc: "A teák teljes receptje", archivo: "regalos/suero-de-la-delgadez-tes.pdf" },
  { titulo: "20 könnyed turmix", desc: "Praktikus turmixok a hétköznapokra", archivo: "regalos/20-licuados-adelgazantes.pdf" },
  { titulo: "20 méregtelenítő recept", desc: "A puffadás csökkentésére, frissítően", archivo: "regalos/20-recetas-detox.pdf" },
  { titulo: "40 desszert", desc: "Anyagcsere-barát édességek", archivo: "regalos/40-postres-metabolismo.pdf" },
  { titulo: "Tippek a gyorsabb haladáshoz", desc: "Hogy könnyebben haladj", archivo: "regalos/tips-para-acelerar.pdf" }
];
const PROTOCOLOS = ["Reggel", "Este", "Buli", "Utazás", "Vendégség", "Lustaság és fáradtság", "Elvitelre szánt étel", "Hétvége", "PMS és ciklus", "Stressz és szorongás"]
  .map((t, i) => ({ titulo: t, archivo: `materiales/protocolos/protocolo-${pad2(i + 1)}.html` }));
const RECETAS = ["Padlizsánvíz citrommal", "Sárgarépás-gyömbéres smoothie", "Zöldbanános-fahéjas smoothie", "Céklás-narancsos lé", "Görögdinnyés-mentás lé", "Uborkás-mentás víz", "Ananászos-kurkumás lé", "Feketeszőlős-fahéjas lé", "Epres-chiás lé", "Gyömbéres-mentás limonádé", "Papayás-lenmagos turmix", "Céklás-almás turmix", "Maracujás-zabos smoothie", "Sárgarépás-narancsos lé"]
  .map((t, i) => ({ titulo: t, archivo: `materiales/recetas/receta-${pad2(i + 1)}.html` }));
const RITUALES = ["A keringés serkentése", "Puffadás ellen", "A fájdalmak enyhítése", "A bélműködés serkentése", "A könnyebb testért"]
  .map((t, i) => ({ titulo: t, archivo: `materiales/rituales/ritual-${pad2(i + 1)}.html` }));

/* ---------- La Dieta Anti-Insulina (OTO 1): módulo para quien la compró ---------- */
const DIETA = {
  nombre: "Inzulinbarát Étrend", sub: "21 nap ebéd és vacsora",
  semanas: { 1: "1. hét · Újraindítás", 2: "2. hét · Aktiválás", 3: "3. hét · Megszilárdítás" },
  materiales: [
    { titulo: "A tányérsorrend szabálya", sub: "A 10 másodperces trükk", icono: "Utensils", archivo: "dieta/regla.html" },
    { titulo: "Heti bevásárlólista", sub: "3 hét + 15 csereötlet", icono: "FileText", archivo: "dieta/compras.html" },
    { titulo: "Vészhelyzeti kártya", sub: "Pizzéria, grill, büfé, házhozszállítás", icono: "Umbrella", archivo: "dieta/emergencia.html" },
    { titulo: "7 étel 10 perc alatt", sub: "Azokra a napokra, amikor holtfáradtan érsz haza", icono: "Sparkles", archivo: "dieta/rapidos.html" }
  ]
};
const tieneDieta = () => tiene(CONFIG.PRODUCTO_DIETA);
window.abrirDietaDia = d => abrirHtml(`dieta/dia-${pad2(d)}.html`, `${d}. nap · A tányérom`);
window.abrirDietaMat = i => { const m = DIETA.materiales[i]; abrirHtml(m.archivo, m.titulo); };

/* ---------- Visor de páginas HTML (días, protocolos, recetas, rituales, evolución) ---------- */
let visor = null;
window.abrirHtml = (src, titulo) => {
  cerrarHtml(true);
  const el = document.createElement("div"); el.className = "viewer";
  el.innerHTML = `<header><button class="vback" onclick="cerrarHtml()" aria-label="Vissza">${ic("ChevronLeft")}</button><p class="vtitle truncate">${esc(titulo)}</p><button class="vprint" onclick="imprimirHtml()" aria-label="Nyomtatás vagy mentés PDF-be">${ic("Printer")} Nyomtatás</button></header><iframe src="${esc(src)}" title="${esc(titulo)}"></iframe>`;
  document.body.appendChild(el); document.body.style.overflow = "hidden"; visor = el;
  history.pushState({ overlay: true }, "");
  const fr = el.querySelector("iframe");
  fr.onload = () => {
    try {
      const w = fr.contentWindow, d = fr.contentDocument; if (!w || !d) return;
      // Las páginas llaman a sendPrompt('Volver' | 'Regalos' | 'Club' | 'Evolución' | 'Dra.')
      w.sendPrompt = (txt) => {
        const c = (txt || "").toLowerCase();
        if (c.includes("volver") || c.includes("voltar") || c.includes("vissza")) return cerrarHtml();
        if (c.includes("regalo") || c.includes("presente") || c.includes("ajándék")) { cerrarHtml(); go("#/regalos"); return; }
        if (c.includes("club") || c.includes("premium") || c.includes("klub")) { cerrarHtml(); go("#/club"); return; }
        if (c.includes("evoluci") || c.includes("fejlőd")) { cerrarHtml(); setTimeout(abrirEvolucion, 50); return; }
        if (c.includes("dra") || c.includes("whatsapp") || c.includes("doktor")) { cerrarHtml(); abrirWhatsApp(); return; }
        if (c.includes("regla") || c.includes("szabály") || c.includes("tányérsorrend")) { cerrarHtml(true); setTimeout(() => abrirDietaMat(0), 30); return; }
        if (c.includes("compra") || c.includes("bevásárl")) { cerrarHtml(true); setTimeout(() => abrirDietaMat(1), 30); return; }
        if (c.includes("emergencia") || c.includes("vészhelyzet")) { cerrarHtml(true); setTimeout(() => abrirDietaMat(2), 30); return; }
        if (c.includes("rápido") || c.includes("rapido") || c.includes("10 perc")) { cerrarHtml(true); setTimeout(() => abrirDietaMat(3), 30); return; }
        if (c.includes("dieta") || c.includes("étrend")) { cerrarHtml(); go("#/dieta"); return; }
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
window.abrirEvolucion = () => abrirHtml("evolucion.html", "Fejlődésem");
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
    [/dulce|antojo|chocolate|postre|azucar|golosina|edes|csoki|sutemeny|desszert|nassol|sovarg|cukor/, "Az édesség utáni sóvárgás valójában az inzulin, ami gyors cukrot kér 🍫 Próbáld ki ezt: idd meg az inzulintrükk-turmixot, várj 15 percet, és egyél valami fehérjéset (egy tojást, egy kis túrót vagy egy marék diót). Ha még mindig kívánod az édeset, válassz a 40 desszertből az Ajándékok között: úgy készültek, hogy ne lőjék ki a cukorcsúcsot. Menni fog! 💛"],
    [/hinchad|inflamad|panza dura|gases|digest|retencion|retengo|puffad|felfuv|felfuj|gazos|emeszt|vizvisszatart/, "A puffadás az első napokban általában szépen csökken, ha kitartó vagy 💧 Ma: idd meg a turmixot éhgyomorra, igyál meg 2 liter vizet, kerüld a fehér lisztet és az üdítőket, és próbáld ki a „Puffadás ellen” rituálét az Anyagok között. Ha este nehéznek érzed magad, az esti tea sokat segít."],
    [/cumple|fiesta|asado|salida|restaurant|evento|casamiento|reunion|szulinap|buli|parti|lakodalom|eskuvo|etterem|vendeg|unnep|karacsony|grill/, "Élvezd bűntudat nélkül! 🎉 Három kulcs: 1) idd meg a turmixot, mielőtt elindulsz, 2) mindig salátával vagy hússal kezdd, a kenyér és a desszert jöjjön a végén, 3) másnap térj vissza a szokásos rutinhoz, ne kompenzálj. Az Anyagok között megtalálod a „Buli” protokollt lépésről lépésre."],
    [/no baje|no bajo|estancad|no adelgaz|igual peso|mismo peso|no funciona|nem fogy|nem megy le|ugyanannyi|megallt|nem mukodik|nem mozdul/, "Nagyon gyakori, hogy pár napig megáll a dolog: a test előbb alkalmazkodik, aztán újra enged 💪 Nézzük át: minden nap ugyanabban az időben iszod a turmixot? Alszol legalább 7 órát? Betartod a tányérsorrendet (zöldség → fehérje → szénhidrát)? A mérleg mellett a derekadat is mérd: sokszor a centi előbb mozdul, mint a mérleg."],
    [/que (truco|mezcla|tomo)|cual tomo|receta|preparo|licuado|ingrediente|recept|turmix|mit igyak|melyik|hozzavalo/, "Mára (" + dia + ". nap) az alap inzulintrükk-turmixot ajánlom éhgyomorra, délutánra pedig egy receptet az Anyagok → Receptek közül 🥤 Ha meguntad, váltogasd az uborkás-mentás vizet, az ananászos-kurkumás levet vagy a papayás-lenmagos turmixot."],
    [/hambre|ansiedad|ansiosa|picoteo|como mucho|ehes|eheseg|szorong|falatoz|sokat eszem|farkaseh/, "Ha nagyon éhes vagy, szinte mindig fehérje vagy alvás hiányzik 😊 Minden étkezéshez tegyél fehérjét, igyál vizet evés előtt, és ne hagyd ki az ebédet. Ha este jön rád a nassolás, az Anyagok között a „Stressz és szorongás” protokoll segít."],
    [/dormir|sueno|insomnio|cansad|energia|fiaca|pereza|alvas|aludni|alszom|almatlan|faradt|lusta/, "A pihenés kulcsfontosságú ahhoz, hogy az inzulin lejjebb menjen 🌙 Próbálj 2 órával lefekvés előtt vacsorázni, 20 perccel előtte kapcsold ki a képernyőket, és igyál egy nyugtató teát. Ha napközben energiátlan vagy, nézd meg a „Lustaság és fáradtság” protokollt az Anyagok között."],
    [/medic|pastilla|diabet|presion|embaraz|lactanc|tiroides|enfermedad|gyogyszer|tabletta|cukorbeteg|vernyomas|terhes|szoptat|pajzsmirigy|betegseg|orvos/, "Ezt mindenképp beszéld meg a háziorvosoddal 🩺 Én a rutinban és a szokásokban kísérlek, de nem helyettesítem az orvosi vizsgálatot. Bármilyen kezelést csak az orvosod utasítása szerint változtass."],
    [/hola|buen dia|buenas|como estas|szia|sziasztok|hello|jo reggelt|jo napot|hogy vagy/, "Szia! 💛 De jó, hogy írsz. Ma a(z) " + dia + ". napnál tartasz a 21-ből. Mesélj, hogy vagy: hogy érezted magad tegnap a turmixszal és az étkezésekkel?"],
    [/gracias|genial|buenisimo|perfecto|joya|koszi|koszonom|szuper|tokeletes|klassz/, "Szívesen! 💛 Csak így tovább, nagyon jól haladsz. Itt vagyok, amikor szükséged van rám."]
  ];
  for (const [re, r] of R) if (re.test(t)) return r;
  return "Figyelek rád 💛 Hogy jobban segíthessek, mesélj egy kicsit többet: hányadik napnál tartasz, és mi esik most a legnehezebben (sóvárgás, éhség, puffadás, az étkezések megszervezése)? Addig is ne feledd: turmix éhgyomorra, tányérsorrend és 2 liter víz. Csak egy napot kell megcsinálnod egyszerre!";
}
/* ---------- Chat con la Doctora del Truco (aspecto de WhatsApp, responde con IA) ---------- */
const CHAT_MAX = 120;                       // mensajes que se guardan en el teléfono
let chatEnviando = false;
const horaCorta = t => new Date(t).toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" });
const textoChat = s => esc(s).replace(/\n/g, "<br>");
function chatMensajes() {
  if (!Array.isArray(state.chatDoctora) || !state.chatDoctora.length) {
    const nombre = ((state.cuenta && state.cuenta.email) || "").split("@")[0].split(/[._\-+\d]/)[0];
    const n = nombre ? nombre.charAt(0).toUpperCase() + nombre.slice(1) : "";
    state.chatDoctora = [{ rol: "doctora", texto: `Szia${n ? " " + n : ""} 💛 A Trükk Doktornője vagyok, Klaudia asszisztense. Éjjel-nappal itt vagyok, hogy elkísérjelek a 21 napodon.\n\nMesélj, hányadik napnál tartasz, és miben segíthetek ma?`, t: Date.now(), bienvenida: true }];
    save();
  }
  return state.chatDoctora;
}
const SUGERENCIAS = ["Édességre vágyom 🍫", "Melyik turmixot igyam ma?", "Puffadtnak érzem magam", "Születésnapra megyek", "Ezen a héten nem mozdult semmi"];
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
      <button class="wa-back" onclick="go('#/')" aria-label="Vissza">${ic("ChevronLeft")}</button>
      <img class="wa-av" src="assets/doctora.jpg" alt="">
      <div class="wa-who"><p class="n">${esc(CONFIG.DRA)}</p><p class="s" id="wa-estado">elérhető</p></div>
    </header>
    <div class="wa-body" id="wa-body">
      <div class="wa-day"><span>MA</span></div>
      <div class="wa-cifrado">🔒 Az üzenetek privátak. A doktornő Klaudia asszisztense, az ő módszerére tanítva. Nem helyettesíti az orvosodat.</div>
      ${msgs.map(burbuja).join("")}
      <div class="wa-row ella" id="wa-typing" hidden><div class="wa-msg typing"><i></i><i></i><i></i></div></div>
    </div>
    ${soloBienvenida ? `<div class="wa-sug" id="wa-sug">${SUGERENCIAS.map(x => `<button onclick="chatSugerencia(this)">${esc(x)}</button>`).join("")}</div>` : ""}
    <form class="wa-bar" onsubmit="chatEnviar(event)">
      <textarea id="wa-input" rows="1" placeholder="Üzenet" oninput="chatAutoAlto(this)" onkeydown="if(event.key==='Enter'&&!event.shiftKey&&window.innerWidth>700){event.preventDefault();chatEnviar(event)}"></textarea>
      <button class="wa-send" type="submit" aria-label="Küldés"><svg viewBox="0 0 24 24"><path d="M1.1 21.8 23 12 1.1 2.2 1 9.8l15.7 2.2L1 14.2z" fill="currentColor"/></svg></button>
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
  setTimeout(() => { typing.hidden = false; const e = $("#wa-estado"); if (e) e.textContent = "ír…"; chatAbajo(); }, 600);
  chatAbajo();
  let resp;
  await new Promise(r => setTimeout(r, 1400 + Math.random() * 1200));
  resp = { rol: "doctora", texto: respuestaDoctora(texto, historial), t: Date.now() };
  if (!resp) { resp = { rol: "doctora", texto: "Megszakadt a kapcsolat 😕 Küldd el újra az üzenetedet egy perc múlva.", t: Date.now(), error: true }; if (input && !input.value) input.value = texto; }
  msgs.push(resp); state.chatDoctora = msgs.slice(-CHAT_MAX); save();
  typing.hidden = true; const e = $("#wa-estado"); if (e) e.textContent = "elérhető";
  typing.insertAdjacentHTML("beforebegin", burbuja(resp)); chatAbajo();
  chatEnviando = false;
};

/* ---------- Hoja inferior (bottom sheet) ---------- */
let hoja = null;
function abrirHoja(html, titulo) {
  cerrarHoja(true);
  const el = document.createElement("div"); el.className = "sheet-wrap";
  el.innerHTML = `<div class="sheet-bg" onclick="cerrarHoja()"></div><div class="sheet"><div class="handle"></div><div class="head">${titulo ? `<h2 class="truncate">${esc(titulo)}</h2>` : "<span></span>"}<button class="close" onclick="cerrarHoja()" aria-label="Bezárás">${ic("X")}</button></div><div class="content">${html}</div></div>`;
  document.body.appendChild(el); document.body.style.overflow = "hidden"; hoja = el; history.pushState({ overlay: true }, "");
}
window.cerrarHoja = (silencioso) => { if (!hoja) return; hoja.remove(); hoja = null; document.body.style.overflow = ""; if (!silencioso && history.state && history.state.overlay) history.back(); };

/* ---------- Cabeceras ---------- */
function topbarJornada() {
  const premium = esPremium();
  const derecha = premium
    ? `<button class="action" onclick="abrirWhatsApp()"><span class="ic">${WA("")}</span><span>${esc(CONFIG.DRA)}</span></button>
       <button class="action" onclick="abrirEvolucion()"><span class="ic">${ic("Camera", "", 1.8)}</span><span>Fejlődésem</span></button>
       <button class="action" onclick="go('#/regalos')"><span class="ic">${ic("Gift", "", 1.8)}</span><span>Ajándékok</span></button>`
    : `<button class="chip-gift" onclick="go('#/regalos')">${ic("Gift")}<span>Ajándékok</span></button>
       ${CONFIG.CLUB_URL ? `<button class="chip-banner" onclick="go('#/club')">${WA("wa")}<span class="t truncate">${esc(CONFIG.DRA)} a WhatsAppon</span><span class="go">${ic("ChevronRight")}</span></button>` : ""}`;
  return `<header class="topbar"><div class="row"><button class="logo-btn" onclick="go('#/')" aria-label="Vissza a kezdőlapra">${wb(44)}</button>${derecha}</div></header>`;
}
const topbarSimple = (titulo, back = "history.back()") => `<header class="topbar simple"><div class="row"><button class="back-btn" onclick="${back}" aria-label="Vissza">${ic("ChevronLeft")}</button><h1 class="truncate">${esc(titulo)}</h1></div></header>`;
const brand = compact => `<div class="brand ${compact ? "compact" : ""}">${wb(compact ? 52 : 74)}<p class="word">TRÜKK <em>·</em> KLUB</p><div class="divider"><i></i><span>✦</span><i></i></div></div>`;

/* ---------- INICIO ---------- */
function viewHome() {
  const premium = esPremium();
  const cuerpo = premium
    ? `<div class="premium-home">
        <div class="crown">${ic("Crown")}</div>
        <p class="pre">Tagja vagy a</p>
        <h1>Prémium Klubnak</h1>
        <p>És eléred a <b>${esc(CONFIG.DRA)}t a WhatsAppodon</b>.</p>
        <button class="btn-club" onclick="go('#/jornada')">${ic("Crown", "", 1.8)}<span>Belépés a klubomba</span>${ic("ChevronRight", "", 2.2)}</button>
      </div>
      <div style="margin-top:1.25rem">${dietaCard()}${nocheCard()}${extrasCards()}</div>`
    : `<p class="eyebrow">Hozzáféréseim</p>
      <button class="access-card" onclick="go('#/jornada')"><span class="ic">${LEAF}</span><span class="mid"><span class="t">${esc(CONFIG.PROGRAMA)}</span><span class="s">Saját rutinom</span></span>${ic("ChevronRight", "chev")}</button>
      ${dietaCard()}${nocheCard()}${extrasCards()}
      ${CONFIG.CLUB_URL ? `<button class="gold-card" onclick="go('#/club')">
        <span class="wa">${WA("")}</span>
        <span class="pre">Legyen veled</span>
        <span class="big">${esc(CONFIG.DRA)} a WhatsAppodon</span>
        <span class="divider"><i></i><span>✦</span><i></i></span>
        <span class="txt">${esc(CONFIG.PROGRAMA)} megmutatja az utat, a ${esc(CONFIG.DRA)} pedig végigkísér rajta a WhatsAppon.</span>
        <span class="go">${ic("ChevronRight")}</span>
      </button>` : ""}`;
  render(`<div class="screen home">
    <button class="settings" onclick="go('#/perfil')" aria-label="Fiókom">${ic("Settings")}</button>
    ${brand(premium)}
    ${cardInstalar()}
    ${cuerpo}
  </div>`);
}

const dietaCard = () => tieneDieta()
  ? `<button class="access-card dieta" onclick="go('#/dieta')"><span class="ic">${ic("Utensils")}</span><span class="mid"><span class="t">${esc(DIETA.nombre)}</span><span class="s">${esc(DIETA.sub)} · ${diaActual()}. nap</span></span>${ic("ChevronRight", "chev")}</button>`
  : bumpVisible() ? `<button class="access-card locked" onclick="abrirBump()"><span class="ic">${ic("Lock")}</span><span class="mid"><span class="t">${esc(DIETA.nombre)}</span><span class="s">${esc(DIETA.sub)} · ${esc(CONFIG.BUMP.precio)}</span></span>${ic("ChevronRight", "chev")}</button>` : "";

/* ---------- JORNADA (21 días) ---------- */
function viewJornada() {
  const premium = esPremium(); const hoy = diaActual(); const hechos = hoy - 1; const pct = Math.round(hechos / CONFIG.DIAS_PLAN * 100);
  const dias = Array.from({ length: CONFIG.DIAS_PLAN }, (_, i) => i + 1).map(d => {
    const done = d < hoy, today = d === hoy;
    return `<button class="day ${done ? "done" : ""} ${today ? "today" : ""}" onclick="abrirDia(${d})">${today ? `<span class="hoy">Ma</span>` : ""}<span class="l">nap</span><span class="n">${d}</span>${done ? `<span class="chk">${ic("Check")}</span>` : ""}</button>`;
  }).join("");
  const B = CONFIG.BUMP; const bump = bumpVisible() ? `<div style="margin-bottom:1.5rem"><button class="bump-card" onclick="abrirBump()"><span class="ic">${ic(B.icono || "Salad")}</span><span class="mid"><p class="t">${esc(B.titulo)}</p><p class="s">${esc(B.sub)} · ${esc(B.precio)}</p></span>${ic("ChevronRight", "chev")}</button></div>` : "";
  render(`<div class="screen">
    ${topbarJornada()}
    <div class="jornada-body">
      <div class="jornada-head">
        <p class="pre">Az utad</p>
        <h1>21 nap az eredményedért</h1>
        <div class="progress"><div class="track"><i class="fill" style="width:${pct}%"></i></div><span class="n">${hechos} / ${CONFIG.DIAS_PLAN}</span></div>
      </div>
      ${bump}
      ${tieneDieta() ? `<button class="plato-hoy" onclick="abrirDietaDia(${hoy})"><span class="ic">${ic("Utensils")}</span><span class="mid"><p class="t">A mai tányérom · ${hoy}. nap</p><p class="s">${esc(platoDe(hoy))}</p></span>${ic("ChevronRight", "chev")}</button>` : ""}
      <div class="days">${dias}</div>
    </div>
  </div>`);
  bumpAutomatico();
}
window.abrirDia = d => abrirHtml(`dias/dia-${pad2(d)}${esPremium() ? "-premium" : ""}.html`, `${d}. nap`);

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
  abrirHoja(`<div class="bump-hero"><span class="ic">${ic(B.icono || "Salad")}</span><p class="pre">Exkluzív ajánlat neked</p><h2>${esc(B.nombre)}</h2><p>${esc(B.lead)}</p></div>
    <div class="bump-list">${B.incluye.map(i => `<div class="row">${ic("Check")}<p>${esc(i)}</p></div>`).join("")}</div>
    <div class="bump-price"><p class="l">Egyszeri fizetés</p><p class="p">${esc(B.precio)}</p></div>
    <button class="btn gold lg full" style="margin-top:1rem" onclick="irBump()">${esc(B.cta || ("Kérem: " + B.nombre + " – " + B.precio))}</button>
    <button class="bump-no" onclick="cerrarHoja()">Most nem</button><div style="height:.5rem"></div>`);
};
window.irBump = () => {
  state.bump = { ...(state.bump || {}), cerrada: true }; save();
  const u = CONFIG.BUMP.url; const email = state.cuenta?.email ? (u.includes("?") ? "&" : "?") + "e=" + encodeURIComponent(state.cuenta.email) : "";
  window.open(conAtrib(u + email), "_blank", "noopener,noreferrer"); cerrarHoja();
};

/* ---------- DIETA (#/dieta) ---------- */
const PLATOS = window.DIETA_PLATOS || {};   // {n: "Almuerzo · Cena"} lo llena dieta-platos.js
const platoDe = d => PLATOS[d] || "Ebéd és vacsora a tányérsorrend szerint";
function viewDieta() {
  if (!tieneDieta()) { go("#/"); return; }
  const hoy = diaActual(); const hechos = hoy - 1; const pct = Math.round(hechos / CONFIG.DIAS_PLAN * 100);
  const dias = Array.from({ length: CONFIG.DIAS_PLAN }, (_, i) => i + 1).map(d => {
    const done = d < hoy, today = d === hoy;
    return `<button class="day ${done ? "done" : ""} ${today ? "today" : ""}" onclick="abrirDietaDia(${d})">${today ? `<span class="hoy">Ma</span>` : ""}<span class="l">nap</span><span class="n">${d}</span>${done ? `<span class="chk">${ic("Check")}</span>` : ""}</button>`;
  }).join("");
  const mats = DIETA.materiales.map((m, i) => `<button class="list-row" onclick="abrirDietaMat(${i})">${ic(m.icono, "lead")}<span class="t">${esc(m.titulo)}<small>${esc(m.sub)}</small></span>${ic("ChevronRight", "chev")}</button>`).join("");
  render(`<div class="screen">
    ${topbarSimple(DIETA.nombre, "go('#/')")}
    <div class="jornada-body">
      <div class="jornada-head">
        <p class="pre">${esc(DIETA.semanas[hoy <= 7 ? 1 : hoy <= 14 ? 2 : 3])}</p>
        <h1>21 napnyi ebéded és vacsorád</h1>
        <div class="progress"><div class="track"><i class="fill" style="width:${pct}%"></i></div><span class="n">${hechos} / ${CONFIG.DIAS_PLAN}</span></div>
      </div>
      <div class="regla-box"><p class="t">A tányérsorrend</p><div class="r"><span><b>1</b>Zöldség</span><i>›</i><span><b>2</b>Fehérje</span><i>›</i><span><b>3</b>Szénhidrát</span></div></div>
      <button class="plato-hoy" onclick="abrirDietaDia(${hoy})"><span class="ic">${ic("Utensils")}</span><span class="mid"><p class="t">A mai tányérom · ${hoy}. nap</p><p class="s">${esc(platoDe(hoy))}</p></span>${ic("ChevronRight", "chev")}</button>
      <div class="days">${dias}</div>
      <p class="sec-eyebrow" style="margin-top:1.5rem">Anyagok</p>
      <div class="list-card">${mats}</div>
    </div>
  </div>`);
}

/* ---------- EL SECRETO DE LA NOCHE (#/noche) ---------- */
const NOCHE = window.NOCHE || { audios: [], infusiones: [], focos: [], semanas: [] };
const tieneNoche = () => tiene(CONFIG.PRODUCTO_NOCHE);
const nocheCard = () => tieneNoche()
  ? `<button class="access-card noche" onclick="go('#/noche')"><span class="ic">${LUNA}</span><span class="mid"><span class="t">${esc(NOCHE.nombre)}</span><span class="s">Ma este · ${diaActual()}. éjszaka a 21-ből</span></span>${ic("ChevronRight", "chev")}</button>`
  : CONFIG.NOCHE_URL ? `<button class="access-card locked noche-lock" onclick="go('#/noche')"><span class="ic">${ic("Lock")}</span><span class="mid"><span class="t">${esc(NOCHE.nombre)}</span><span class="s">Aludj jobban, kevesebb puffadással · ${esc(CONFIG.NOCHE_PRECIO)}</span></span>${ic("ChevronRight", "chev")}</button>` : "";
// 22/12 (Max): Antojos y Licuados (upsells post-compra) también en «Mis accesos»; abren su propia página.
const extrasCards = () => `<button class="access-card" onclick="location.href='antojos/'"><span class="ic" style="font-size:1.6rem">🍫</span><span class="mid"><span class="t">Édes vágyak cukorcsúcs nélkül</span><span class="s">30 édes recept</span></span>${ic("ChevronRight", "chev")}</button><button class="access-card" onclick="location.href='licuados/'"><span class="ic" style="font-size:1.6rem">🥤</span><span class="mid"><span class="t">30 új turmix</span><span class="s">Minden napra egy másik</span></span>${ic("ChevronRight", "chev")}</button>`;
const LUNA = `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>`;
const DIAS_SEMANA = ["Vasárnap", "Hétfő", "Kedd", "Szerda", "Csütörtök", "Péntek", "Szombat"];
function fechaNoche(n) { const ini = state.cuenta?.inicio ? new Date(state.cuenta.inicio) : new Date(); const d = new Date(ini.getTime()); d.setDate(d.getDate() + n - 1); return d; }
const infusionDe = n => NOCHE.infusiones.find(x => x.dia === DIAS_SEMANA[fechaNoche(n).getDay()]) || NOCHE.infusiones[0];
const audioDe = n => NOCHE.audios[(n - 1) % NOCHE.audios.length];
const nochesHechas = () => (state.noche && state.noche.hechas) || {};
window.marcarNoche = n => { state.noche = state.noche || { hechas: {} }; state.noche.hechas = state.noche.hechas || {}; if (state.noche.hechas[n]) delete state.noche.hechas[n]; else state.noche.hechas[n] = true; save(); viewNoche(location.hash.slice(8)); };
function nocheTop(titulo, atras) {
  return `<header class="noche-top"><button class="wa-back" onclick="${atras || "go('#/noche')"}" aria-label="Vissza">${ic("ChevronLeft")}</button><p class="t truncate">${esc(titulo)}</p></header>`;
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
    ["ritual", "Clock", "A 20 perces rituálé", "Az 5 lépés lefekvés előtt"],
    ["infusiones", "Coffee", "Az éjszaka 7 teája", "A hét minden napjára egy"],
    ["audios", "Headphones", "A 7 elalvást segítő hanganyag", "Nyomd meg a lejátszást, csukd be a szemed"],
    ["cena", "Utensils", "Vacsora a nyugodt alvásért", "Mit és mikor vacsorázz"],
    ["plan", "CalendarDays", "A 21 éjszakás terv", "Minden programnapra egy éjszaka"]
  ];
  render(`<div class="screen noche-screen">
    ${nocheTop(NOCHE.nombre, "go('#/')")}
    <div class="noche-body">
      <div class="noche-hero"><span class="moon">${LUNA}</span><p class="pre">${esc(NOCHE.semanas[n <= 7 ? 0 : n <= 14 ? 1 : 2] || "")}</p><h1>Ma este · ${n}. éjszaka</h1><p class="foco">${esc(NOCHE.focos[n - 1] || "")}</p></div>
      <div class="tonight">
        <button class="tn-row" onclick="go('#/noche/infusiones')"><span class="emo">${inf.emoji}</span><span class="mid"><span class="l">A mai tea · ${esc(inf.dia)}</span><span class="v">${esc(inf.nombre)}</span></span>${ic("ChevronRight", "chev")}</button>
        <button class="tn-row" onclick="abrirAudio(${au.n})"><span class="emo">🎧</span><span class="mid"><span class="l">A ma esti hanganyag</span><span class="v">${au.n} · ${esc(au.titulo)}</span></span>${ic("ChevronRight", "chev")}</button>
        <button class="tn-check ${hecha ? "on" : ""}" onclick="marcarNoche(${n})">${hecha ? ic("CircleCheck") + " Ma este megcsináltam a rituálét" : "Jelöld: ma este megcsináltam a rituálét"}</button>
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
    ["ritual", "A 20 perces rituálé", "Amit lefekvés előtt csinálsz, lépésről lépésre, hogy lekapcsold a kortizolt. Eszközök nélkül, egy forint kiadás nélkül. Plusz egy 10 perces változat azokra az estékre, amikor holtfáradt vagy."],
    ["infusiones", "Az éjszaka 7 teája", "A hét minden napjára egy: hárs, kamilla citromfűvel, citromfű, golgotavirág… Minden kapható a bioboltban, semmi drága."],
    ["audios", "Az elalvást segítő hanganyagok", "Rövid hanganyagok Klaudia hangjával, amiket az ágyban hallgathatsz, hogy elcsendesedjen a pörgő fejed."],
    ["cena", "Vacsora a nyugodt alvásért", "Mit és mikor vacsorázz, hogy az emésztés ne ébresszen fel hajnali 3-kor. És mit tegyél, ha mégis felébredsz."],
    ["plan", "A 21 éjszakás terv", "Minden programnapra egy éjszaka, hogy az alvás az elejétől a végéig együtt dolgozzon a turmixszal."]
  ];
  render(`<div class="screen noche-screen">
    ${nocheTop(NOCHE.nombre, "go('#/')")}
    <div class="noche-body nl">
      <p class="nl-kicker">Csak azoknak, akik már elkezdték Az Inzulintrükköt</p>
      <h1 class="nl-h1">Napközben mindent jól csinálsz… <span>és éjjel elveszíted</span></h1>
      <p class="nl-lead">Ha puffadtan ébredsz, pedig jól ettél, ha hajnali 3-kor pörgő fejjel felriadsz, vagy ha délután mindent megennél, ami a kezed ügyébe kerül, akkor nem azzal van a baj, amit eszel. <b>Hanem azzal, ahogy alszol.</b></p>
      <div class="nl-img"><img src="assets/noche/portada.jpg" alt="Az Éjszaka Titka az alkalmazásban"></div>

      <h2 class="nl-h2">Mi történik, amíg alszol</h2>
      <p class="nl-p">Napközben a turmix segít lejjebb vinni az inzulint. De ha rosszul alszol, a tested <b>kortizolt</b> termel. A kortizol pedig arra utasítja a májat, hogy cukrot engedjen a vérbe.</p>
      <p class="nl-p">Az eredmény: úgy ébredsz, hogy <b>az inzulinod már magas, mielőtt egyetlen falatot ettél volna</b>. Olyan ez, mintha nappal kitisztítanád a lefolyót, éjjel pedig újra eldugítanád. Minden egyes nap.</p>
      <div class="nl-dato"><b>Akár 20 %-kal</b><span>is csökkenhet az inzulinérzékenységed <b>egyetlen</b> rövid éjszaka után. Gondold el, mit tesz évekig tartó rossz alvás.</span></div>
      <div class="nl-msgs">
        <div class="nl-msg">„Klau, mindent jól csinálok, és mégis puffadtan ébredek.”</div>
        <div class="nl-msg">„Hat órát alszom, és fáradtabban kelek fel, mint ahogy lefeküdtem.”</div>
      </div>
      <p class="nl-big">Nem a korod. Nem az akaraterő hiánya. <span>Hanem a kortizol.</span></p>
      <p class="nl-p">És rendbe lehet hozni anélkül, hogy tíz órát kellene aludnod: ha a <b>nap utolsó 20 percében</b> lekapcsolod a kortizolt. Amikor a kortizol lemegy, a tested regeneráló üzemmódba vált: az inzulin csökken, a tested a tartalékait használja energiának, és <b>könnyebbnek érzed magad</b> ébredéskor.</p>

      <h2 class="nl-h2">Mit kapsz</h2>
      ${mods.map((m, i) => `<div class="nl-mod"><img src="assets/noche/${m[0]}.jpg" alt=""><div class="mid"><p class="n">${i + 1}</p><p class="t">${esc(m[1])}</p><p class="d">${esc(m[2])}</p></div></div>`).join("")}
      <p class="nl-p" style="text-align:center">Minden ebben az alkalmazásban, <b>a programod mellett</b>. Ma aktiválod, és már ma este elvégzed az első rituálét.</p>

      <div class="nl-precio">
        <p class="pre">Mennyit ér, hogy puffadás nélkül, alacsony inzulinnal ébredj már reggeli előtt?</p>
        <p class="ancla">Érték: <s>${esc(CONFIG.NOCHE_ANCLA)}</s></p>
        <p class="hoy">Ma, az alkalmazáson belül</p>
        <p class="precio">${esc(CONFIG.NOCHE_PRECIO)}</p>
        <p class="once">Egyszeri fizetés · nincs részlet, nincs előfizetés · örökre a tiéd</p>
      </div>
      <div class="nl-gar">${ic("ShieldCheck")}<div><p class="t">30 napos garancia</p><p class="d">Ha nem alszol jobban, és nem ébredsz könnyebbnek, írj nekünk, és visszaadjuk a pénzed. Kérdések nélkül.</p></div></div>
      <ul class="nl-bullets">${["Azonnali hozzáférés, ugyanebben az alkalmazásban", "Ugyanazzal az e-mail-címmel lépsz be", "Eszközök nélkül, bioboltban kapható hozzávalókkal"].map(b => `<li>${ic("Check")} ${esc(b)}</li>`).join("")}</ul>
      <p class="nl-final">Csinálhatod továbbra is jól napközben, hogy aztán éjjel elveszítsd… vagy elérheted, hogy <b>a tested alvás közben is neked dolgozzon</b>.</p>
      <p class="nl-ya">Már megvetted? <button onclick="accActualizar()">Vásárlásaim frissítése</button></p>
    </div>
    <div class="cta-bar"><button class="cta-gold" onclick="comprarNoche()">${LUNA}<span>HOZZÁADOM AZ ÉJSZAKA TITKÁT A PROGRAMOMHOZ · ${esc(CONFIG.NOCHE_PRECIO)}</span></button></div>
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
  render(`<div class="screen noche-screen">${nocheTop("Az éjszaka 7 teája")}
    <div class="noche-body">
      <p class="lead-noche">A hét minden napjára egy. Mindent megtalálsz a bioboltban vagy a szupermarketben. Langyosan, cukor nélkül idd, 30 perccel lefekvés előtt.</p>
      ${NOCHE.infusiones.map(x => `<div class="infu ${x.dia === hoy ? "hoy" : ""}">
        <div class="head"><span class="emo">${x.emoji}</span><div><p class="dia">${esc(x.dia)}${x.dia === hoy ? ` <b>MA</b>` : ""}</p><p class="n">${esc(x.nombre)}</p></div></div>
        <p class="para">${esc(x.para)}</p>
        <p class="lbl">Hozzávalók</p><ul>${x.ingredientes.map(i => `<li>${esc(i)}</li>`).join("")}</ul>
        <p class="lbl">Elkészítés</p><p class="d">${esc(x.prep)}</p>
        <p class="warn">⚠️ ${esc(x.cuidado)}</p><p class="donde">🛒 ${esc(x.donde)}</p>
      </div>`).join("")}
    </div></div>`);
  setTimeout(() => document.querySelector(".infu.hoy")?.scrollIntoView({ block: "start", behavior: "smooth" }), 250);
}
let audioAbierto = null;
window.abrirAudio = n => { audioAbierto = n; go("#/noche/audios"); setTimeout(() => document.getElementById("au-" + n)?.scrollIntoView({ block: "start", behavior: "smooth" }), 250); };
window.verGuion = n => { const el = document.getElementById("gu-" + n); if (el) el.hidden = !el.hidden; };
function nocheAudios() {
  const src = n => `audios/noche-hu/audio-${pad2(n)}.mp3`;   // HU: carpeta propia (los mp3 de audios/noche/ están en español); si falta el archivo se muestra el texto
  render(`<div class="screen noche-screen">${nocheTop("A 7 elalvást segítő hanganyag")}
    <div class="noche-body">
      <p class="lead-noche">Rövid hanganyagok Klaudia hangjával, hogy elcsendesedjen a pörgő fejed. Feküdj le, kapcsold le a villanyt, nyomd meg a lejátszást, és csukd be a szemed. Ha közben elalszol, működött.</p>
      ${NOCHE.audios.map(a => `<div class="audio-card ${audioAbierto === a.n ? "on" : ""}" id="au-${a.n}">
        <div class="head"><span class="num">${a.n}</span><div class="mid"><p class="t">${esc(a.titulo)}</p><p class="s">${esc(a.para)}</p></div></div>
        <audio controls preload="none" src="${src(a.n)}" data-n="${a.n}"></audio>
        <p class="sin-audio" hidden>A hanganyag hamarosan elérhető lesz. Addig lassan, nyugodtan olvasd el a szövegét.</p>
        <button class="ver-guion" onclick="verGuion(${a.n})">A hanganyag szövege</button>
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
      <p class="sec-eyebrow">A vacsora 3 hibája</p>
      ${C.errores.map((e, i) => `<div class="paso"><span class="num rojo">${i + 1}</span><div class="mid"><p class="t">${esc(e.t)}</p><p class="d">${esc(e.d)}</p></div></div>`).join("")}
      <div class="regla-box" style="margin:1rem 0"><p class="t">A tányérsorrend este is számít</p><p class="d" style="font-size:14px;line-height:1.5;margin-top:.4rem">${esc(C.plato)}</p></div>
      <p class="sec-eyebrow">10 vacsora, ami segít aludni</p>
      <div class="cenas">${C.platos.map((x, i) => `<div class="cena"><span class="n">${i + 1}</span><div><p class="t">${esc(x.n)}</p><p class="d">${esc(x.p)}</p></div></div>`).join("")}</div>
      <div class="corto"><p class="t">${esc(C.despertar.titulo)}</p><ol>${C.despertar.pasos.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
    </div></div>`);
}
function noche21() {
  const hoy = diaActual(); const h = nochesHechas(); const cuantas = Object.keys(h).length;
  const fila = (s) => Array.from({ length: 7 }, (_, i) => s * 7 + i + 1).map(n => `<button class="moon-day ${h[n] ? "done" : ""} ${n === hoy ? "today" : ""} ${n > hoy ? "futura" : ""}" onclick="detalleNoche(${n})"><span>${n}</span>${n === hoy ? "<i>MA</i>" : ""}</button>`).join("");
  render(`<div class="screen noche-screen">${nocheTop("A 21 éjszakás terv")}
    <div class="noche-body">
      <p class="lead-noche">Minden programnapra egy éjszaka, hogy az alvás az elejétől a végéig együtt dolgozzon a turmixszal. Koppints egy éjszakára, és megnézheted, mi a feladat.</p>
      <div class="progress" style="margin:.5rem 0 1.25rem"><div class="track"><i class="fill" style="width:${Math.round(cuantas / 21 * 100)}%"></i></div><span class="n">${cuantas} / 21</span></div>
      ${[0, 1, 2].map(s => `<p class="sec-eyebrow">${esc(NOCHE.semanas[s])}</p><div class="moon-row">${fila(s)}</div>`).join("")}
      <div id="det-noche"></div>
    </div></div>`);
  detalleNoche(hoy);
}
window.detalleNoche = n => {
  const el = document.getElementById("det-noche"); if (!el) return;
  const inf = infusionDe(n), au = audioDe(n), hecha = !!nochesHechas()[n];
  el.innerHTML = `<div class="det"><p class="t">${n}. éjszaka${n === diaActual() ? " · Ma" : ""}</p><p class="d">${esc(NOCHE.focos[n - 1] || "")}</p>
    <p class="d">${inf.emoji} ${esc(inf.nombre)} &nbsp;·&nbsp; 🎧 ${au.n}. hanganyag: ${esc(au.titulo)}</p>
    ${n <= diaActual() ? `<button class="tn-check ${hecha ? "on" : ""}" onclick="marcarNoche(${n})">${hecha ? ic("CircleCheck") + " Kész" : "Megjelölöm késznek"}</button>` : ""}</div>`;
};

/* ---------- REGALOS ---------- */
let ui = { matAbierto: false, grupos: {} };
function viewRegalos() {
  const premium = esPremium();
  const grupo = (id, label, icono, lista) => `<div class="group ${ui.grupos[id] ? "open" : ""}">
      <button class="group-head" onclick="toggleGrupo('${id}')"><span class="ic">${ic(icono)}</span><span class="mid"><span class="t">${esc(label)}</span><span class="s">${lista.length} anyag · koppints a megnyitáshoz</span></span>${ic("ChevronDown", "chev")}</button>
      ${ui.grupos[id] ? `<div class="group-body">${lista.map(m => `<button class="mat-item" onclick="abrirHtml('${m.archivo}', '${esc(m.titulo).replace(/'/g, "\\'")}')"><span class="dot">${ic("ChevronRight")}</span><span class="t truncate">${esc(m.titulo)}</span>${ic("Download", "end")}</button>`).join("")}</div>` : ""}
    </div>`;
  render(`<div class="screen">
    ${topbarSimple("Ajándékok")}
    <div class="regalos-body">
      <p class="intro">A bónuszaid: töltsd le és használd őket, amikor csak szeretnéd.</p>
      <p class="sec-eyebrow">Letölthető</p>
      <div class="stack">${REGALOS.map(r => `<a class="gift-card" href="${r.archivo}" target="_blank" rel="noopener"><span class="ic">${ic("FileText")}</span><span class="mid"><span class="t">${esc(r.titulo)}</span><span class="s">${esc(r.desc)}</span></span><span class="end">${ic("Download")}</span></a>`).join("")}</div>
      ${premium ? `
      <button class="club-mat ${ui.matAbierto ? "open" : ""}" onclick="toggleMat()"><span class="ic">${ic("FolderOpen")}</span><span class="mid"><span class="t">${ic("Sparkles")} A Klub exkluzív anyagai</span><span class="s">${ui.matAbierto ? "Koppints a bezáráshoz" : "Koppints ide a megnyitáshoz"}</span></span>${ic("ChevronDown", "chev")}</button>
      ${ui.matAbierto ? `<div class="stack" style="margin-top:.75rem">
        ${grupo("prot", "Protokollok váratlan helyzetekre", "Umbrella", PROTOCOLOS)}
        ${grupo("rec", "Exkluzív receptek", "GlassWater", RECETAS)}
        ${grupo("rit", "7 perces rituálék", "Flower2", RITUALES)}
      </div>` : ""}` : ""}
    </div>
  </div>`);
}
window.toggleMat = () => { ui.matAbierto = !ui.matAbierto; viewRegalos(); };
window.toggleGrupo = id => { ui.grupos[id] = !ui.grupos[id]; viewRegalos(); };

/* ---------- CLUB (página de oferta del upsell) ---------- */
function viewClub() {
  const v = CONFIG.CLUB_VSL_URL; const esMp4 = /\.(mp4|webm|m4v)(\?|$)/i.test(v);
  const video = !v ? `<div class="placeholder">${ic("Play")}<span>Bemutatkozó videó<br>(feltöltés alatt)</span></div>`
    : esMp4 ? `<video src="${esc(v)}" playsinline controls></video>` : `<iframe src="${esc(v)}" title="Videó" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  const feats = [
    { icon: ic("Gauge"), t: "Protokollok váratlan helyzetekre", s: "Buli, utazás, a hónap nehéz napjai, lustaság: használatra készen." },
    { icon: WA(""), t: `Személyes ${CONFIG.DRA} a WhatsAppon`, s: "Közeli támogatás, sosem vagy egyedül." },
    { icon: ic("Scale"), t: "Fejlődésem", s: "Fotó, testsúly és a közérzeted, napról napra." }
  ];
  render(`<div class="screen">
    ${topbarSimple(CONFIG.DRA)}
    <div class="club-body">
      <div class="club-hero"><div class="wa">${WA("")}</div><h1>${esc(CONFIG.DRA)} a WhatsAppon</h1><p>${esc(CONFIG.PROGRAMA)} megmutatja az utat, a ${esc(CONFIG.DRA)} pedig végigkísér rajta a WhatsAppon.</p></div>
      <div class="video-card"><div class="ratio ${CONFIG.CLUB_VSL_VERTICAL ? "vertical" : ""}">${video}</div></div>
      <p class="video-note">${ic("Play")} Nézd meg a videót, mielőtt döntesz</p>
      <div class="features">${feats.map(f => `<div class="feature"><span class="ic">${f.icon}</span><div><p class="t">${esc(f.t)}</p><p class="s">${esc(f.s)}</p></div></div>`).join("")}</div>
      <div class="price-card"><p class="pre">Teljes hozzáférés</p><p class="price">${esc(CONFIG.CLUB_PRECIO)}</p><p class="once">egyszeri fizetés</p><p class="desc">${esc(CONFIG.DRA)} a 21 nap alatt + protokollok és anyagok örökre.</p><p class="gar">${ic("ShieldCheck")} 7 napos feltétel nélküli garancia</p></div>
      <ul class="bullets">${["Azonnali hozzáférés fizetés után", "Nincs havidíj, nincsenek meglepetések", "Ugyanazzal az e-mail-címmel lépsz be"].map(b => `<li>${ic("Check")} ${esc(b)}</li>`).join("")}</ul>
    </div>
    <div class="cta-bar"><button class="cta-gold" onclick="irClub()">${WA("wa")}<span>Kérem a ${esc(CONFIG.DRA)}t a WhatsAppomra</span></button></div>
  </div>`);
}
window.irClub = () => {
  if (!CONFIG.CLUB_URL) { toast("A Klub fizetési oldala még nincs beállítva.", "info"); return; }
  const email = state.cuenta?.email ? (CONFIG.CLUB_URL.includes("?") ? "&" : "?") + "e=" + encodeURIComponent(state.cuenta.email) : "";
  window.open(conAtrib(CONFIG.CLUB_URL + email), "_blank", "noopener");
};

/* ---------- MI CUENTA ---------- */
function viewPerfil() {
  const c = state.cuenta || {}; const premium = esPremium();
  const nombre = (c.email || "Te").split("@")[0];
  render(`<div class="screen">
    ${topbarSimple("Fiókom")}
    <div class="perfil-body">
      <div class="me-card">${wb(56)}<div class="mid"><p class="name truncate">${esc(nombre)}</p><p class="mail truncate">${esc(c.email || "")}</p><span class="badge ${premium ? "gold" : "verde"}">${premium ? ic("Crown") : ""}${premium ? "Klubtag" : "Alap hozzáférés"}</span></div></div>
      <div class="list-card">
        ${tieneDieta() ? `<button class="list-row" onclick="go('#/dieta')">${ic("Utensils", "lead")}<span class="t">${esc(DIETA.nombre)}<small>21 napnyi ebéded és vacsorád</small></span>${ic("ChevronRight", "chev")}</button>` : ""}
        ${mostrarInstalar() ? `<button class="list-row" onclick="instalarApp()">${ic("Download", "lead")}<span class="t">Az alkalmazás letöltése a telefonomra<small>Ott lesz az ikonja a többi alkalmazásod mellett</small></span>${ic("ChevronRight", "chev")}</button>` : ""}
        <button class="list-row" onclick="accActualizar()">${ic("RefreshCw", "lead")}<span class="t">Vásárlásaim frissítése<small>Ha újabb vásárlásod volt, koppints ide</small></span>${ic("ChevronRight", "chev")}</button>
        ${!premium && CONFIG.CLUB_URL ? `<button class="list-row" onclick="go('#/club')">${ic("Crown", "lead")}<span class="t">A Prémium Klub megismerése</span>${ic("ChevronRight", "chev")}</button>` : ""}
      </div>
      ${c.verificado === false && accesoActivo() ? `<div class="notice">Az e-mail-címed még nincs ellenőrizve. Ha már vásároltál, koppints a „Vásárlásaim frissítése” gombra.</div>` : ""}
      ${!accesoActivo() && CONFIG.CLUB_URL ? `<div class="test-box"><p class="t">${ic("FlaskConical")} Tesztmód – megtekintés mint…</p><div class="grid">
        <button class="opt ${!premium ? "on-verde" : ""}" onclick="pruebaPlan(false)">Alap hozzáférés</button>
        <button class="opt ${premium ? "on-gold" : ""}" onclick="pruebaPlan(true)">Prémium</button>
        <button class="opt ${state.pruebaDieta ? "on-gold" : ""}" onclick="pruebaDieta()">${state.pruebaDieta ? "Étrenddel ✓" : "Étrend nélkül"}</button><button class="opt ${state.pruebaNoche ? "on-gold" : ""}" onclick="pruebaNoche()">${state.pruebaNoche ? "Éjszakával ✓" : "Éjszaka nélkül"}</button></div></div>` : ""}
      <div style="margin-top:1.5rem"><button class="btn outline lg full" onclick="accSalir()">${ic("LogOut")} Kilépés</button></div>
      <p class="version">${esc(CONFIG.MARCA)} · ${esc(CONFIG.VERSION)}</p>
    </div>
  </div>`);
}
window.pruebaNoche = () => { state.pruebaNoche = !state.pruebaNoche; save(); toast(state.pruebaNoche ? "Most már megvan Az Éjszaka Titka 🌙" : "Most nincs meg Az Éjszaka Titka"); viewPerfil(); };
window.pruebaDieta = () => { state.pruebaDieta = !state.pruebaDieta; save(); toast(state.pruebaDieta ? "Most már megvan az Inzulinbarát Étrend 🍽️" : "Most nincs meg az Étrend"); viewPerfil(); };
window.pruebaPlan = (premium) => { state.pruebaPremium = premium; save(); toast(premium ? "Most már Klubtag vagy 💛" : "Most alap hozzáférésed van"); viewPerfil(); };

/* ---------- Instalar la app en el celular (ícono en la pantalla de inicio) ---------- */
// Android/Chrome: botón propio con el aviso nativo (beforeinstallprompt). iPhone: Apple no lo permite, mostramos los 3 pasos de Safari.
// Dentro de Instagram/Facebook/TikTok/etc. no se puede instalar: avisamos y damos el link para abrirlo en el navegador.
let avisoInstalar = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); avisoInstalar = e; if (location.hash === "" || location.hash === "#/") { if (state.cuenta) viewHome(); } });
window.addEventListener("appinstalled", () => { state.instalada = true; save(); avisoInstalar = null; toast("Kész! Már ott az alkalmazás a telefonodon 💛"); if (state.cuenta && (location.hash === "" || location.hash === "#/")) viewHome(); });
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
  if (/GSA\//i.test(UA)) return "a Google alkalmazás";
  if (esAndroid() && /; wv\)/.test(UA)) return "ez az alkalmazás";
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
    <div class="mid"><p class="t">Töltsd le az alkalmazást a telefonodra</p><p class="s">Ott lesz az ikonja a többi alkalmazásod mellett, és egyből beléphetsz, nem kell a linket keresgélned.</p></div>
    <div class="acciones"><button class="btn gold sm" onclick="instalarApp()">📲 Letöltés</button><button class="btn ghost sm" onclick="ocultarInstalar()">Most nem</button></div>
  </div>`;
}
window.ocultarInstalar = () => { state.instalarOculto = Date.now(); save(); viewHome(); };
const paso = (n, icono, txt) => `<div class="paso"><span class="n">${n}</span><span class="txt">${txt}</span>${icono ? `<span class="pic">${icono}</span>` : ""}</div>`;
window.instalarApp = async () => {
  if (enApp()) { toast("Már az alkalmazást használod 💛"); return; }
  const interno = navegadorInterno();
  const link = location.origin + location.pathname + (state.cuenta?.email ? "?e=" + encodeURIComponent(state.cuenta.email) : "");
  if (interno) {
    const chrome = esAndroid() ? `<a class="btn gold lg full" href="intent://${location.host}${location.pathname}${state.cuenta?.email ? "?e=" + encodeURIComponent(state.cuenta.email) : ""}#Intent;scheme=https;package=com.android.chrome;end">Megnyitás Chrome-ban</a>` : "";
    abrirHoja(`<div class="install-sheet">
      <p class="lead">Az alkalmazást most itt nézed: <b>${esc(interno)}</b>, innen nem lehet letölteni. Nyisd meg ${esIOS() ? "a <b>Safari</b>" : "a <b>Chrome</b>"} böngészőben:</p>
      ${chrome}
      ${paso(1, SVG_MENU, `Koppints a <b>három pöttyre</b> (fent vagy lent, jobb oldalt).`)}
      ${paso(2, "", `Válaszd a <b>„Megnyitás böngészőben”</b>${esIOS() ? " vagy a <b>„Megnyitás Safariban”</b>" : " vagy a <b>„Megnyitás Chrome-ban”</b>"} lehetőséget.`)}
      ${paso(3, "", `Ott koppints újra a <b>📲 Letöltés</b> gombra.`)}
      <p class="o">Nem látod ezt a lehetőséget? Másold ki a linket, és illeszd be ${esIOS() ? "a Safariba" : "a Chrome-ba"}:</p>
      <button class="btn outline lg full" onclick="copiarLinkApp('${esc(link)}')">${ic("FileText")} Az alkalmazás linkjének másolása</button>
    </div>`, "Az alkalmazás letöltése");
    return;
  }
  if (avisoInstalar) {                                   // Android/Chrome: aviso nativo
    avisoInstalar.prompt();
    const r = await avisoInstalar.userChoice.catch(() => null); avisoInstalar = null;
    if (r && r.outcome === "accepted") { state.instalada = true; save(); toast("Kész! Keresd az „Inzulintrükk Klub” ikont a telefonodon 💛"); viewHome(); }
    return;
  }
  if (esIOS()) {
    // En iPhone la app instalada no comparte la memoria de Safari: guardamos el correo en el link para que entre sola la primera vez
    if (state.cuenta?.email) history.replaceState(history.state, "", location.pathname + "?e=" + encodeURIComponent(state.cuenta.email) + location.hash);
    const safari = !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(UA);
    abrirHoja(`<div class="install-sheet">
      ${safari ? "" : `<p class="lead">iPhone-on érdemes a <b>Safariból</b> csinálni. Ha nem látod a lehetőséget, másold ki a linket, és nyisd meg Safariban.</p>`}
      ${paso(1, SVG_COMPARTIR, `Koppints a <b>Megosztás</b> gombra (a négyzet a felfelé mutató nyíllal), lent a képernyő közepén.`)}
      ${paso(2, SVG_AGREGAR, `Görgess lejjebb, és koppints a <b>„Főképernyőhöz adás”</b> lehetőségre.`)}
      ${paso(3, "", `Jobb fent koppints a <b>„Hozzáadás”</b> gombra. Kész! Megjelenik az <b>Inzulintrükk Klub</b> ikon az alkalmazásaid mellett.`)}
      <img class="install-icono" src="icons/icon-192.png" alt="Az Inzulintrükk Klub ikonja">
      <button class="btn soft lg full" onclick="marcarInstalada()">Hozzáadtam ✓</button>
      ${safari ? "" : `<button class="btn outline lg full" style="margin-top:.5rem" onclick="copiarLinkApp('${esc(link)}')">${ic("FileText")} Link másolása</button>`}
    </div>`, "Töltsd le az alkalmazást");
    return;
  }
  abrirHoja(`<div class="install-sheet">
    ${paso(1, SVG_MENU, `Koppints a Chrome jobb felső sarkában lévő <b>három pöttyre</b>.`)}
    ${paso(2, SVG_AGREGAR, `Válaszd az <b>„Alkalmazás telepítése”</b> vagy a <b>„Hozzáadás a kezdőképernyőhöz”</b> lehetőséget.`)}
    ${paso(3, "", `Erősítsd meg a <b>„Telepítés”</b> gombbal. Ott lesz az <b>Inzulintrükk Klub</b> ikon az alkalmazásaid mellett.`)}
    <img class="install-icono" src="icons/icon-192.png" alt="Az Inzulintrükk Klub ikonja">
    <button class="btn soft lg full" onclick="marcarInstalada()">Telepítettem ✓</button>
  </div>`, "Töltsd le az alkalmazást");
};
window.marcarInstalada = () => { state.instalada = true; save(); cerrarHoja(); toast("Szuper! Mostantól az ikonnal lépj be 💛"); viewHome(); };
window.copiarLinkApp = async (link) => {
  try { await navigator.clipboard.writeText(link); toast("Link kimásolva. Illeszd be a böngészőbe 💛"); }
  catch (e) { prompt("Másold ki ezt a linket, és illeszd be a böngészőbe:", link); }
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
  render(`<div class="splash"><span class="cs-round">TK</span></div>`);
  const eLink = new URLSearchParams(location.search).get("e");   // la app instalada en iPhone arranca con ?e=correo (no comparte la memoria de Safari)
  setTimeout(() => { router(); setTimeout(reverificarSilencioso, 1500);
    if (eLink && !state.cuenta && eLink.includes("@")) { acc.email = eLink.trim().toLowerCase(); viewAcceso(); accBuscar(); }
    if (enApp() && !state.instalada) { state.instalada = true; save(); }
  }, 120);   // la app pinta enseguida; la re-verificación va después y en segundo plano
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
});
