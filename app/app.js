/* =====================================================================
   Club del Truco de la Insulina — app.js
   Réplica en JavaScript plano (sin React, sin compilar) de la app brasileña
   "Clube do Segredo". Rutas por hash: #/ (inicio), #/jornada, #/regalos,
   #/club, #/perfil. Acceso por correo de compra (sin contraseña), igual que
   la app de Ayuno Reset: la app consulta una planilla de Google vía Apps Script.
   ===================================================================== */

/* ---------- CONFIG: lo que puedes tocar sin leer el resto ---------- */
const CONFIG = {
  MARCA: "Club de l'Astuce",
  PROGRAMA: "L'Astuce Insuline",
  DRA: "Docteure de l'Astuce",                 // cómo se llama la guía del Club (el original: "Dra. do Segredo")
  VERSION: "version 1.2",

  // --- Acceso por correo de compra (ver integracion/LEEME-integracion.md) ---
  ACCESS_URL: "https://script.google.com/macros/s/AKfycbz0zsbgcORjtZs5egRx_QvSNgWDB2K1EhE4amqcOEw2V-V2gtCLo9oOcASZ_nZEfeKOZQ/exec",   // Web App de Apps Script (planilla "Compras Truco Insulina"), conectada el 2026-10-16. Vacío = modo de prueba.
  PRODUCTO_BASE: "secreto_insulina",       // clave del producto principal en la planilla
  PRODUCTO_CLUB: "club_secreto",           // clave del upsell (Club Premium) en la planilla
  PRODUCTO_DIETA: "dieta_anti_insulina",   // clave del OTO 1 La Dieta Anti-Insulina (OTO y downsell desbloquean lo mismo)
  PRODUCTO_NOCHE: "secreto_noche",         // clave del OTO 2 El Secreto de la Noche (OTO y downsell desbloquean lo mismo)
  NOCHE_URL: "",   // HU: sin venta dentro de la app (antes checkout en español)   // checkout de El Secreto de la Noche dentro de la app (2026-10-01)
  NOCHE_PRECIO: "39,90 €",
  NOCHE_ANCLA: "79,90 €",
  DIAS_PLAN: 21,

  // --- Club Premium (upsell dentro de la app; página #/club) ---
  CLUB_URL: "",   // HU: sin Club Premium (vacío = entradas ocultas)   // checkout de la Doctora en la tienda del Truco (cambiado 2026-10-03; antes tereset). Vacío = el botón avisa que todavía no está disponible
  CLUB_PRECIO: "64,90 €",                // precio del Club (OTO 2 "La Doctora del Truco en tu WhatsApp") decidido el 2026-09-17; antes $ 11.299
  CLUB_VSL_URL: "vsl-club.html?v=2",       // VSL del Club: reproductor VTurb, vive en vsl-club.html (cargado el 2026-09-29). También acepta embed de Panda/YouTube o .mp4. Vacío = recuadro "video pendiente"
  CLUB_VSL_VERTICAL: true,                 // el VSL del OTO 2 se graba en 9:16 (decidido 2026-09-17)
  WHATSAPP: "",                            // número de la Dra. para miembros del Club, ej. "5491122334455" (sin +). Vacío = el botón avisa
  WHATSAPP_TEXTO: "Bonjour docteure, je fais partie du Club. Je t'écris au sujet de ma routine.",
  WHATSAPP_REAL: false,                    // false = el botón de la Doctora abre el chat dentro de la app (sin Meta). true = abre WhatsApp con el número de arriba

  // --- Oferta interna que aparece en la Jornada (como "Salada de pote" en la app brasileña): La Dieta Anti-Insulina ---
  // Se muestra solo a quien NO compró la Dieta (ni en el OTO ni en el downsell). Sin VSL: tarjeta dorada → hoja con ítems, precio y botón al checkout.
  BUMP: {
    activo: true,
    producto: "dieta_anti_insulina",       // si la planilla devuelve esta clave, la tarjeta y la hoja desaparecen
    icono: "Utensils",
    titulo: "Le Plan Repas Anti-Pics",
    nombre: "Le Plan Repas Anti-Pics",
    sub: "Mange de tout, sans pic de glycémie",
    lead: "21 jours de déjeuners et de dîners qui ne réveillent pas l'insuline. Sans renoncer à tes plats de tous les jours, ni même aux pâtes.",
    incluye: ["Les déjeuners et dîners des 21 jours (42 plats de tous les jours)", "La règle de l'ordre de l'assiette", "La liste de courses de la semaine + 15 équivalences", "La carte d'urgence + 7 plats en 10 minutes"],
    precio: "59,90 €",                 // precio dentro de la app (decidido 2026-09-16)
    cta: "Je veux le Plan Repas pour 59,90 €",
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
const wb = (size = 44) => `<span class="wb" style="width:${size}px;height:${size}px"><span style="font-size:${size * .4}px">CA</span></span>`;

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
        <p class="login-quote">Tu n'es pas seule.<br>Pas de pression, juste une direction.</p>
      </div>
      <div class="login-card">
        <h2>Bienvenue 💛</h2>
        <p class="lead">Connecte-toi avec l'adresse e-mail utilisée pour ton achat. Pas de mot de passe : ton e-mail, c'est ton accès.</p>
        <form id="f-acceso" style="margin-top:1.25rem" onsubmit="accBuscar(event)">
          <div class="field-row">${ic("Mail")}<input class="input-bare" id="f-email" type="email" inputmode="email" autocomplete="email" placeholder="Ton e-mail d'achat" value="${esc(acc.email)}" required></div>
          ${acc.estado === "error" ? `<div class="notice">${esc(acc.msg)}</div>` : ""}
          ${acc.estado === "ok" ? `<div class="notice ok">${esc(acc.msg)}</div>` : ""}
          <button class="btn gold lg full" type="submit" style="margin-top:1.25rem" ${acc.cargando ? "disabled" : ""}>${acc.cargando ? ic("LoaderCircle", "spin") + "Nous cherchons ton achat…" : "Entrer " + ic("ArrowRight")}</button>
          ${acc.cargando ? `<p id="acc-espera" class="login-help" style="margin-top:.75rem">Cela prend quelques secondes. Ne ferme pas et n'actualise pas la page.</p>` : ""}
        </form>
        <p class="login-help">${acc.estado === "error" ? `Tu as acheté avec une autre adresse ? Essaie avec celle-là. Si tu ne la trouves pas, écris-nous et on t'active l'accès.` : `Tu viens d'acheter ? L'activation peut prendre quelques minutes.`}</p>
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
  if (!email.includes("@")) { toast("Saisis d'abord ton adresse e-mail.", "info"); return; }
  acc.email = email;
  const entrar = (msg, tipo) => { acc = { email: "", estado: "form", msg: "", cargando: false }; toast(msg, tipo); if (location.hash === "#/") router(); else location.hash = "#/"; };
  if (!accesoActivo()) { guardarCuenta(email, [CONFIG.PRODUCTO_BASE], false); entrar("Mode test : accès ouvert 💛", "gold"); return; }
  acc.cargando = true; acc.estado = "form"; viewAcceso();
  const aviso = setTimeout(() => { const el = $("#acc-espera"); if (el) el.textContent = "On y est presque : nous cherchons encore ton achat. Ne ferme pas la page."; }, 7000);
  try {
    const r = await consultarAcceso(email);
    clearTimeout(aviso); acc.cargando = false;
    if (r.ok && r.encontrado && r.productos.includes(CONFIG.PRODUCTO_BASE)) {
      guardarCuenta(email, r.productos, true, r.fecha);
      entrar("Nous avons trouvé ton achat ! Bienvenue 💛"); return;
    }
    acc.estado = "error"; acc.msg = "Nous ne trouvons aucun achat avec cette adresse e-mail. Vérifie que c'est bien celle utilisée pour payer.";
  } catch (e) { clearTimeout(aviso); acc.cargando = false; acc.estado = "error"; acc.msg = "Ça prend plus de temps que d'habitude. Appuie à nouveau sur « Entrer » : ton e-mail est déjà saisi."; }
  viewAcceso();
};
window.accActualizar = async () => {
  const c = state.cuenta; if (!c?.email) { accSalir(); return; }
  if (!accesoActivo()) { toast("Mode test : aucun tableau connecté.", "info"); return; }
  toast("Nous vérifions tes achats…", "info");
  try {
    const r = await consultarAcceso(c.email);
    if (r.ok && r.encontrado) { const antes = (c.productos || []).join(); guardarCuenta(c.email, r.productos, true, r.fecha); toast(antes !== r.productos.join() ? "C'est fait ! Tes accès ont été mis à jour 💛" : "Tes achats sont à jour."); router(); }
    else toast("Aucun achat n'apparaît encore avec cette adresse.", "info");
  } catch (e) { toast("Connexion impossible. Réessaie.", "info"); }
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
  { titulo: "Tisanes légèreté", desc: "La recette complète des tisanes", archivo: "regalos/suero-de-la-delgadez-tes.pdf" },
  { titulo: "20 smoothies légers", desc: "Des smoothies pratiques pour tous les jours", archivo: "regalos/20-licuados-adelgazantes.pdf" },
  { titulo: "20 recettes détox", desc: "Pour dégonfler et te sentir plus fraîche", archivo: "regalos/20-recetas-detox.pdf" },
  { titulo: "40 desserts", desc: "Des douceurs amies du métabolisme", archivo: "regalos/40-postres-metabolismo.pdf" },
  { titulo: "Astuces pour avancer plus vite", desc: "Pour progresser plus facilement", archivo: "regalos/tips-para-acelerar.pdf" }
];
const PROTOCOLOS = ["Matin", "Soir", "Fête", "Voyage", "Invitations", "Flemme et fatigue", "Repas à emporter", "Week-end", "SPM et cycle", "Stress et anxiété"]
  .map((t, i) => ({ titulo: t, archivo: `materiales/protocolos/protocolo-${pad2(i + 1)}.html` }));
const RECETAS = ["Eau aubergine et citron", "Smoothie carotte et gingembre", "Smoothie banane verte et cannelle", "Jus betterave et orange", "Jus pastèque et menthe", "Eau concombre et menthe", "Jus ananas et curcuma", "Jus raisin noir et cannelle", "Jus fraise et chia", "Limonade gingembre et menthe", "Smoothie papaye et lin", "Smoothie betterave et pomme", "Smoothie fruit de la passion et avoine", "Jus carotte et orange"]
  .map((t, i) => ({ titulo: t, archivo: `materiales/recetas/receta-${pad2(i + 1)}.html` }));
const RITUALES = ["Activer la circulation", "Dégonfler", "Soulager les douleurs", "Stimuler le transit", "Se sentir plus légère"]
  .map((t, i) => ({ titulo: t, archivo: `materiales/rituales/ritual-${pad2(i + 1)}.html` }));

/* ---------- La Dieta Anti-Insulina (OTO 1): módulo para quien la compró ---------- */
const DIETA = {
  nombre: "Le Plan Repas Anti-Pics", sub: "21 jours de déjeuners et de dîners",
  semanas: { 1: "Semaine 1 · Remise à zéro", 2: "Semaine 2 · Activation", 3: "Semaine 3 · Consolidation" },
  materiales: [
    { titulo: "La règle de l'ordre de l'assiette", sub: "L'astuce de 10 secondes", icono: "Utensils", archivo: "dieta/regla.html" },
    { titulo: "Liste de courses de la semaine", sub: "3 semaines + 15 équivalences", icono: "FileText", archivo: "dieta/compras.html" },
    { titulo: "Carte d'urgence", sub: "Pizzeria, grill, traiteur, livraison", icono: "Umbrella", archivo: "dieta/emergencia.html" },
    { titulo: "7 plats en 10 minutes", sub: "Pour les jours où tu rentres épuisée", icono: "Sparkles", archivo: "dieta/rapidos.html" }
  ]
};
const tieneDieta = () => tiene(CONFIG.PRODUCTO_DIETA);
window.abrirDietaDia = d => abrirHtml(`dieta/dia-${pad2(d)}.html`, `Jour ${d} · Mon assiette`);
window.abrirDietaMat = i => { const m = DIETA.materiales[i]; abrirHtml(m.archivo, m.titulo); };

/* ---------- Visor de páginas HTML (días, protocolos, recetas, rituales, evolución) ---------- */
let visor = null;
window.abrirHtml = (src, titulo) => {
  cerrarHtml(true);
  const el = document.createElement("div"); el.className = "viewer";
  el.innerHTML = `<header><button class="vback" onclick="cerrarHtml()" aria-label="Retour">${ic("ChevronLeft")}</button><p class="vtitle truncate">${esc(titulo)}</p><button class="vprint" onclick="imprimirHtml()" aria-label="Imprimer ou enregistrer en PDF">${ic("Printer")} Imprimer</button></header><iframe src="${esc(src)}" title="${esc(titulo)}"></iframe>`;
  document.body.appendChild(el); document.body.style.overflow = "hidden"; visor = el;
  history.pushState({ overlay: true }, "");
  const fr = el.querySelector("iframe");
  fr.onload = () => {
    try {
      const w = fr.contentWindow, d = fr.contentDocument; if (!w || !d) return;
      // Las páginas llaman a sendPrompt('Volver' | 'Regalos' | 'Club' | 'Evolución' | 'Dra.')
      w.sendPrompt = (txt) => {
        const c = (txt || "").toLowerCase();
        if (c.includes("volver") || c.includes("voltar") || c.includes("vissza") || c.includes("retour")) return cerrarHtml();
        if (c.includes("regalo") || c.includes("presente") || c.includes("ajándék") || c.includes("cadeau")) { cerrarHtml(); go("#/regalos"); return; }
        if (c.includes("club") || c.includes("premium") || c.includes("klub")) { cerrarHtml(); go("#/club"); return; }
        if (c.includes("evoluci") || c.includes("fejlőd") || c.includes("évolution") || c.includes("evolution")) { cerrarHtml(); setTimeout(abrirEvolucion, 50); return; }
        if (c.includes("dra") || c.includes("whatsapp") || c.includes("doktor") || c.includes("docteur")) { cerrarHtml(); abrirWhatsApp(); return; }
        if (c.includes("regla") || c.includes("szabály") || c.includes("tányérsorrend") || c.includes("règle") || c.includes("regle") || c.includes("ordre de l")) { cerrarHtml(true); setTimeout(() => abrirDietaMat(0), 30); return; }
        if (c.includes("compra") || c.includes("bevásárl") || c.includes("courses")) { cerrarHtml(true); setTimeout(() => abrirDietaMat(1), 30); return; }
        if (c.includes("emergencia") || c.includes("vészhelyzet") || c.includes("urgence")) { cerrarHtml(true); setTimeout(() => abrirDietaMat(2), 30); return; }
        if (c.includes("rápido") || c.includes("rapido") || c.includes("10 perc") || c.includes("rapide") || c.includes("10 minutes")) { cerrarHtml(true); setTimeout(() => abrirDietaMat(3), 30); return; }
        if (c.includes("dieta") || c.includes("étrend") || c.includes("plan repas")) { cerrarHtml(); go("#/dieta"); return; }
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
window.abrirEvolucion = () => abrirHtml("evolucion.html", "Mon évolution");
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
    [/dulce|antojo|chocolate|postre|azucar|golosina|edes|csoki|sutemeny|desszert|nassol|sovarg|cukor|sucre|sucré|fringale|gateau|dessert|bonbon|grignot/, "Les envies de sucré, c'est l'insuline qui réclame du sucre rapide 🍫 Essaie ça : bois ton smoothie de l'Astuce, attends 15 minutes et mange quelque chose de protéiné (un œuf, un yaourt nature ou une poignée d'oléagineux). Si tu as encore envie de sucré, choisis l'un des 40 desserts dans Mes cadeaux : ils sont pensés pour ne pas déclencher de pic. Tu peux le faire ! 💛"],
    [/hinchad|inflamad|panza dura|gases|digest|retencion|retengo|puffad|felfuv|felfuj|gazos|emeszt|vizvisszatart|gonfl|ballonn|ventre|retention/, "Les ballonnements diminuent souvent dès les premiers jours si tu es régulière 💧 Aujourd'hui : bois le smoothie à jeun, ajoute 2 litres d'eau, évite les farines blanches et les sodas, et essaie le rituel « Dégonfler » dans Ressources. Si tu te sens lourde le soir, l'infusion du soir aide beaucoup."],
    [/cumple|fiesta|asado|salida|restaurant|evento|casamiento|reunion|szulinap|buli|parti|lakodalom|eskuvo|etterem|vendeg|unnep|karacsony|grill|anniversaire|fete|soiree|mariage|resto|repas de famille|noel|apero|barbecue/, "Profite sans culpabiliser ! 🎉 Trois clés : 1) bois le smoothie avant de partir, 2) commence toujours par la salade ou la viande, et garde le pain et le dessert pour la fin, 3) le lendemain, reprends ta routine normale sans compenser. Dans Ressources, tu as le protocole « Fête » avec tout le pas à pas."],
    [/no baje|no bajo|estancad|no adelgaz|igual peso|mismo peso|no funciona|nem fogy|nem megy le|ugyanannyi|megallt|nem mukodik|nem mozdul|stagn|bloque|rien ne bouge|marche pas|fonctionne pas|pas perdu/, "C'est très courant de stagner quelques jours : le corps s'adapte avant de relâcher à nouveau 💪 Faisons le point : tu bois le smoothie tous les jours à la même heure ? Tu dors au moins 7 heures ? Tu respectes l'ordre de l'assiette (légumes → protéines → féculents) ? Fie-toi aussi à ton tour de taille et à tes vêtements, pas seulement à la balance : souvent, on le sent d'abord dans le jean."],
    [/que (truco|mezcla|tomo)|cual tomo|receta|preparo|licuado|ingrediente|recept|turmix|mit igyak|melyik|hozzavalo|recette|smoothie|astuce|quel|ingredient|prepar/, "Pour aujourd'hui (jour " + dia + "), je te conseille le smoothie de base de l'Astuce à jeun, et une recette de Ressources → Recettes en milieu d'après-midi 🥤 Si tu te lasses, alterne entre l'eau concombre et menthe, le jus ananas et curcuma ou le smoothie papaye et lin."],
    [/hambre|ansiedad|ansiosa|picoteo|como mucho|ehes|eheseg|szorong|falatoz|sokat eszem|farkaseh|faim|anxi|stress|je mange trop|craque/, "Quand tu as très faim, il manque presque toujours des protéines ou du sommeil 😊 Ajoute des protéines à chaque repas, bois de l'eau avant de manger et ne saute pas le déjeuner. Si les fringales arrivent le soir, le protocole « Stress et anxiété » de Ressources va t'aider."],
    [/dormir|sueno|insomnio|cansad|energia|fiaca|pereza|alvas|aludni|alszom|almatlan|faradt|lusta|dormir|sommeil|insomni|fatigu|energie|flemme/, "Le repos est essentiel pour que l'insuline baisse 🌙 Essaie de dîner 2 heures avant de te coucher, d'éteindre les écrans 20 minutes avant et de boire une infusion apaisante. Si tu manques d'énergie dans la journée, regarde le protocole « Flemme et fatigue » dans Ressources."],
    [/medic|pastilla|diabet|presion|embaraz|lactanc|tiroides|enfermedad|gyogyszer|tabletta|cukorbeteg|vernyomas|terhes|szoptat|pajzsmirigy|betegseg|orvos|medicament|traitement|diabete|tension|enceinte|allait|thyroide|maladie|medecin/, "Ça, tu dois absolument en parler à ton médecin traitant 🩺 Moi, je t'accompagne pour la routine et les habitudes, mais je ne remplace pas une consultation médicale. Ne modifie jamais un traitement sans l'avis de ton médecin."],
    [/hola|buen dia|buenas|como estas|szia|sziasztok|hello|jo reggelt|jo napot|hogy vagy|bonjour|salut|coucou|bonsoir|ca va/, "Coucou ! 💛 Ça me fait plaisir de te lire. Aujourd'hui, tu es au jour " + dia + " sur 21. Raconte-moi : comment tu t'es sentie hier avec le smoothie et avec tes repas ?"],
    [/gracias|genial|buenisimo|perfecto|joya|koszi|koszonom|szuper|tokeletes|klassz|merci|super|genial|parfait/, "Avec plaisir ! 💛 Continue comme ça, tu avances très bien. Je suis là quand tu as besoin de moi."]
  ];
  for (const [re, r] of R) if (re.test(t)) return r;
  return "Je t'écoute 💛 Pour mieux t'aider, dis-m'en un peu plus : à quel jour de la routine tu en es, et qu'est-ce qui est le plus difficile en ce moment (envies de sucré, faim, ballonnements, organiser tes repas) ? En attendant, souviens-toi : smoothie à jeun, ordre de l'assiette et 2 litres d'eau. Un jour à la fois !";
}
/* ---------- Chat con la Doctora del Truco (aspecto de WhatsApp, responde con IA) ---------- */
const CHAT_MAX = 120;                       // mensajes que se guardan en el teléfono
let chatEnviando = false;
const horaCorta = t => new Date(t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
const textoChat = s => esc(s).replace(/\n/g, "<br>");
function chatMensajes() {
  if (!Array.isArray(state.chatDoctora) || !state.chatDoctora.length) {
    const nombre = ((state.cuenta && state.cuenta.email) || "").split("@")[0].split(/[._\-+\d]/)[0];
    const n = nombre ? nombre.charAt(0).toUpperCase() + nombre.slice(1) : "";
    state.chatDoctora = [{ rol: "doctora", texto: `Coucou${n ? " " + n : ""} 💛 Je suis la Docteure de l'Astuce, l'assistante de Claudia. Je suis là 24 h/24 pour t'accompagner pendant tes 21 jours.\n\nDis-moi, à quel jour de la routine tu en es, et en quoi je peux t'aider aujourd'hui ?`, t: Date.now(), bienvenida: true }];
    save();
  }
  return state.chatDoctora;
}
const SUGERENCIAS = ["J'ai envie de sucré 🍫", "Quel smoothie je bois aujourd'hui ?", "Je me sens gonflée", "J'ai un anniversaire", "Rien n'a bougé cette semaine"];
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
      <button class="wa-back" onclick="go('#/')" aria-label="Retour">${ic("ChevronLeft")}</button>
      <img class="wa-av" src="assets/doctora.jpg" alt="">
      <div class="wa-who"><p class="n">${esc(CONFIG.DRA)}</p><p class="s" id="wa-estado">en ligne</p></div>
    </header>
    <div class="wa-body" id="wa-body">
      <div class="wa-day"><span>AUJOURD'HUI</span></div>
      <div class="wa-cifrado">🔒 Les messages sont privés. La docteure est l'assistante de Claudia, formée à sa méthode. Elle ne remplace pas ton médecin.</div>
      ${msgs.map(burbuja).join("")}
      <div class="wa-row ella" id="wa-typing" hidden><div class="wa-msg typing"><i></i><i></i><i></i></div></div>
    </div>
    ${soloBienvenida ? `<div class="wa-sug" id="wa-sug">${SUGERENCIAS.map(x => `<button onclick="chatSugerencia(this)">${esc(x)}</button>`).join("")}</div>` : ""}
    <form class="wa-bar" onsubmit="chatEnviar(event)">
      <textarea id="wa-input" rows="1" placeholder="Message" oninput="chatAutoAlto(this)" onkeydown="if(event.key==='Enter'&&!event.shiftKey&&window.innerWidth>700){event.preventDefault();chatEnviar(event)}"></textarea>
      <button class="wa-send" type="submit" aria-label="Envoyer"><svg viewBox="0 0 24 24"><path d="M1.1 21.8 23 12 1.1 2.2 1 9.8l15.7 2.2L1 14.2z" fill="currentColor"/></svg></button>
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
  setTimeout(() => { typing.hidden = false; const e = $("#wa-estado"); if (e) e.textContent = "écrit…"; chatAbajo(); }, 600);
  chatAbajo();
  let resp;
  await new Promise(r => setTimeout(r, 1400 + Math.random() * 1200));
  resp = { rol: "doctora", texto: respuestaDoctora(texto, historial), t: Date.now() };
  if (!resp) { resp = { rol: "doctora", texto: "La connexion a été coupée 😕 Renvoie ton message dans une minute.", t: Date.now(), error: true }; if (input && !input.value) input.value = texto; }
  msgs.push(resp); state.chatDoctora = msgs.slice(-CHAT_MAX); save();
  typing.hidden = true; const e = $("#wa-estado"); if (e) e.textContent = "en ligne";
  typing.insertAdjacentHTML("beforebegin", burbuja(resp)); chatAbajo();
  chatEnviando = false;
};

/* ---------- Hoja inferior (bottom sheet) ---------- */
let hoja = null;
function abrirHoja(html, titulo) {
  cerrarHoja(true);
  const el = document.createElement("div"); el.className = "sheet-wrap";
  el.innerHTML = `<div class="sheet-bg" onclick="cerrarHoja()"></div><div class="sheet"><div class="handle"></div><div class="head">${titulo ? `<h2 class="truncate">${esc(titulo)}</h2>` : "<span></span>"}<button class="close" onclick="cerrarHoja()" aria-label="Fermer">${ic("X")}</button></div><div class="content">${html}</div></div>`;
  document.body.appendChild(el); document.body.style.overflow = "hidden"; hoja = el; history.pushState({ overlay: true }, "");
}
window.cerrarHoja = (silencioso) => { if (!hoja) return; hoja.remove(); hoja = null; document.body.style.overflow = ""; if (!silencioso && history.state && history.state.overlay) history.back(); };

/* ---------- Cabeceras ---------- */
function topbarJornada() {
  const premium = esPremium();
  const derecha = premium
    ? `<button class="action" onclick="abrirWhatsApp()"><span class="ic">${WA("")}</span><span>${esc(CONFIG.DRA)}</span></button>
       <button class="action" onclick="abrirEvolucion()"><span class="ic">${ic("Camera", "", 1.8)}</span><span>Mon évolution</span></button>
       <button class="action" onclick="go('#/regalos')"><span class="ic">${ic("Gift", "", 1.8)}</span><span>Cadeaux</span></button>`
    : `<button class="chip-gift" onclick="go('#/regalos')">${ic("Gift")}<span>Cadeaux</span></button>
       ${CONFIG.CLUB_URL ? `<button class="chip-banner" onclick="go('#/club')">${WA("wa")}<span class="t truncate">${esc(CONFIG.DRA)} sur WhatsApp</span><span class="go">${ic("ChevronRight")}</span></button>` : ""}`;
  return `<header class="topbar"><div class="row"><button class="logo-btn" onclick="go('#/')" aria-label="Retour à l'accueil">${wb(44)}</button>${derecha}</div></header>`;
}
const topbarSimple = (titulo, back = "history.back()") => `<header class="topbar simple"><div class="row"><button class="back-btn" onclick="${back}" aria-label="Retour">${ic("ChevronLeft")}</button><h1 class="truncate">${esc(titulo)}</h1></div></header>`;
const brand = compact => `<div class="brand ${compact ? "compact" : ""}">${wb(compact ? 52 : 74)}<p class="word">CLUB <em>·</em> ASTUCE</p><div class="divider"><i></i><span>✦</span><i></i></div></div>`;

/* ---------- INICIO ---------- */
function viewHome() {
  const premium = esPremium();
  const cuerpo = premium
    ? `<div class="premium-home">
        <div class="crown">${ic("Crown")}</div>
        <p class="pre">Tu fais partie du</p>
        <h1>Club Premium</h1>
        <p>Et tu as accès à la <b>${esc(CONFIG.DRA)} sur ton WhatsApp</b>.</p>
        <button class="btn-club" onclick="go('#/jornada')">${ic("Crown", "", 1.8)}<span>Accéder à mon club</span>${ic("ChevronRight", "", 2.2)}</button>
      </div>
      <div style="margin-top:1.25rem">${dietaCard()}${nocheCard()}${extrasCards()}</div>`
    : `<p class="eyebrow">Mes accès</p>
      <button class="access-card" onclick="go('#/jornada')"><span class="ic">${LEAF}</span><span class="mid"><span class="t">${esc(CONFIG.PROGRAMA)}</span><span class="s">Ma routine</span></span>${ic("ChevronRight", "chev")}</button>
      ${dietaCard()}${nocheCard()}${extrasCards()}
      ${CONFIG.CLUB_URL ? `<button class="gold-card" onclick="go('#/club')">
        <span class="wa">${WA("")}</span>
        <span class="pre">Aie la</span>
        <span class="big">${esc(CONFIG.DRA)} sur ton WhatsApp</span>
        <span class="divider"><i></i><span>✦</span><i></i></span>
        <span class="txt">${esc(CONFIG.PROGRAMA)} te montre le chemin ; la ${esc(CONFIG.DRA)} le parcourt avec toi sur WhatsApp.</span>
        <span class="go">${ic("ChevronRight")}</span>
      </button>` : ""}`;
  render(`<div class="screen home">
    <button class="settings" onclick="go('#/perfil')" aria-label="Mon compte">${ic("Settings")}</button>
    ${brand(premium)}
    ${cardInstalar()}
    ${cuerpo}
  </div>`);
}

const dietaCard = () => tieneDieta()
  ? `<button class="access-card dieta" onclick="go('#/dieta')"><span class="ic">${ic("Utensils")}</span><span class="mid"><span class="t">${esc(DIETA.nombre)}</span><span class="s">${esc(DIETA.sub)} · Jour ${diaActual()}</span></span>${ic("ChevronRight", "chev")}</button>`
  : bumpVisible() ? `<button class="access-card locked" onclick="abrirBump()"><span class="ic">${ic("Lock")}</span><span class="mid"><span class="t">${esc(DIETA.nombre)}</span><span class="s">${esc(DIETA.sub)} · ${esc(CONFIG.BUMP.precio)}</span></span>${ic("ChevronRight", "chev")}</button>` : "";

/* ---------- JORNADA (21 días) ---------- */
function viewJornada() {
  const premium = esPremium(); const hoy = diaActual(); const hechos = hoy - 1; const pct = Math.round(hechos / CONFIG.DIAS_PLAN * 100);
  const dias = Array.from({ length: CONFIG.DIAS_PLAN }, (_, i) => i + 1).map(d => {
    const done = d < hoy, today = d === hoy;
    return `<button class="day ${done ? "done" : ""} ${today ? "today" : ""}" onclick="abrirDia(${d})">${today ? `<span class="hoy">Auj.</span>` : ""}<span class="l">jour</span><span class="n">${d}</span>${done ? `<span class="chk">${ic("Check")}</span>` : ""}</button>`;
  }).join("");
  const B = CONFIG.BUMP; const bump = bumpVisible() ? `<div style="margin-bottom:1.5rem"><button class="bump-card" onclick="abrirBump()"><span class="ic">${ic(B.icono || "Salad")}</span><span class="mid"><p class="t">${esc(B.titulo)}</p><p class="s">${esc(B.sub)} · ${esc(B.precio)}</p></span>${ic("ChevronRight", "chev")}</button></div>` : "";
  render(`<div class="screen">
    ${topbarJornada()}
    <div class="jornada-body">
      <div class="jornada-head">
        <p class="pre">Ton parcours</p>
        <h1>21 jours pour ton résultat</h1>
        <div class="progress"><div class="track"><i class="fill" style="width:${pct}%"></i></div><span class="n">${hechos} / ${CONFIG.DIAS_PLAN}</span></div>
      </div>
      ${bump}
      ${tieneDieta() ? `<button class="plato-hoy" onclick="abrirDietaDia(${hoy})"><span class="ic">${ic("Utensils")}</span><span class="mid"><p class="t">Mon assiette du jour · Jour ${hoy}</p><p class="s">${esc(platoDe(hoy))}</p></span>${ic("ChevronRight", "chev")}</button>` : ""}
      <div class="days">${dias}</div>
    </div>
  </div>`);
  bumpAutomatico();
}
window.abrirDia = d => abrirHtml(`dias/dia-${pad2(d)}${esPremium() ? "-premium" : ""}.html`, `Jour ${d}`);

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
  abrirHoja(`<div class="bump-hero"><span class="ic">${ic(B.icono || "Salad")}</span><p class="pre">Offre exclusive pour toi</p><h2>${esc(B.nombre)}</h2><p>${esc(B.lead)}</p></div>
    <div class="bump-list">${B.incluye.map(i => `<div class="row">${ic("Check")}<p>${esc(i)}</p></div>`).join("")}</div>
    <div class="bump-price"><p class="l">Paiement unique</p><p class="p">${esc(B.precio)}</p></div>
    <button class="btn gold lg full" style="margin-top:1rem" onclick="irBump()">${esc(B.cta || ("Je le veux : " + B.nombre + " – " + B.precio))}</button>
    <button class="bump-no" onclick="cerrarHoja()">Pas maintenant</button><div style="height:.5rem"></div>`);
};
window.irBump = () => {
  state.bump = { ...(state.bump || {}), cerrada: true }; save();
  const u = CONFIG.BUMP.url; const email = state.cuenta?.email ? (u.includes("?") ? "&" : "?") + "e=" + encodeURIComponent(state.cuenta.email) : "";
  window.open(conAtrib(u + email), "_blank", "noopener,noreferrer"); cerrarHoja();
};

/* ---------- DIETA (#/dieta) ---------- */
const PLATOS = window.DIETA_PLATOS || {};   // {n: "Almuerzo · Cena"} lo llena dieta-platos.js
const platoDe = d => PLATOS[d] || "Déjeuner et dîner selon l'ordre de l'assiette";
function viewDieta() {
  if (!tieneDieta()) { go("#/"); return; }
  const hoy = diaActual(); const hechos = hoy - 1; const pct = Math.round(hechos / CONFIG.DIAS_PLAN * 100);
  const dias = Array.from({ length: CONFIG.DIAS_PLAN }, (_, i) => i + 1).map(d => {
    const done = d < hoy, today = d === hoy;
    return `<button class="day ${done ? "done" : ""} ${today ? "today" : ""}" onclick="abrirDietaDia(${d})">${today ? `<span class="hoy">Auj.</span>` : ""}<span class="l">jour</span><span class="n">${d}</span>${done ? `<span class="chk">${ic("Check")}</span>` : ""}</button>`;
  }).join("");
  const mats = DIETA.materiales.map((m, i) => `<button class="list-row" onclick="abrirDietaMat(${i})">${ic(m.icono, "lead")}<span class="t">${esc(m.titulo)}<small>${esc(m.sub)}</small></span>${ic("ChevronRight", "chev")}</button>`).join("");
  render(`<div class="screen">
    ${topbarSimple(DIETA.nombre, "go('#/')")}
    <div class="jornada-body">
      <div class="jornada-head">
        <p class="pre">${esc(DIETA.semanas[hoy <= 7 ? 1 : hoy <= 14 ? 2 : 3])}</p>
        <h1>Tes 21 jours de déjeuners et de dîners</h1>
        <div class="progress"><div class="track"><i class="fill" style="width:${pct}%"></i></div><span class="n">${hechos} / ${CONFIG.DIAS_PLAN}</span></div>
      </div>
      <div class="regla-box"><p class="t">L'ordre de l'assiette</p><div class="r"><span><b>1</b>Légumes</span><i>›</i><span><b>2</b>Protéines</span><i>›</i><span><b>3</b>Féculents</span></div></div>
      <button class="plato-hoy" onclick="abrirDietaDia(${hoy})"><span class="ic">${ic("Utensils")}</span><span class="mid"><p class="t">Mon assiette du jour · Jour ${hoy}</p><p class="s">${esc(platoDe(hoy))}</p></span>${ic("ChevronRight", "chev")}</button>
      <div class="days">${dias}</div>
      <p class="sec-eyebrow" style="margin-top:1.5rem">Ressources</p>
      <div class="list-card">${mats}</div>
    </div>
  </div>`);
}

/* ---------- EL SECRETO DE LA NOCHE (#/noche) ---------- */
const NOCHE = window.NOCHE || { audios: [], infusiones: [], focos: [], semanas: [] };
const tieneNoche = () => tiene(CONFIG.PRODUCTO_NOCHE);
const nocheCard = () => tieneNoche()
  ? `<button class="access-card noche" onclick="go('#/noche')"><span class="ic">${LUNA}</span><span class="mid"><span class="t">${esc(NOCHE.nombre)}</span><span class="s">Ce soir · nuit ${diaActual()} sur 21</span></span>${ic("ChevronRight", "chev")}</button>`
  : CONFIG.NOCHE_URL ? `<button class="access-card locked noche-lock" onclick="go('#/noche')"><span class="ic">${ic("Lock")}</span><span class="mid"><span class="t">${esc(NOCHE.nombre)}</span><span class="s">Dors mieux, moins gonflée · ${esc(CONFIG.NOCHE_PRECIO)}</span></span>${ic("ChevronRight", "chev")}</button>` : "";
// 22/12 (Max): Antojos y Licuados (upsells post-compra) también en «Mis accesos»; abren su propia página.
const extrasCards = () => `<button class="access-card" onclick="location.href='antojos/'"><span class="ic" style="font-size:1.6rem">🍫</span><span class="mid"><span class="t">Envies sucrées sans pic</span><span class="s">30 recettes</span></span>${ic("ChevronRight", "chev")}</button><button class="access-card" onclick="location.href='licuados/'"><span class="ic" style="font-size:1.6rem">🥤</span><span class="mid"><span class="t">30 nouveaux smoothies</span><span class="s">Un différent pour chaque jour</span></span>${ic("ChevronRight", "chev")}</button>`;
const LUNA = `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>`;
const DIAS_SEMANA = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
function fechaNoche(n) { const ini = state.cuenta?.inicio ? new Date(state.cuenta.inicio) : new Date(); const d = new Date(ini.getTime()); d.setDate(d.getDate() + n - 1); return d; }
const infusionDe = n => NOCHE.infusiones.find(x => x.dia === DIAS_SEMANA[fechaNoche(n).getDay()]) || NOCHE.infusiones[0];
const audioDe = n => NOCHE.audios[(n - 1) % NOCHE.audios.length];
const nochesHechas = () => (state.noche && state.noche.hechas) || {};
window.marcarNoche = n => { state.noche = state.noche || { hechas: {} }; state.noche.hechas = state.noche.hechas || {}; if (state.noche.hechas[n]) delete state.noche.hechas[n]; else state.noche.hechas[n] = true; save(); viewNoche(location.hash.slice(8)); };
function nocheTop(titulo, atras) {
  return `<header class="noche-top"><button class="wa-back" onclick="${atras || "go('#/noche')"}" aria-label="Retour">${ic("ChevronLeft")}</button><p class="t truncate">${esc(titulo)}</p></header>`;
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
    ["ritual", "Clock", "Le rituel des 20 minutes", "Les 5 étapes avant de te coucher"],
    ["infusiones", "Coffee", "Les 7 infusions de la nuit", "Une pour chaque jour de la semaine"],
    ["audios", "Headphones", "Les 7 audios pour dormir", "Appuie sur lecture, ferme les yeux"],
    ["cena", "Utensils", "Le dîner qui te laisse dormir", "Quoi dîner et à quelle heure"],
    ["plan", "CalendarDays", "Le plan des 21 nuits", "Une nuit pour chaque jour de ton programme"]
  ];
  render(`<div class="screen noche-screen">
    ${nocheTop(NOCHE.nombre, "go('#/')")}
    <div class="noche-body">
      <div class="noche-hero"><span class="moon">${LUNA}</span><p class="pre">${esc(NOCHE.semanas[n <= 7 ? 0 : n <= 14 ? 1 : 2] || "")}</p><h1>Ce soir · Nuit ${n}</h1><p class="foco">${esc(NOCHE.focos[n - 1] || "")}</p></div>
      <div class="tonight">
        <button class="tn-row" onclick="go('#/noche/infusiones')"><span class="emo">${inf.emoji}</span><span class="mid"><span class="l">L'infusion du jour · ${esc(inf.dia)}</span><span class="v">${esc(inf.nombre)}</span></span>${ic("ChevronRight", "chev")}</button>
        <button class="tn-row" onclick="abrirAudio(${au.n})"><span class="emo">🎧</span><span class="mid"><span class="l">L'audio de ce soir</span><span class="v">${au.n} · ${esc(au.titulo)}</span></span>${ic("ChevronRight", "chev")}</button>
        <button class="tn-check ${hecha ? "on" : ""}" onclick="marcarNoche(${n})">${hecha ? ic("CircleCheck") + " Ce soir, j'ai fait mon rituel" : "Coche : ce soir, j'ai fait mon rituel"}</button>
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
    ["ritual", "Le rituel des 20 minutes", "Ce que tu fais avant de te coucher, étape par étape, pour éteindre le cortisol. Sans appareil, sans dépenser un centime. Et une version de 10 minutes pour les soirs où tu es épuisée."],
    ["infusiones", "Les 7 infusions de la nuit", "Une pour chaque jour de la semaine : tilleul, camomille et verveine, mélisse, passiflore… Tout se trouve en magasin bio, rien de cher."],
    ["audios", "Les audios pour dormir", "De courts audios avec la voix de Claudia, à écouter au lit pour calmer la tête qui tourne à mille."],
    ["cena", "Le dîner qui te laisse dormir", "Quoi dîner et à quelle heure pour que la digestion ne te réveille pas à 3 h du matin. Et quoi faire si tu te réveilles quand même."],
    ["plan", "Le plan des 21 nuits", "Une nuit pour chaque jour de ton programme, pour que le sommeil accompagne le smoothie du début à la fin."]
  ];
  render(`<div class="screen noche-screen">
    ${nocheTop(NOCHE.nombre, "go('#/')")}
    <div class="noche-body nl">
      <p class="nl-kicker">Réservé à celles qui ont déjà commencé L'Astuce Insuline</p>
      <h1 class="nl-h1">Tu fais tout bien le jour… <span>et tu le perds la nuit</span></h1>
      <p class="nl-lead">Si tu te lèves gonflée alors que tu as bien mangé, si tu te réveilles à 3 h du matin la tête qui tourne à mille ou si l'après-midi tu mangerais tout ce qui te tombe sous la main, le problème n'est pas ce que tu manges. <b>C'est ta façon de dormir.</b></p>
      <div class="nl-img"><img src="assets/noche/portada.jpg" alt="Le Secret de la Nuit dans l'application"></div>

      <h2 class="nl-h2">Ce qui se passe pendant que tu dors</h2>
      <p class="nl-p">Pendant la journée, le smoothie t'aide à faire baisser l'insuline. Mais quand tu dors mal, ton corps libère du <b>cortisol</b>. Et le cortisol ordonne au foie de lâcher du sucre dans le sang.</p>
      <p class="nl-p">Résultat : tu te lèves avec <b>l'insuline déjà haute avant d'avoir avalé une seule bouchée</b>. C'est comme déboucher l'évier le jour et le reboucher la nuit. Tous les jours.</p>
      <div class="nl-dato"><b>Près de 20 %</b><span>: c'est ce que peut perdre ta sensibilité à l'insuline après <b>une seule</b> nuit trop courte. Imagine des années de mauvais sommeil.</span></div>
      <div class="nl-msgs">
        <div class="nl-msg">« Clau, je fais tout bien et je me lève quand même gonflée. »</div>
        <div class="nl-msg">« Je dors six heures et je me réveille plus fatiguée qu'au coucher. »</div>
      </div>
      <p class="nl-big">Ce n'est pas l'âge. Ce n'est pas un manque de volonté. <span>C'est le cortisol.</span></p>
      <p class="nl-p">Et ça se règle sans dormir dix heures : en éteignant le cortisol pendant les <b>20 dernières minutes de la journée</b>. Quand le cortisol baisse, ton corps passe en mode réparation : l'insuline baisse, ton corps puise dans ses réserves pour l'énergie et tu te réveilles <b>plus légère</b>.</p>

      <h2 class="nl-h2">Ce que tu trouves à l'intérieur</h2>
      ${mods.map((m, i) => `<div class="nl-mod"><img src="assets/noche/${m[0]}.jpg" alt=""><div class="mid"><p class="n">${i + 1}</p><p class="t">${esc(m[1])}</p><p class="d">${esc(m[2])}</p></div></div>`).join("")}
      <p class="nl-p" style="text-align:center">Tout est dans cette application, <b>à côté de ton programme</b>. Tu l'actives aujourd'hui et dès ce soir tu fais ton premier rituel.</p>

      <div class="nl-precio">
        <p class="pre">Combien vaut un réveil sans ballonnements, avec l'insuline basse avant le petit-déjeuner ?</p>
        <p class="ancla">Valeur : <s>${esc(CONFIG.NOCHE_ANCLA)}</s></p>
        <p class="hoy">Aujourd'hui, dans l'application</p>
        <p class="precio">${esc(CONFIG.NOCHE_PRECIO)}</p>
        <p class="once">Paiement unique · sans abonnement · à toi pour toujours</p>
      </div>
      <div class="nl-gar">${ic("ShieldCheck")}<div><p class="t">Garantie de 30 jours</p><p class="d">Si tu ne dors pas mieux et que tu ne te réveilles pas plus légère, écris-nous et on te rembourse. Sans questions.</p></div></div>
      <ul class="nl-bullets">${["Accès immédiat, dans cette même application", "Tu te connectes avec le même e-mail", "Sans appareil, avec des ingrédients de magasin bio"].map(b => `<li>${ic("Check")} ${esc(b)}</li>`).join("")}</ul>
      <p class="nl-final">Tu peux continuer à tout bien faire le jour et le perdre la nuit… ou faire en sorte que <b>ton corps travaille pour toi même pendant que tu dors</b>.</p>
      <p class="nl-ya">Tu l'as déjà acheté ? <button onclick="accActualizar()">Actualiser mes achats</button></p>
    </div>
    <div class="cta-bar"><button class="cta-gold" onclick="comprarNoche()">${LUNA}<span>J'AJOUTE LE SECRET DE LA NUIT À MON PROGRAMME · ${esc(CONFIG.NOCHE_PRECIO)}</span></button></div>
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
  render(`<div class="screen noche-screen">${nocheTop("Les 7 infusions de la nuit")}
    <div class="noche-body">
      <p class="lead-noche">Une pour chaque jour de la semaine. Tout se trouve en magasin bio ou au supermarché. À boire tiède, sans sucre, 30 minutes avant de te coucher.</p>
      ${NOCHE.infusiones.map(x => `<div class="infu ${x.dia === hoy ? "hoy" : ""}">
        <div class="head"><span class="emo">${x.emoji}</span><div><p class="dia">${esc(x.dia)}${x.dia === hoy ? ` <b>AUJOURD'HUI</b>` : ""}</p><p class="n">${esc(x.nombre)}</p></div></div>
        <p class="para">${esc(x.para)}</p>
        <p class="lbl">Ingrédients</p><ul>${x.ingredientes.map(i => `<li>${esc(i)}</li>`).join("")}</ul>
        <p class="lbl">Préparation</p><p class="d">${esc(x.prep)}</p>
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
  render(`<div class="screen noche-screen">${nocheTop("Les 7 audios pour dormir")}
    <div class="noche-body">
      <p class="lead-noche">De courts audios avec la voix de Claudia pour calmer la tête qui tourne à mille. Allonge-toi, éteins la lumière, appuie sur lecture et ferme les yeux. Si tu t'endors avant la fin, c'est que ça a marché.</p>
      ${NOCHE.audios.map(a => `<div class="audio-card ${audioAbierto === a.n ? "on" : ""}" id="au-${a.n}">
        <div class="head"><span class="num">${a.n}</span><div class="mid"><p class="t">${esc(a.titulo)}</p><p class="s">${esc(a.para)}</p></div></div>
        <audio controls preload="none" src="${src(a.n)}" data-n="${a.n}"></audio>
        <p class="sin-audio" hidden>L'audio sera bientôt disponible. En attendant, lis son texte lentement, tranquillement.</p>
        <button class="ver-guion" onclick="verGuion(${a.n})">Le texte de l'audio</button>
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
      <p class="sec-eyebrow">Les 3 erreurs du dîner</p>
      ${C.errores.map((e, i) => `<div class="paso"><span class="num rojo">${i + 1}</span><div class="mid"><p class="t">${esc(e.t)}</p><p class="d">${esc(e.d)}</p></div></div>`).join("")}
      <div class="regla-box" style="margin:1rem 0"><p class="t">L'ordre de l'assiette compte aussi le soir</p><p class="d" style="font-size:14px;line-height:1.5;margin-top:.4rem">${esc(C.plato)}</p></div>
      <p class="sec-eyebrow">10 dîners qui aident à dormir</p>
      <div class="cenas">${C.platos.map((x, i) => `<div class="cena"><span class="n">${i + 1}</span><div><p class="t">${esc(x.n)}</p><p class="d">${esc(x.p)}</p></div></div>`).join("")}</div>
      <div class="corto"><p class="t">${esc(C.despertar.titulo)}</p><ol>${C.despertar.pasos.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
    </div></div>`);
}
function noche21() {
  const hoy = diaActual(); const h = nochesHechas(); const cuantas = Object.keys(h).length;
  const fila = (s) => Array.from({ length: 7 }, (_, i) => s * 7 + i + 1).map(n => `<button class="moon-day ${h[n] ? "done" : ""} ${n === hoy ? "today" : ""} ${n > hoy ? "futura" : ""}" onclick="detalleNoche(${n})"><span>${n}</span>${n === hoy ? "<i>AUJ.</i>" : ""}</button>`).join("");
  render(`<div class="screen noche-screen">${nocheTop("Le plan des 21 nuits")}
    <div class="noche-body">
      <p class="lead-noche">Une nuit pour chaque jour de ton programme, pour que le sommeil accompagne le smoothie du début à la fin. Appuie sur une nuit pour voir ce qu'il y a à faire.</p>
      <div class="progress" style="margin:.5rem 0 1.25rem"><div class="track"><i class="fill" style="width:${Math.round(cuantas / 21 * 100)}%"></i></div><span class="n">${cuantas} / 21</span></div>
      ${[0, 1, 2].map(s => `<p class="sec-eyebrow">${esc(NOCHE.semanas[s])}</p><div class="moon-row">${fila(s)}</div>`).join("")}
      <div id="det-noche"></div>
    </div></div>`);
  detalleNoche(hoy);
}
window.detalleNoche = n => {
  const el = document.getElementById("det-noche"); if (!el) return;
  const inf = infusionDe(n), au = audioDe(n), hecha = !!nochesHechas()[n];
  el.innerHTML = `<div class="det"><p class="t">Nuit ${n}${n === diaActual() ? " · Aujourd'hui" : ""}</p><p class="d">${esc(NOCHE.focos[n - 1] || "")}</p>
    <p class="d">${inf.emoji} ${esc(inf.nombre)} &nbsp;·&nbsp; 🎧 Audio ${au.n} : ${esc(au.titulo)}</p>
    ${n <= diaActual() ? `<button class="tn-check ${hecha ? "on" : ""}" onclick="marcarNoche(${n})">${hecha ? ic("CircleCheck") + " Fait" : "Marquer comme fait"}</button>` : ""}</div>`;
};

/* ---------- REGALOS ---------- */
let ui = { matAbierto: false, grupos: {} };
function viewRegalos() {
  const premium = esPremium();
  const grupo = (id, label, icono, lista) => `<div class="group ${ui.grupos[id] ? "open" : ""}">
      <button class="group-head" onclick="toggleGrupo('${id}')"><span class="ic">${ic(icono)}</span><span class="mid"><span class="t">${esc(label)}</span><span class="s">${lista.length} ressources · appuie pour ouvrir</span></span>${ic("ChevronDown", "chev")}</button>
      ${ui.grupos[id] ? `<div class="group-body">${lista.map(m => `<button class="mat-item" onclick="abrirHtml('${m.archivo}', '${esc(m.titulo).replace(/'/g, "\\'")}')"><span class="dot">${ic("ChevronRight")}</span><span class="t truncate">${esc(m.titulo)}</span>${ic("Download", "end")}</button>`).join("")}</div>` : ""}
    </div>`;
  render(`<div class="screen">
    ${topbarSimple("Mes cadeaux")}
    <div class="regalos-body">
      <p class="intro">Tes bonus : télécharge-les et utilise-les quand tu veux.</p>
      <p class="sec-eyebrow">À télécharger</p>
      <div class="stack">${REGALOS.map(r => `<a class="gift-card" href="${r.archivo}" target="_blank" rel="noopener"><span class="ic">${ic("FileText")}</span><span class="mid"><span class="t">${esc(r.titulo)}</span><span class="s">${esc(r.desc)}</span></span><span class="end">${ic("Download")}</span></a>`).join("")}</div>
      ${premium ? `
      <button class="club-mat ${ui.matAbierto ? "open" : ""}" onclick="toggleMat()"><span class="ic">${ic("FolderOpen")}</span><span class="mid"><span class="t">${ic("Sparkles")} Ressources exclusives du Club</span><span class="s">${ui.matAbierto ? "Appuie pour fermer" : "Appuie ici pour ouvrir"}</span></span>${ic("ChevronDown", "chev")}</button>
      ${ui.matAbierto ? `<div class="stack" style="margin-top:.75rem">
        ${grupo("prot", "Protocoles pour les imprévus", "Umbrella", PROTOCOLOS)}
        ${grupo("rec", "Recettes exclusives", "GlassWater", RECETAS)}
        ${grupo("rit", "Rituels de 7 minutes", "Flower2", RITUALES)}
      </div>` : ""}` : ""}
    </div>
  </div>`);
}
window.toggleMat = () => { ui.matAbierto = !ui.matAbierto; viewRegalos(); };
window.toggleGrupo = id => { ui.grupos[id] = !ui.grupos[id]; viewRegalos(); };

/* ---------- CLUB (página de oferta del upsell) ---------- */
function viewClub() {
  const v = CONFIG.CLUB_VSL_URL; const esMp4 = /\.(mp4|webm|m4v)(\?|$)/i.test(v);
  const video = !v ? `<div class="placeholder">${ic("Play")}<span>Vidéo de présentation<br>(en cours de mise en ligne)</span></div>`
    : esMp4 ? `<video src="${esc(v)}" playsinline controls></video>` : `<iframe src="${esc(v)}" title="Vidéo" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  const feats = [
    { icon: ic("Gauge"), t: "Protocoles pour les imprévus", s: "Fête, voyage, jours difficiles du mois, flemme : prêts à l'emploi." },
    { icon: WA(""), t: `${CONFIG.DRA} personnelle sur WhatsApp`, s: "Un accompagnement proche, tu n'es jamais seule." },
    { icon: ic("Scale"), t: "Mon évolution", s: "Photo, poids et ton ressenti, jour après jour." }
  ];
  render(`<div class="screen">
    ${topbarSimple(CONFIG.DRA)}
    <div class="club-body">
      <div class="club-hero"><div class="wa">${WA("")}</div><h1>${esc(CONFIG.DRA)} sur WhatsApp</h1><p>${esc(CONFIG.PROGRAMA)} te montre le chemin ; la ${esc(CONFIG.DRA)} le parcourt avec toi sur WhatsApp.</p></div>
      <div class="video-card"><div class="ratio ${CONFIG.CLUB_VSL_VERTICAL ? "vertical" : ""}">${video}</div></div>
      <p class="video-note">${ic("Play")} Regarde la vidéo avant de décider</p>
      <div class="features">${feats.map(f => `<div class="feature"><span class="ic">${f.icon}</span><div><p class="t">${esc(f.t)}</p><p class="s">${esc(f.s)}</p></div></div>`).join("")}</div>
      <div class="price-card"><p class="pre">Accès complet</p><p class="price">${esc(CONFIG.CLUB_PRECIO)}</p><p class="once">paiement unique</p><p class="desc">La ${esc(CONFIG.DRA)} pendant les 21 jours + protocoles et ressources pour toujours.</p><p class="gar">${ic("ShieldCheck")} Garantie sans condition de 7 jours</p></div>
      <ul class="bullets">${["Accès immédiat après le paiement", "Pas d'abonnement, pas de surprise", "Tu te connectes avec le même e-mail"].map(b => `<li>${ic("Check")} ${esc(b)}</li>`).join("")}</ul>
    </div>
    <div class="cta-bar"><button class="cta-gold" onclick="irClub()">${WA("wa")}<span>Je veux la ${esc(CONFIG.DRA)} sur mon WhatsApp</span></button></div>
  </div>`);
}
window.irClub = () => {
  if (!CONFIG.CLUB_URL) { toast("La page de paiement du Club n'est pas encore configurée.", "info"); return; }
  const email = state.cuenta?.email ? (CONFIG.CLUB_URL.includes("?") ? "&" : "?") + "e=" + encodeURIComponent(state.cuenta.email) : "";
  window.open(conAtrib(CONFIG.CLUB_URL + email), "_blank", "noopener");
};

/* ---------- MI CUENTA ---------- */
function viewPerfil() {
  const c = state.cuenta || {}; const premium = esPremium();
  const nombre = (c.email || "Toi").split("@")[0];
  render(`<div class="screen">
    ${topbarSimple("Mon compte")}
    <div class="perfil-body">
      <div class="me-card">${wb(56)}<div class="mid"><p class="name truncate">${esc(nombre)}</p><p class="mail truncate">${esc(c.email || "")}</p><span class="badge ${premium ? "gold" : "verde"}">${premium ? ic("Crown") : ""}${premium ? "Membre du Club" : "Accès de base"}</span></div></div>
      <div class="list-card">
        ${tieneDieta() ? `<button class="list-row" onclick="go('#/dieta')">${ic("Utensils", "lead")}<span class="t">${esc(DIETA.nombre)}<small>Tes 21 jours de déjeuners et de dîners</small></span>${ic("ChevronRight", "chev")}</button>` : ""}
        ${mostrarInstalar() ? `<button class="list-row" onclick="instalarApp()">${ic("Download", "lead")}<span class="t">Installer l'application sur mon téléphone<small>Son icône sera à côté de tes autres applications</small></span>${ic("ChevronRight", "chev")}</button>` : ""}
        <button class="list-row" onclick="accActualizar()">${ic("RefreshCw", "lead")}<span class="t">Actualiser mes achats<small>Si tu as fait un nouvel achat, appuie ici</small></span>${ic("ChevronRight", "chev")}</button>
        ${!premium && CONFIG.CLUB_URL ? `<button class="list-row" onclick="go('#/club')">${ic("Crown", "lead")}<span class="t">Découvrir le Club Premium</span>${ic("ChevronRight", "chev")}</button>` : ""}
      </div>
      ${c.verificado === false && accesoActivo() ? `<div class="notice">Ton e-mail n'est pas encore vérifié. Si tu as déjà acheté, appuie sur « Actualiser mes achats ».</div>` : ""}
      ${!accesoActivo() && CONFIG.CLUB_URL ? `<div class="test-box"><p class="t">${ic("FlaskConical")} Mode test – voir en tant que…</p><div class="grid">
        <button class="opt ${!premium ? "on-verde" : ""}" onclick="pruebaPlan(false)">Accès de base</button>
        <button class="opt ${premium ? "on-gold" : ""}" onclick="pruebaPlan(true)">Premium</button>
        <button class="opt ${state.pruebaDieta ? "on-gold" : ""}" onclick="pruebaDieta()">${state.pruebaDieta ? "Avec Plan Repas ✓" : "Sans Plan Repas"}</button><button class="opt ${state.pruebaNoche ? "on-gold" : ""}" onclick="pruebaNoche()">${state.pruebaNoche ? "Avec Nuit ✓" : "Sans Nuit"}</button></div></div>` : ""}
      <div style="margin-top:1.5rem"><button class="btn outline lg full" onclick="accSalir()">${ic("LogOut")} Se déconnecter</button></div>
      <p class="version">${esc(CONFIG.MARCA)} · ${esc(CONFIG.VERSION)}</p>
    </div>
  </div>`);
}
window.pruebaNoche = () => { state.pruebaNoche = !state.pruebaNoche; save(); toast(state.pruebaNoche ? "Tu as maintenant Le Secret de la Nuit 🌙" : "Tu n'as plus Le Secret de la Nuit"); viewPerfil(); };
window.pruebaDieta = () => { state.pruebaDieta = !state.pruebaDieta; save(); toast(state.pruebaDieta ? "Tu as maintenant Le Plan Repas Anti-Pics 🍽️" : "Tu n'as plus Le Plan Repas"); viewPerfil(); };
window.pruebaPlan = (premium) => { state.pruebaPremium = premium; save(); toast(premium ? "Tu es maintenant membre du Club 💛" : "Tu as maintenant l'accès de base"); viewPerfil(); };

/* ---------- Instalar la app en el celular (ícono en la pantalla de inicio) ---------- */
// Android/Chrome: botón propio con el aviso nativo (beforeinstallprompt). iPhone: Apple no lo permite, mostramos los 3 pasos de Safari.
// Dentro de Instagram/Facebook/TikTok/etc. no se puede instalar: avisamos y damos el link para abrirlo en el navegador.
let avisoInstalar = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); avisoInstalar = e; if (location.hash === "" || location.hash === "#/") { if (state.cuenta) viewHome(); } });
window.addEventListener("appinstalled", () => { state.instalada = true; save(); avisoInstalar = null; toast("C'est fait ! L'application est sur ton téléphone 💛"); if (state.cuenta && (location.hash === "" || location.hash === "#/")) viewHome(); });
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
  if (/GSA\//i.test(UA)) return "l'application Google";
  if (esAndroid() && /; wv\)/.test(UA)) return "cette application";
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
    <div class="mid"><p class="t">Installe l'application sur ton téléphone</p><p class="s">Son icône sera à côté de tes autres applications et tu entreras directement, sans chercher le lien.</p></div>
    <div class="acciones"><button class="btn gold sm" onclick="instalarApp()">📲 Installer</button><button class="btn ghost sm" onclick="ocultarInstalar()">Pas maintenant</button></div>
  </div>`;
}
window.ocultarInstalar = () => { state.instalarOculto = Date.now(); save(); viewHome(); };
const paso = (n, icono, txt) => `<div class="paso"><span class="n">${n}</span><span class="txt">${txt}</span>${icono ? `<span class="pic">${icono}</span>` : ""}</div>`;
window.instalarApp = async () => {
  if (enApp()) { toast("Tu utilises déjà l'application 💛"); return; }
  const interno = navegadorInterno();
  const link = location.origin + location.pathname + (state.cuenta?.email ? "?e=" + encodeURIComponent(state.cuenta.email) : "");
  if (interno) {
    const chrome = esAndroid() ? `<a class="btn gold lg full" href="intent://${location.host}${location.pathname}${state.cuenta?.email ? "?e=" + encodeURIComponent(state.cuenta.email) : ""}#Intent;scheme=https;package=com.android.chrome;end">Ouvrir dans Chrome</a>` : "";
    abrirHoja(`<div class="install-sheet">
      <p class="lead">Tu regardes l'application dans <b>${esc(interno)}</b>, et depuis là, on ne peut pas l'installer. Ouvre-la dans ${esIOS() ? "<b>Safari</b>" : "<b>Chrome</b>"} :</p>
      ${chrome}
      ${paso(1, SVG_MENU, `Appuie sur les <b>trois petits points</b> (en haut ou en bas, à droite).`)}
      ${paso(2, "", `Choisis <b>« Ouvrir dans le navigateur »</b>${esIOS() ? " ou <b>« Ouvrir dans Safari »</b>" : " ou <b>« Ouvrir dans Chrome »</b>"}.`)}
      ${paso(3, "", `Là, appuie à nouveau sur <b>📲 Installer</b>.`)}
      <p class="o">Tu ne vois pas cette option ? Copie le lien et colle-le dans ${esIOS() ? "Safari" : "Chrome"} :</p>
      <button class="btn outline lg full" onclick="copiarLinkApp('${esc(link)}')">${ic("FileText")} Copier le lien de l'application</button>
    </div>`, "Installer l'application");
    return;
  }
  if (avisoInstalar) {                                   // Android/Chrome: aviso nativo
    avisoInstalar.prompt();
    const r = await avisoInstalar.userChoice.catch(() => null); avisoInstalar = null;
    if (r && r.outcome === "accepted") { state.instalada = true; save(); toast("C'est fait ! Cherche l'icône « Club de l'Astuce » sur ton téléphone 💛"); viewHome(); }
    return;
  }
  if (esIOS()) {
    // En iPhone la app instalada no comparte la memoria de Safari: guardamos el correo en el link para que entre sola la primera vez
    if (state.cuenta?.email) history.replaceState(history.state, "", location.pathname + "?e=" + encodeURIComponent(state.cuenta.email) + location.hash);
    const safari = !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(UA);
    abrirHoja(`<div class="install-sheet">
      ${safari ? "" : `<p class="lead">Sur iPhone, mieux vaut le faire depuis <b>Safari</b>. Si tu ne vois pas l'option, copie le lien et ouvre-le dans Safari.</p>`}
      ${paso(1, SVG_COMPARTIR, `Appuie sur le bouton <b>Partager</b> (le carré avec la flèche vers le haut), en bas au milieu de l'écran.`)}
      ${paso(2, SVG_AGREGAR, `Fais défiler vers le bas et appuie sur <b>« Sur l'écran d'accueil »</b>.`)}
      ${paso(3, "", `En haut à droite, appuie sur <b>« Ajouter »</b>. C'est fait ! L'icône <b>Club de l'Astuce</b> apparaît à côté de tes applications.`)}
      <img class="install-icono" src="icons/icon-192.png" alt="Icône du Club de l'Astuce">
      <button class="btn soft lg full" onclick="marcarInstalada()">Je l'ai ajoutée ✓</button>
      ${safari ? "" : `<button class="btn outline lg full" style="margin-top:.5rem" onclick="copiarLinkApp('${esc(link)}')">${ic("FileText")} Copier le lien</button>`}
    </div>`, "Installe l'application");
    return;
  }
  abrirHoja(`<div class="install-sheet">
    ${paso(1, SVG_MENU, `Appuie sur les <b>trois petits points</b> en haut à droite de Chrome.`)}
    ${paso(2, SVG_AGREGAR, `Choisis <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>.`)}
    ${paso(3, "", `Confirme avec <b>« Installer »</b>. L'icône <b>Club de l'Astuce</b> sera à côté de tes applications.`)}
    <img class="install-icono" src="icons/icon-192.png" alt="Icône du Club de l'Astuce">
    <button class="btn soft lg full" onclick="marcarInstalada()">Je l'ai installée ✓</button>
  </div>`, "Installe l'application");
};
window.marcarInstalada = () => { state.instalada = true; save(); cerrarHoja(); toast("Super ! À partir de maintenant, entre par l'icône 💛"); viewHome(); };
window.copiarLinkApp = async (link) => {
  try { await navigator.clipboard.writeText(link); toast("Lien copié. Colle-le dans ton navigateur 💛"); }
  catch (e) { prompt("Copie ce lien et colle-le dans ton navigateur :", link); }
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
  render(`<div class="splash"><span class="cs-round">CA</span></div>`);
  const eLink = new URLSearchParams(location.search).get("e");   // la app instalada en iPhone arranca con ?e=correo (no comparte la memoria de Safari)
  setTimeout(() => { router(); setTimeout(reverificarSilencioso, 1500);
    if (eLink && !state.cuenta && eLink.includes("@")) { acc.email = eLink.trim().toLowerCase(); viewAcceso(); accBuscar(); }
    if (enApp() && !state.instalada) { state.instalada = true; save(); }
  }, 120);   // la app pinta enseguida; la re-verificación va después y en segundo plano
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
});
