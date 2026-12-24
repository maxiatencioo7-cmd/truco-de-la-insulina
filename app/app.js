/* =====================================================================
   Club del Truco de la Insulina — app.js
   Réplica en JavaScript plano (sin React, sin compilar) de la app brasileña
   "Clube do Segredo". Rutas por hash: #/ (inicio), #/jornada, #/regalos,
   #/club, #/perfil. Acceso por correo de compra (sin contraseña), igual que
   la app de Ayuno Reset: la app consulta una planilla de Google vía Apps Script.
   ===================================================================== */

/* ---------- CONFIG: lo que puedes tocar sin leer el resto ---------- */
const CONFIG = {
  MARCA: "Triksetklubben",
  PROGRAMA: "Insulintrikset",
  DRA: "Trikset-veilederen",                 // cómo se llama la guía del Club (el original: "Dra. do Segredo")
  VERSION: "versjon 1.2",

  // --- Acceso por correo de compra (ver integracion/LEEME-integracion.md) ---
  ACCESS_URL: "https://script.google.com/macros/s/AKfycbz0zsbgcORjtZs5egRx_QvSNgWDB2K1EhE4amqcOEw2V-V2gtCLo9oOcASZ_nZEfeKOZQ/exec",   // Web App de Apps Script (planilla "Compras Truco Insulina"), conectada el 2026-10-16. Vacío = modo de prueba.
  PRODUCTO_BASE: "secreto_insulina",       // clave del producto principal en la planilla
  PRODUCTO_CLUB: "club_secreto",           // clave del upsell (Club Premium) en la planilla
  PRODUCTO_DIETA: "dieta_anti_insulina",   // clave del OTO 1 La Dieta Anti-Insulina (OTO y downsell desbloquean lo mismo)
  PRODUCTO_NOCHE: "secreto_noche",         // clave del OTO 2 El Secreto de la Noche (OTO y downsell desbloquean lo mismo)
  NOCHE_URL: "",   // HU: sin venta dentro de la app (antes checkout en español)   // checkout de El Secreto de la Noche dentro de la app (2026-10-01)
  NOCHE_PRECIO: "498 kr",
  NOCHE_ANCLA: "998 kr",
  DIAS_PLAN: 21,

  // --- Club Premium (upsell dentro de la app; página #/club) ---
  CLUB_URL: "",   // HU: sin Club Premium (vacío = entradas ocultas)   // checkout de la Doctora en la tienda del Truco (cambiado 2026-10-03; antes tereset). Vacío = el botón avisa que todavía no está disponible
  CLUB_PRECIO: "649 kr",                // precio del Club (OTO 2 "La Doctora del Truco en tu WhatsApp") decidido el 2026-09-17; antes $ 11.299
  CLUB_VSL_URL: "vsl-club.html?v=2",       // VSL del Club: reproductor VTurb, vive en vsl-club.html (cargado el 2026-09-29). También acepta embed de Panda/YouTube o .mp4. Vacío = recuadro "video pendiente"
  CLUB_VSL_VERTICAL: true,                 // el VSL del OTO 2 se graba en 9:16 (decidido 2026-09-17)
  WHATSAPP: "",                            // número de la Dra. para miembros del Club, ej. "5491122334455" (sin +). Vacío = el botón avisa
  WHATSAPP_TEXTO: "Hei, jeg er med i Klubben. Jeg skriver til deg angående rutinen min.",
  WHATSAPP_REAL: false,                    // false = el botón de la Doctora abre el chat dentro de la app (sin Meta). true = abre WhatsApp con el número de arriba

  // --- Oferta interna que aparece en la Jornada (como "Salada de pote" en la app brasileña): La Dieta Anti-Insulina ---
  // Se muestra solo a quien NO compró la Dieta (ni en el OTO ni en el downsell). Sin VSL: tarjeta dorada → hoja con ítems, precio y botón al checkout.
  BUMP: {
    activo: true,
    producto: "dieta_anti_insulina",       // si la planilla devuelve esta clave, la tarjeta y la hoja desaparecen
    icono: "Utensils",
    titulo: "Måltidsplanen uten topper",
    nombre: "Måltidsplanen uten topper",
    sub: "Spis alt, uten blodsukkertopp",
    lead: "21 dager med lunsj og middag som ikke gir insulintopp. Uten å gi avkall på hverdagsmaten din, ikke engang pasta.",
    incluye: ["Lunsj og middag for de 21 dagene (42 hverdagsretter)", "Regelen for rekkefølgen på tallerkenen", "Ukens handleliste + 15 alternativer", "Krisekortet + 7 retter på 10 minutter"],
    precio: "599 kr",                 // precio dentro de la app (decidido 2026-09-16)
    cta: "Jeg vil ha Måltidsplanen uten topper for 599 kr",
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
        <p class="login-quote">Du er ikke alene.<br>Ingen press, bare en retning.</p>
      </div>
      <div class="login-card">
        <h2>Velkommen 💛</h2>
        <p class="lead">Logg inn med e-postadressen du brukte ved kjøpet. Ikke noe passord: e-posten din er tilgangen din.</p>
        <form id="f-acceso" style="margin-top:1.25rem" onsubmit="accBuscar(event)">
          <div class="field-row">${ic("Mail")}<input class="input-bare" id="f-email" type="email" inputmode="email" autocomplete="email" placeholder="E-posten du brukte ved kjøp" value="${esc(acc.email)}" required></div>
          ${acc.estado === "error" ? `<div class="notice">${esc(acc.msg)}</div>` : ""}
          ${acc.estado === "ok" ? `<div class="notice ok">${esc(acc.msg)}</div>` : ""}
          <button class="btn gold lg full" type="submit" style="margin-top:1.25rem" ${acc.cargando ? "disabled" : ""}>${acc.cargando ? ic("LoaderCircle", "spin") + "Vi leter etter kjøpet ditt…" : "Gå inn " + ic("ArrowRight")}</button>
          ${acc.cargando ? `<p id="acc-espera" class="login-help" style="margin-top:.75rem">Dette tar noen sekunder. Ikke lukk eller oppdater siden.</p>` : ""}
        </form>
        <p class="login-help">${acc.estado === "error" ? `Kjøpte du med en annen e-postadresse? Prøv med den. Finner du den ikke, skriv til oss så aktiverer vi tilgangen din.` : `Har du akkurat kjøpt? Aktiveringen kan ta noen minutter.`}</p>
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
  if (!email.includes("@")) { toast("Skriv inn e-postadressen din først.", "info"); return; }
  acc.email = email;
  const entrar = (msg, tipo) => { acc = { email: "", estado: "form", msg: "", cargando: false }; toast(msg, tipo); if (location.hash === "#/") router(); else location.hash = "#/"; };
  if (!accesoActivo()) { guardarCuenta(email, [CONFIG.PRODUCTO_BASE], false); entrar("Testmodus: åpen tilgang 💛", "gold"); return; }
  acc.cargando = true; acc.estado = "form"; viewAcceso();
  const aviso = setTimeout(() => { const el = $("#acc-espera"); if (el) el.textContent = "Vi er der nesten: vi leter fortsatt etter kjøpet ditt. Ikke lukk siden."; }, 7000);
  try {
    const r = await consultarAcceso(email);
    clearTimeout(aviso); acc.cargando = false;
    if (r.ok && r.encontrado && r.productos.includes(CONFIG.PRODUCTO_BASE)) {
      guardarCuenta(email, r.productos, true, r.fecha);
      entrar("Vi fant kjøpet ditt! Velkommen 💛"); return;
    }
    acc.estado = "error"; acc.msg = "Vi finner ingen kjøp med denne e-postadressen. Sjekk at det er den samme som du brukte til å betale.";
  } catch (e) { clearTimeout(aviso); acc.cargando = false; acc.estado = "error"; acc.msg = "Dette tar lengre tid enn vanlig. Trykk på «Enter» igjen: e-posten din er allerede fylt inn."; }
  viewAcceso();
};
window.accActualizar = async () => {
  const c = state.cuenta; if (!c?.email) { accSalir(); return; }
  if (!accesoActivo()) { toast("Testmodus: ingen tabell koblet til.", "info"); return; }
  toast("Vi sjekker kjøpene dine…", "info");
  try {
    const r = await consultarAcceso(c.email);
    if (r.ok && r.encontrado) { const antes = (c.productos || []).join(); guardarCuenta(c.email, r.productos, true, r.fecha); toast(antes !== r.productos.join() ? "Det er i orden! Tilgangene dine er oppdatert 💛" : "Kjøpene dine er oppdatert."); router(); }
    else toast("Ingen kjøp er registrert på denne adressen ennå.", "info");
  } catch (e) { toast("Tilkobling mislyktes. Prøv igjen.", "info"); }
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
  { titulo: "Urteteer for en lettere følelse", desc: "Den komplette oppskriften på urteteer", archivo: "regalos/suero-de-la-delgadez-tes.pdf" },
  { titulo: "20 lette smoothier", desc: "Praktiske smoothier for hver dag", archivo: "regalos/20-licuados-adelgazantes.pdf" },
  { titulo: "20 oppskrifter for en lettere kropp", desc: "For å føle deg lettere og friskere", archivo: "regalos/20-recetas-detox.pdf" },
  { titulo: "40 desserter", desc: "Søtsaker som er venner med forbrenningen", archivo: "regalos/40-postres-metabolismo.pdf" },
  { titulo: "Triks for å komme raskere i gang", desc: "For å gjøre fremgang lettere", archivo: "regalos/tips-para-acelerar.pdf" }
];
const PROTOCOLOS = ["Morgen", "Kveld", "Fest", "Reise", "Invitasjoner", "Giddalaus og sliten", "Takeaway", "Helg", "PMS og syklus", "Stress og uro"]
  .map((t, i) => ({ titulo: t, archivo: `materiales/protocolos/protocolo-${pad2(i + 1)}.html` }));
const RECETAS = ["Vann med aubergine og sitron", "Smoothie med gulrot og ingefær", "Smoothie med grønn banan og kanel", "Juice med rødbete og appelsin", "Juice med vannmelon og mynte", "Vann med agurk og mynte", "Juice med ananas og gurkemeie", "Juice med mørke druer og kanel", "Juice med jordbær og chiafrø", "Limonade med ingefær og mynte", "Smoothie med papaya og linfrø", "Smoothie med rødbete og eple", "Smoothie med pasjonsfrukt og havre", "Juice med gulrot og appelsin"]
  .map((t, i) => ({ titulo: t, archivo: `materiales/recetas/receta-${pad2(i + 1)}.html` }));
const RITUALES = ["Få i gang blodsirkulasjonen", "Føle deg mindre oppblåst", "Lindre smerter", "Få i gang magen", "Føle deg lettere"]
  .map((t, i) => ({ titulo: t, archivo: `materiales/rituales/ritual-${pad2(i + 1)}.html` }));

/* ---------- La Dieta Anti-Insulina (OTO 1): módulo para quien la compró ---------- */
const DIETA = {
  nombre: "Måltidsplanen uten topper", sub: "21 dager med lunsj og middag",
  semanas: { 1: "Uke 1 · Nullstilling", 2: "Uke 2 · Aktivering", 3: "Uke 3 · Befesting" },
  materiales: [
    { titulo: "Tallerkenrekkefølgen", sub: "10-sekunderstrikset", icono: "Utensils", archivo: "dieta/regla.html" },
    { titulo: "Ukens handleliste", sub: "3 uker + 15 byttealternativer", icono: "FileText", archivo: "dieta/compras.html" },
    { titulo: "Nødkort", sub: "Pizzeria, grill, ferdigmat, levering", icono: "Umbrella", archivo: "dieta/emergencia.html" },
    { titulo: "7 retter på 10 minutter", sub: "For dagene du kommer hjem helt utslitt", icono: "Sparkles", archivo: "dieta/rapidos.html" }
  ]
};
const tieneDieta = () => tiene(CONFIG.PRODUCTO_DIETA);
window.abrirDietaDia = d => abrirHtml(`dieta/dia-${pad2(d)}.html`, `Dag ${d} · Tallerkenen min`);
window.abrirDietaMat = i => { const m = DIETA.materiales[i]; abrirHtml(m.archivo, m.titulo); };

/* ---------- Visor de páginas HTML (días, protocolos, recetas, rituales, evolución) ---------- */
let visor = null;
window.abrirHtml = (src, titulo) => {
  cerrarHtml(true);
  const el = document.createElement("div"); el.className = "viewer";
  el.innerHTML = `<header><button class="vback" onclick="cerrarHtml()" aria-label="Tilbake">${ic("ChevronLeft")}</button><p class="vtitle truncate">${esc(titulo)}</p><button class="vprint" onclick="imprimirHtml()" aria-label="Skriv ut eller lagre som PDF">${ic("Printer")} Skriv ut</button></header><iframe src="${esc(src)}" title="${esc(titulo)}"></iframe>`;
  document.body.appendChild(el); document.body.style.overflow = "hidden"; visor = el;
  history.pushState({ overlay: true }, "");
  const fr = el.querySelector("iframe");
  fr.onload = () => {
    try {
      const w = fr.contentWindow, d = fr.contentDocument; if (!w || !d) return;
      // Las páginas llaman a sendPrompt('Volver' | 'Regalos' | 'Club' | 'Evolución' | 'Dra.')
      w.sendPrompt = (txt) => {
        const c = (txt || "").toLowerCase();
        if (c.includes("volver") || c.includes("voltar") || c.includes("vissza") || c.includes("retour") || c.includes("tilbake")) return cerrarHtml();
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
window.abrirEvolucion = () => abrirHtml("evolucion.html", "Utviklingen min");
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
    [/dulce|antojo|chocolate|postre|azucar|golosina|edes|csoki|sutemeny|desszert|nassol|sovarg|cukor|sucre|sucré|fringale|gateau|dessert|bonbon|grignot|søtt|søtsug|sjokolade|sukker|godteri|kake/, "Søtsug betyr at insulinet roper etter raskt sukker 🍫 Prøv dette: drikk trikssmoothien din, vent 15 minutter og spis noe proteinrikt (et egg, litt naturell yoghurt eller en neve nøtter). Hvis du fortsatt har lyst på noe søtt, velg en av de 40 dessertene under Mine gaver: de er laget for å ikke gi noen insulintopp. Du klarer dette! 💛"],
    [/hinchad|inflamad|panza dura|gases|digest|retencion|retengo|puffad|felfuv|felfuj|gazos|emeszt|vizvisszatart|gonfl|ballonn|ventre|retention|oppblåst|hard mage|luft|fordøyelse|vann i kroppen|hovne/, "Oppblåsthet blir ofte mye bedre allerede de første dagene hvis du er konsekvent 💧 I dag: drikk smoothien på tom mage, legg til 2 liter vann, unngå hvitt mel og brus, og prøv ritualet «Mindre oppblåst» under Ressurser. Hvis du føler deg tung på kvelden, hjelper kveldsurteteen veldig mye."],
    [/cumple|fiesta|asado|salida|restaurant|evento|casamiento|reunion|szulinap|buli|parti|lakodalom|eskuvo|etterem|vendeg|unnep|karacsony|grill|anniversaire|fete|soiree|mariage|resto|repas de famille|noel|apero|barbecue|bursdag|fest|selskap|bryllup|julebord|jul|middag/, "Kos deg uten dårlig samvittighet! 🎉 Tre nøkler: 1) drikk smoothien før du drar, 2) start alltid med salaten eller kjøttet, og spar brødet og desserten til slutt, 3) dagen etter går du tilbake til din vanlige rutine uten å kompensere. Under Ressurser finner du protokollen «Fest» med alt steg for steg."],
    [/no baje|no bajo|estancad|no adelgaz|igual peso|mismo peso|no funciona|nem fogy|nem megy le|ugyanannyi|megallt|nem mukodik|nem mozdul|stagn|bloque|rien ne bouge|marche pas|fonctionne pas|pas perdu|går ikke ned|står stille|samme vekt|funker ikke|virker ikke/, "Det er veldig vanlig å stå stille i noen dager: kroppen tilpasser seg før den slipper taket igjen 💪 La oss ta en sjekk: drikker du smoothien hver dag til samme tid? Sover du minst 7 timer? Følger du rekkefølgen på tallerkenen (grønnsaker → proteiner → karbohydrater)? Stol også på midjemålet og klærne dine, ikke bare på vekten: ofte merker man det først på jeansen."],
    [/que (truco|mezcla|tomo)|cual tomo|receta|preparo|licuado|ingrediente|recept|turmix|mit igyak|melyik|hozzavalo|recette|smoothie|astuce|quel|ingredient|prepar|hvilket triks|hvilken blanding|hva skal jeg drikke|oppskrift|hva lager jeg|ingrediens/, "For i dag (dag " + dia + ") anbefaler jeg den vanlige trikssmoothien på tom mage, og en oppskrift fra Ressurser → Oppskrifter midt på ettermiddagen 🥤 Hvis du blir lei, kan du bytte på med vann med agurk og mynte, juice av ananas og gurkemeie eller smoothie med papaya og linfrø."],
    [/hambre|ansiedad|ansiosa|picoteo|como mucho|ehes|eheseg|szorong|falatoz|sokat eszem|farkaseh|faim|anxi|stress|je mange trop|craque|sulten|sult|stressa|småspising|spiser for mye|ulvehunger/, "Når du er veldig sulten, mangler det nesten alltid proteiner eller søvn 😊 Legg til proteiner i hvert måltid, drikk vann før du spiser og ikke hopp over lunsjen. Hvis småsulten melder seg på kvelden, vil protokollen «Stress og uro» under Ressurser hjelpe deg."],
    [/dormir|sueno|insomnio|cansad|energia|fiaca|pereza|alvas|aludni|alszom|almatlan|faradt|lusta|dormir|sommeil|insomni|fatigu|energie|flemme|sove|søvn|søvnløs|trøtt|slapp|giddesløs/, "Hvile er helt avgjørende for at insulinet skal gå ned 🌙 Prøv å spise middag 2 timer før du legger deg, skru av skjermer 20 minutter før og drikk en beroligende urtete. Hvis du mangler energi i løpet av dagen, sjekk ut protokollen «Slapp og trøtt» under Ressurser."],
    [/medic|pastilla|diabet|presion|embaraz|lactanc|tiroides|enfermedad|gyogyszer|tabletta|cukorbeteg|vernyomas|terhes|szoptat|pajzsmirigy|betegseg|orvos|medicament|traitement|diabete|tension|enceinte|allait|thyroide|maladie|medecin|medisin|pille|blodtrykk|gravid|ammer|stoffskifte|sykdom|lege/, "Dette må du absolutt snakke med fastlegen din om 🩺 Jeg hjelper deg med rutinen og vanene, men jeg erstatter ikke en legetime. Du må aldri endre på medisiner uten å ha snakket med legen din."],
    [/hola|buen dia|buenas|como estas|szia|sziasztok|hello|jo reggelt|jo napot|hogy vagy|bonjour|salut|coucou|bonsoir|ca va|hei|hallo|god morgen|god dag|hvordan går det|heisann/, "Hei! 💛 Så koselig å høre fra deg. I dag er du på dag " + dia + " av 21. Fortell meg: hvordan føltes det i går med smoothien og måltidene dine?"],
    [/gracias|genial|buenisimo|perfecto|joya|koszi|koszonom|szuper|tokeletes|klassz|merci|super|genial|parfait|takk|supert|kjempebra|perfekt|nydelig/, "Bare hyggelig! 💛 Fortsett slik, du er kjempeflink. Jeg er her når du trenger meg."]
  ];
  for (const [re, r] of R) if (re.test(t)) return r;
  return "Jeg lytter 💛 For å kunne hjelpe deg bedre, fortell meg litt mer: hvilken dag i rutinen er du på, og hva er det vanskeligste akkurat nå (søtsug, sult, oppblåsthet, planlegge måltidene)? I mellomtiden, husk: smoothie på tom mage, rekkefølgen på tallerkenen og 2 liter vann. En dag av gangen!";
}
/* ---------- Chat con la Doctora del Truco (aspecto de WhatsApp, responde con IA) ---------- */
const CHAT_MAX = 120;                       // mensajes que se guardan en el teléfono
let chatEnviando = false;
const horaCorta = t => new Date(t).toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" });
const textoChat = s => esc(s).replace(/\n/g, "<br>");
function chatMensajes() {
  if (!Array.isArray(state.chatDoctora) || !state.chatDoctora.length) {
    const nombre = ((state.cuenta && state.cuenta.email) || "").split("@")[0].split(/[._\-+\d]/)[0];
    const n = nombre ? nombre.charAt(0).toUpperCase() + nombre.slice(1) : "";
    state.chatDoctora = [{ rol: "doctora", texto: `Hei${n ? " " + n : ""} 💛 Jeg er assistenten til Claudia. Jeg er her hele døgnet for å støtte deg gjennom dine 21 dager.\n\nFortell meg, hvilken dag i rutinen er du på, og hva kan jeg hjelpe deg med i dag?`, t: Date.now(), bienvenida: true }];
    save();
  }
  return state.chatDoctora;
}
const SUGERENCIAS = ["Jeg har søtsug 🍫", "Hvilken smoothie skal jeg drikke i dag?", "Jeg føler meg oppblåst", "Jeg skal i bursdag", "Ingenting har skjedd denne uken"];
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
      <button class="wa-back" onclick="go('#/')" aria-label="Tilbake">${ic("ChevronLeft")}</button>
      <img class="wa-av" src="assets/doctora.jpg" alt="">
      <div class="wa-who"><p class="n">${esc(CONFIG.DRA)}</p><p class="s" id="wa-estado">på nett</p></div>
    </header>
    <div class="wa-body" id="wa-body">
      <div class="wa-day"><span>I DAG</span></div>
      <div class="wa-cifrado">🔒 Meldingene er private. Veilederen er Claudias assistent, opplært i hennes metode. Hun erstatter ikke legen din.</div>
      ${msgs.map(burbuja).join("")}
      <div class="wa-row ella" id="wa-typing" hidden><div class="wa-msg typing"><i></i><i></i><i></i></div></div>
    </div>
    ${soloBienvenida ? `<div class="wa-sug" id="wa-sug">${SUGERENCIAS.map(x => `<button onclick="chatSugerencia(this)">${esc(x)}</button>`).join("")}</div>` : ""}
    <form class="wa-bar" onsubmit="chatEnviar(event)">
      <textarea id="wa-input" rows="1" placeholder="Melding" oninput="chatAutoAlto(this)" onkeydown="if(event.key==='Enter'&&!event.shiftKey&&window.innerWidth>700){event.preventDefault();chatEnviar(event)}"></textarea>
      <button class="wa-send" type="submit" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M1.1 21.8 23 12 1.1 2.2 1 9.8l15.7 2.2L1 14.2z" fill="currentColor"/></svg></button>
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
  setTimeout(() => { typing.hidden = false; const e = $("#wa-estado"); if (e) e.textContent = "skriver…"; chatAbajo(); }, 600);
  chatAbajo();
  let resp;
  await new Promise(r => setTimeout(r, 1400 + Math.random() * 1200));
  resp = { rol: "doctora", texto: respuestaDoctora(texto, historial), t: Date.now() };
  if (!resp) { resp = { rol: "doctora", texto: "Tilkoblingen ble brutt 😕 Send meldingen din på nytt om et minutt.", t: Date.now(), error: true }; if (input && !input.value) input.value = texto; }
  msgs.push(resp); state.chatDoctora = msgs.slice(-CHAT_MAX); save();
  typing.hidden = true; const e = $("#wa-estado"); if (e) e.textContent = "på nett";
  typing.insertAdjacentHTML("beforebegin", burbuja(resp)); chatAbajo();
  chatEnviando = false;
};

/* ---------- Hoja inferior (bottom sheet) ---------- */
let hoja = null;
function abrirHoja(html, titulo) {
  cerrarHoja(true);
  const el = document.createElement("div"); el.className = "sheet-wrap";
  el.innerHTML = `<div class="sheet-bg" onclick="cerrarHoja()"></div><div class="sheet"><div class="handle"></div><div class="head">${titulo ? `<h2 class="truncate">${esc(titulo)}</h2>` : "<span></span>"}<button class="close" onclick="cerrarHoja()" aria-label="Lukk">${ic("X")}</button></div><div class="content">${html}</div></div>`;
  document.body.appendChild(el); document.body.style.overflow = "hidden"; hoja = el; history.pushState({ overlay: true }, "");
}
window.cerrarHoja = (silencioso) => { if (!hoja) return; hoja.remove(); hoja = null; document.body.style.overflow = ""; if (!silencioso && history.state && history.state.overlay) history.back(); };

/* ---------- Cabeceras ---------- */
function topbarJornada() {
  const premium = esPremium();
  const derecha = premium
    ? `<button class="action" onclick="abrirWhatsApp()"><span class="ic">${WA("")}</span><span>${esc(CONFIG.DRA)}</span></button>
       <button class="action" onclick="abrirEvolucion()"><span class="ic">${ic("Camera", "", 1.8)}</span><span>Min utvikling</span></button>
       <button class="action" onclick="go('#/regalos')"><span class="ic">${ic("Gift", "", 1.8)}</span><span>Gaver</span></button>`
    : `<button class="chip-gift" onclick="go('#/regalos')">${ic("Gift")}<span>Gaver</span></button>
       ${CONFIG.CLUB_URL ? `<button class="chip-banner" onclick="go('#/club')">${WA("wa")}<span class="t truncate">${esc(CONFIG.DRA)} på WhatsApp</span><span class="go">${ic("ChevronRight")}</span></button>` : ""}`;
  return `<header class="topbar"><div class="row"><button class="logo-btn" onclick="go('#/')" aria-label="Tilbake til forsiden">${wb(44)}</button>${derecha}</div></header>`;
}
const topbarSimple = (titulo, back = "history.back()") => `<header class="topbar simple"><div class="row"><button class="back-btn" onclick="${back}" aria-label="Tilbake">${ic("ChevronLeft")}</button><h1 class="truncate">${esc(titulo)}</h1></div></header>`;
const brand = compact => `<div class="brand ${compact ? "compact" : ""}">${wb(compact ? 52 : 74)}<p class="word">TRIKSET<em>·</em>KLUBBEN</p><div class="divider"><i></i><span>✦</span><i></i></div></div>`;

/* ---------- INICIO ---------- */
function viewHome() {
  const premium = esPremium();
  const cuerpo = premium
    ? `<div class="premium-home">
        <div class="crown">${ic("Crown")}</div>
        <p class="pre">Du er en del av</p>
        <h1>Premiumklubben</h1>
        <p>Og du har tilgang til <b>${esc(CONFIG.DRA)} på WhatsAppen din</b>.</p>
        <button class="btn-club" onclick="go('#/jornada')">${ic("Crown", "", 1.8)}<span>Gå til klubben min</span>${ic("ChevronRight", "", 2.2)}</button>
      </div>
      <div style="margin-top:1.25rem">${dietaCard()}${nocheCard()}${extrasCards()}</div>`
    : `<p class="eyebrow">Mine tilganger</p>
      <button class="access-card" onclick="go('#/jornada')"><span class="ic">${LEAF}</span><span class="mid"><span class="t">${esc(CONFIG.PROGRAMA)}</span><span class="s">Rutinen min</span></span>${ic("ChevronRight", "chev")}</button>
      ${dietaCard()}${nocheCard()}${extrasCards()}
      ${CONFIG.CLUB_URL ? `<button class="gold-card" onclick="go('#/club')">
        <span class="wa">${WA("")}</span>
        <span class="pre">Ha</span>
        <span class="big">${esc(CONFIG.DRA)} på din WhatsApp</span>
        <span class="divider"><i></i><span>✦</span><i></i></span>
        <span class="txt">${esc(CONFIG.PROGRAMA)} viser deg veien; ${esc(CONFIG.DRA)} går den med deg på WhatsApp.</span>
        <span class="go">${ic("ChevronRight")}</span>
      </button>` : ""}`;
  render(`<div class="screen home">
    <button class="settings" onclick="go('#/perfil')" aria-label="Min konto">${ic("Settings")}</button>
    ${brand(premium)}
    ${cardInstalar()}
    ${cuerpo}
  </div>`);
}

const dietaCard = () => tieneDieta()
  ? `<button class="access-card dieta" onclick="go('#/dieta')"><span class="ic">${ic("Utensils")}</span><span class="mid"><span class="t">${esc(DIETA.nombre)}</span><span class="s">${esc(DIETA.sub)} · Dag ${diaActual()}</span></span>${ic("ChevronRight", "chev")}</button>`
  : bumpVisible() ? `<button class="access-card locked" onclick="abrirBump()"><span class="ic">${ic("Lock")}</span><span class="mid"><span class="t">${esc(DIETA.nombre)}</span><span class="s">${esc(DIETA.sub)} · ${esc(CONFIG.BUMP.precio)}</span></span>${ic("ChevronRight", "chev")}</button>` : "";

/* ---------- JORNADA (21 días) ---------- */
function viewJornada() {
  const premium = esPremium(); const hoy = diaActual(); const hechos = hoy - 1; const pct = Math.round(hechos / CONFIG.DIAS_PLAN * 100);
  const dias = Array.from({ length: CONFIG.DIAS_PLAN }, (_, i) => i + 1).map(d => {
    const done = d < hoy, today = d === hoy;
    return `<button class="day ${done ? "done" : ""} ${today ? "today" : ""}" onclick="abrirDia(${d})">${today ? `<span class="hoy">I dag</span>` : ""}<span class="l">dag</span><span class="n">${d}</span>${done ? `<span class="chk">${ic("Check")}</span>` : ""}</button>`;
  }).join("");
  const B = CONFIG.BUMP; const bump = bumpVisible() ? `<div style="margin-bottom:1.5rem"><button class="bump-card" onclick="abrirBump()"><span class="ic">${ic(B.icono || "Salad")}</span><span class="mid"><p class="t">${esc(B.titulo)}</p><p class="s">${esc(B.sub)} · ${esc(B.precio)}</p></span>${ic("ChevronRight", "chev")}</button></div>` : "";
  render(`<div class="screen">
    ${topbarJornada()}
    <div class="jornada-body">
      <div class="jornada-head">
        <p class="pre">Din reise</p>
        <h1>21 dager for resultatet ditt</h1>
        <div class="progress"><div class="track"><i class="fill" style="width:${pct}%"></i></div><span class="n">${hechos} / ${CONFIG.DIAS_PLAN}</span></div>
      </div>
      ${bump}
      ${tieneDieta() ? `<button class="plato-hoy" onclick="abrirDietaDia(${hoy})"><span class="ic">${ic("Utensils")}</span><span class="mid"><p class="t">Dagens tallerken · Dag ${hoy}</p><p class="s">${esc(platoDe(hoy))}</p></span>${ic("ChevronRight", "chev")}</button>` : ""}
      <div class="days">${dias}</div>
    </div>
  </div>`);
  bumpAutomatico();
}
window.abrirDia = d => abrirHtml(`dias/dia-${pad2(d)}${esPremium() ? "-premium" : ""}.html`, `Dag ${d}`);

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
  abrirHoja(`<div class="bump-hero"><span class="ic">${ic(B.icono || "Salad")}</span><p class="pre">Eksklusivt tilbud til deg</p><h2>${esc(B.nombre)}</h2><p>${esc(B.lead)}</p></div>
    <div class="bump-list">${B.incluye.map(i => `<div class="row">${ic("Check")}<p>${esc(i)}</p></div>`).join("")}</div>
    <div class="bump-price"><p class="l">Engangsbetaling</p><p class="p">${esc(B.precio)}</p></div>
    <button class="btn gold lg full" style="margin-top:1rem" onclick="irBump()">${esc(B.cta || ("Jeg vil ha det: " + B.nombre + " – " + B.precio))}</button>
    <button class="bump-no" onclick="cerrarHoja()">Ikke nå</button><div style="height:.5rem"></div>`);
};
window.irBump = () => {
  state.bump = { ...(state.bump || {}), cerrada: true }; save();
  const u = CONFIG.BUMP.url; const email = state.cuenta?.email ? (u.includes("?") ? "&" : "?") + "e=" + encodeURIComponent(state.cuenta.email) : "";
  window.open(conAtrib(u + email), "_blank", "noopener,noreferrer"); cerrarHoja();
};

/* ---------- DIETA (#/dieta) ---------- */
const PLATOS = window.DIETA_PLATOS || {};   // {n: "Almuerzo · Cena"} lo llena dieta-platos.js
const platoDe = d => PLATOS[d] || "Lunsj og middag etter tallerkenrekkefølgen";
function viewDieta() {
  if (!tieneDieta()) { go("#/"); return; }
  const hoy = diaActual(); const hechos = hoy - 1; const pct = Math.round(hechos / CONFIG.DIAS_PLAN * 100);
  const dias = Array.from({ length: CONFIG.DIAS_PLAN }, (_, i) => i + 1).map(d => {
    const done = d < hoy, today = d === hoy;
    return `<button class="day ${done ? "done" : ""} ${today ? "today" : ""}" onclick="abrirDietaDia(${d})">${today ? `<span class="hoy">I dag</span>` : ""}<span class="l">dag</span><span class="n">${d}</span>${done ? `<span class="chk">${ic("Check")}</span>` : ""}</button>`;
  }).join("");
  const mats = DIETA.materiales.map((m, i) => `<button class="list-row" onclick="abrirDietaMat(${i})">${ic(m.icono, "lead")}<span class="t">${esc(m.titulo)}<small>${esc(m.sub)}</small></span>${ic("ChevronRight", "chev")}</button>`).join("");
  render(`<div class="screen">
    ${topbarSimple(DIETA.nombre, "go('#/')")}
    <div class="jornada-body">
      <div class="jornada-head">
        <p class="pre">${esc(DIETA.semanas[hoy <= 7 ? 1 : hoy <= 14 ? 2 : 3])}</p>
        <h1>Dine 21 dager med lunsj og middag</h1>
        <div class="progress"><div class="track"><i class="fill" style="width:${pct}%"></i></div><span class="n">${hechos} / ${CONFIG.DIAS_PLAN}</span></div>
      </div>
      <div class="regla-box"><p class="t">Rekkefølgen på tallerkenen</p><div class="r"><span><b>1</b>Grønnsaker</span><i>›</i><span><b>2</b>Proteiner</span><i>›</i><span><b>3</b>Karbohydrater</span></div></div>
      <button class="plato-hoy" onclick="abrirDietaDia(${hoy})"><span class="ic">${ic("Utensils")}</span><span class="mid"><p class="t">Dagens tallerken · Dag ${hoy}</p><p class="s">${esc(platoDe(hoy))}</p></span>${ic("ChevronRight", "chev")}</button>
      <div class="days">${dias}</div>
      <p class="sec-eyebrow" style="margin-top:1.5rem">Ressurser</p>
      <div class="list-card">${mats}</div>
    </div>
  </div>`);
}

/* ---------- EL SECRETO DE LA NOCHE (#/noche) ---------- */
const NOCHE = window.NOCHE || { audios: [], infusiones: [], focos: [], semanas: [] };
const tieneNoche = () => tiene(CONFIG.PRODUCTO_NOCHE);
const nocheCard = () => tieneNoche()
  ? `<button class="access-card noche" onclick="go('#/noche')"><span class="ic">${LUNA}</span><span class="mid"><span class="t">${esc(NOCHE.nombre)}</span><span class="s">I kveld · natt ${diaActual()} av 21</span></span>${ic("ChevronRight", "chev")}</button>`
  : CONFIG.NOCHE_URL ? `<button class="access-card locked noche-lock" onclick="go('#/noche')"><span class="ic">${ic("Lock")}</span><span class="mid"><span class="t">${esc(NOCHE.nombre)}</span><span class="s">Sov bedre, føl deg lettere · ${esc(CONFIG.NOCHE_PRECIO)}</span></span>${ic("ChevronRight", "chev")}</button>` : "";
// 22/12 (Max): Antojos y Licuados (upsells post-compra) también en «Mis accesos»; abren su propia página.
const extrasCards = () => `<button class="access-card" onclick="location.href='antojos/'"><span class="ic" style="font-size:1.6rem">🍫</span><span class="mid"><span class="t">Søtt uten topper</span><span class="s">30 oppskrifter</span></span>${ic("ChevronRight", "chev")}</button><button class="access-card" onclick="location.href='licuados/'"><span class="ic" style="font-size:1.6rem">🥤</span><span class="mid"><span class="t">30 nye smoothier</span><span class="s">En ny for hver dag</span></span>${ic("ChevronRight", "chev")}</button>`;
const LUNA = `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>`;
const DIAS_SEMANA = ["Søndag", "Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag"];
function fechaNoche(n) { const ini = state.cuenta?.inicio ? new Date(state.cuenta.inicio) : new Date(); const d = new Date(ini.getTime()); d.setDate(d.getDate() + n - 1); return d; }
const infusionDe = n => NOCHE.infusiones.find(x => x.dia === DIAS_SEMANA[fechaNoche(n).getDay()]) || NOCHE.infusiones[0];
const audioDe = n => NOCHE.audios[(n - 1) % NOCHE.audios.length];
const nochesHechas = () => (state.noche && state.noche.hechas) || {};
window.marcarNoche = n => { state.noche = state.noche || { hechas: {} }; state.noche.hechas = state.noche.hechas || {}; if (state.noche.hechas[n]) delete state.noche.hechas[n]; else state.noche.hechas[n] = true; save(); viewNoche(location.hash.slice(8)); };
function nocheTop(titulo, atras) {
  return `<header class="noche-top"><button class="wa-back" onclick="${atras || "go('#/noche')"}" aria-label="Tilbake">${ic("ChevronLeft")}</button><p class="t truncate">${esc(titulo)}</p></header>`;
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
    ["ritual", "Clock", "20-minuttersritualet", "De 5 stegene før du legger deg"],
    ["infusiones", "Coffee", "De 7 urteteene for natten", "Én for hver ukedag"],
    ["audios", "Headphones", "De 7 lydfilene for å sove", "Trykk på play, lukk øynene"],
    ["cena", "Utensils", "Middagen som lar deg sove", "Hva du bør spise til middag og når"],
    ["plan", "CalendarDays", "Planen for de 21 nettene", "Én natt for hver dag i programmet ditt"]
  ];
  render(`<div class="screen noche-screen">
    ${nocheTop(NOCHE.nombre, "go('#/')")}
    <div class="noche-body">
      <div class="noche-hero"><span class="moon">${LUNA}</span><p class="pre">${esc(NOCHE.semanas[n <= 7 ? 0 : n <= 14 ? 1 : 2] || "")}</p><h1>I kveld · Natt ${n}</h1><p class="foco">${esc(NOCHE.focos[n - 1] || "")}</p></div>
      <div class="tonight">
        <button class="tn-row" onclick="go('#/noche/infusiones')"><span class="emo">${inf.emoji}</span><span class="mid"><span class="l">Dagens urtete · ${esc(inf.dia)}</span><span class="v">${esc(inf.nombre)}</span></span>${ic("ChevronRight", "chev")}</button>
        <button class="tn-row" onclick="abrirAudio(${au.n})"><span class="emo">🎧</span><span class="mid"><span class="l">Kveldens lydspor</span><span class="v">${au.n} · ${esc(au.titulo)}</span></span>${ic("ChevronRight", "chev")}</button>
        <button class="tn-check ${hecha ? "on" : ""}" onclick="marcarNoche(${n})">${hecha ? ic("CircleCheck") + " I kveld har jeg gjort rutinen min" : "Kryss av: i kveld har jeg gjort rutinen min"}</button>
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
    ["ritual", "20-minuttersritualet", "Det du gjør før du legger deg, steg for steg, for å skru av kortisolet. Uten apparater, uten å bruke en krone. Og en 10-minuttersversjon for de kveldene du er helt utslitt."],
    ["infusiones", "De 7 urteteene for natten", "Én for hver ukedag: lind, kamille og jernurt, sitronmelisse, pasjonsblomst… Alt finnes i helsekostbutikken, ingenting dyrt."],
    ["audios", "Lydfilene for å sove", "Korte lydfiler med stemmen til Claudia, som du kan høre på i sengen for å roe ned et hode som spinner."],
    ["cena", "Middagen som lar deg sove", "Hva du bør spise til middag og når, slik at fordøyelsen ikke vekker deg klokken 3 om natten. Og hva du kan gjøre hvis du likevel våkner."],
    ["plan", "Planen for de 21 nettene", "Én natt for hver dag i programmet ditt, slik at søvnen følger smoothien fra start til slutt."]
  ];
  render(`<div class="screen noche-screen">
    ${nocheTop(NOCHE.nombre, "go('#/')")}
    <div class="noche-body nl">
      <p class="nl-kicker">Kun for de som allerede har startet med Insulintrikset</p>
      <h1 class="nl-h1">Du gjør alt riktig om dagen… <span>og ødelegger det om natten</span></h1>
      <p class="nl-lead">Hvis du våkner oppblåst selv om du har spist bra, hvis du våkner kl. 3 om natten med tankekjør, eller hvis du på ettermiddagen kunne spist alt du kommer over, er ikke problemet det du spiser. <b>Det er måten du sover på.</b></p>
      <div class="nl-img"><img src="assets/noche/portada.jpg" alt="Nattens hemmelighet i appen"></div>

      <h2 class="nl-h2">Hva som skjer mens du sover</h2>
      <p class="nl-p">I løpet av dagen hjelper smoothien deg med å senke insulinet. Men når du sover dårlig, skiller kroppen ut <b>kortisol</b>. Og kortisol gir leveren beskjed om å slippe sukker ut i blodet.</p>
      <p class="nl-p">Resultat: du våkner med <b>allerede høy insulintopp før du har tatt en eneste bit</b>. Det er som å rense sluket om dagen og tette det igjen om natten. Hver dag.</p>
      <div class="nl-dato"><b>Nesten 20 %</b><span>: det er hva insulinfølsomheten din kan tape seg etter <b>bare én</b> for kort natt. Tenk deg årevis med dårlig søvn.</span></div>
      <div class="nl-msgs">
        <div class="nl-msg">«Jeg gjør alt riktig, men våkner likevel oppblåst.»</div>
        <div class="nl-msg">«Jeg sover i seks timer og våkner mer sliten enn da jeg la meg.»</div>
      </div>
      <p class="nl-big">Det er ikke alderen. Det er ikke mangel på viljestyrke. <span>Det er kortisolet.</span></p>
      <p class="nl-p">Og det løses uten å sove ti timer: ved å skru av kortisolet de <b>siste 20 minuttene av dagen</b>. Når kortisolet synker, går kroppen over i reparasjonsmodus: insulinet synker, kroppen bruker av reservene sine for energi, og du våkner opp og føler deg <b>lettere</b>.</p>

      <h2 class="nl-h2">Dette finner du på innsiden</h2>
      ${mods.map((m, i) => `<div class="nl-mod"><img src="assets/noche/${m[0]}.jpg" alt=""><div class="mid"><p class="n">${i + 1}</p><p class="t">${esc(m[1])}</p><p class="d">${esc(m[2])}</p></div></div>`).join("")}
      <p class="nl-p" style="text-align:center">Alt finnes i denne appen, <b>ved siden av programmet ditt</b>. Du aktiverer den i dag, og allerede i kveld gjør du ditt første ritual.</p>

      <div class="nl-precio">
        <p class="pre">Hva er det verdt å våkne uten oppblåsthet, med lavt insulinnivå før frokost?</p>
        <p class="ancla">Verdi: <s>${esc(CONFIG.NOCHE_ANCLA)}</s></p>
        <p class="hoy">I dag, i appen</p>
        <p class="precio">${esc(CONFIG.NOCHE_PRECIO)}</p>
        <p class="once">Engangsbetaling · uten abonnement · din for alltid</p>
      </div>
      <div class="nl-gar">${ic("ShieldCheck")}<div><p class="t">30 dagers garanti</p><p class="d">Hvis du ikke sover bedre og våkner opp og føler deg lettere, skriv til oss, så refunderer vi deg. Uten spørsmål.</p></div></div>
      <ul class="nl-bullets">${["Umiddelbar tilgang, i denne samme appen", "Du logger inn med samme e-post", "Uten utstyr, med vanlige ingredienser fra matbutikken"].map(b => `<li>${ic("Check")} ${esc(b)}</li>`).join("")}</ul>
      <p class="nl-final">Du kan fortsette å gjøre alt riktig om dagen og ødelegge det om natten… eller sørge for at <b>kroppen din jobber for deg selv mens du sover</b>.</p>
      <p class="nl-ya">Har du allerede kjøpt den? <button onclick="accActualizar()">Oppdater kjøpene mine</button></p>
    </div>
    <div class="cta-bar"><button class="cta-gold" onclick="comprarNoche()">${LUNA}<span>JEG LEGGER TIL NATTENS HEMMELIGHET I PROGRAMMET MITT · ${esc(CONFIG.NOCHE_PRECIO)}</span></button></div>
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
  render(`<div class="screen noche-screen">${nocheTop("Nattens 7 urteteer")}
    <div class="noche-body">
      <p class="lead-noche">En for hver ukedag. Alt finnes i helsekostbutikken eller på supermarkedet. Drikkes lunkent, uten sukker, 30 minutter før du legger deg.</p>
      ${NOCHE.infusiones.map(x => `<div class="infu ${x.dia === hoy ? "hoy" : ""}">
        <div class="head"><span class="emo">${x.emoji}</span><div><p class="dia">${esc(x.dia)}${x.dia === hoy ? ` <b>I DAG</b>` : ""}</p><p class="n">${esc(x.nombre)}</p></div></div>
        <p class="para">${esc(x.para)}</p>
        <p class="lbl">Ingredienser</p><ul>${x.ingredientes.map(i => `<li>${esc(i)}</li>`).join("")}</ul>
        <p class="lbl">Slik gjør du</p><p class="d">${esc(x.prep)}</p>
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
  render(`<div class="screen noche-screen">${nocheTop("De 7 lydfilene for å sove")}
    <div class="noche-body">
      <p class="lead-noche">Korte lydspor med Claudias stemme for å roe ned hodet som spinner. Legg deg ned, slå av lyset, trykk på play og lukk øynene. Hvis du sovner før det er ferdig, betyr det at det fungerte.</p>
      ${NOCHE.audios.map(a => `<div class="audio-card ${audioAbierto === a.n ? "on" : ""}" id="au-${a.n}">
        <div class="head"><span class="num">${a.n}</span><div class="mid"><p class="t">${esc(a.titulo)}</p><p class="s">${esc(a.para)}</p></div></div>
        <audio controls preload="none" src="${src(a.n)}" data-n="${a.n}"></audio>
        <p class="sin-audio" hidden>Lydfilen er snart tilgjengelig. I mellomtiden kan du lese teksten sakte og rolig.</p>
        <button class="ver-guion" onclick="verGuion(${a.n})">Teksten til lydsporet</button>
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
      <p class="sec-eyebrow">De 3 middagsfeilene</p>
      ${C.errores.map((e, i) => `<div class="paso"><span class="num rojo">${i + 1}</span><div class="mid"><p class="t">${esc(e.t)}</p><p class="d">${esc(e.d)}</p></div></div>`).join("")}
      <div class="regla-box" style="margin:1rem 0"><p class="t">Rekkefølgen på tallerkenen teller også om kvelden</p><p class="d" style="font-size:14px;line-height:1.5;margin-top:.4rem">${esc(C.plato)}</p></div>
      <p class="sec-eyebrow">10 middager som hjelper deg å sove</p>
      <div class="cenas">${C.platos.map((x, i) => `<div class="cena"><span class="n">${i + 1}</span><div><p class="t">${esc(x.n)}</p><p class="d">${esc(x.p)}</p></div></div>`).join("")}</div>
      <div class="corto"><p class="t">${esc(C.despertar.titulo)}</p><ol>${C.despertar.pasos.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
    </div></div>`);
}
function noche21() {
  const hoy = diaActual(); const h = nochesHechas(); const cuantas = Object.keys(h).length;
  const fila = (s) => Array.from({ length: 7 }, (_, i) => s * 7 + i + 1).map(n => `<button class="moon-day ${h[n] ? "done" : ""} ${n === hoy ? "today" : ""} ${n > hoy ? "futura" : ""}" onclick="detalleNoche(${n})"><span>${n}</span>${n === hoy ? "<i>I DAG</i>" : ""}</button>`).join("");
  render(`<div class="screen noche-screen">${nocheTop("21-nettersplanen")}
    <div class="noche-body">
      <p class="lead-noche">En natt for hver dag i programmet ditt, slik at søvnen følger smoothien fra start til slutt. Trykk på en natt for å se hva du skal gjøre.</p>
      <div class="progress" style="margin:.5rem 0 1.25rem"><div class="track"><i class="fill" style="width:${Math.round(cuantas / 21 * 100)}%"></i></div><span class="n">${cuantas} / 21</span></div>
      ${[0, 1, 2].map(s => `<p class="sec-eyebrow">${esc(NOCHE.semanas[s])}</p><div class="moon-row">${fila(s)}</div>`).join("")}
      <div id="det-noche"></div>
    </div></div>`);
  detalleNoche(hoy);
}
window.detalleNoche = n => {
  const el = document.getElementById("det-noche"); if (!el) return;
  const inf = infusionDe(n), au = audioDe(n), hecha = !!nochesHechas()[n];
  el.innerHTML = `<div class="det"><p class="t">Natt ${n}${n === diaActual() ? " · I dag" : ""}</p><p class="d">${esc(NOCHE.focos[n - 1] || "")}</p>
    <p class="d">${inf.emoji} ${esc(inf.nombre)} &nbsp;·&nbsp; 🎧 Lydspor ${au.n}: ${esc(au.titulo)}</p>
    ${n <= diaActual() ? `<button class="tn-check ${hecha ? "on" : ""}" onclick="marcarNoche(${n})">${hecha ? ic("CircleCheck") + " Fullført" : "Marker som fullført"}</button>` : ""}</div>`;
};

/* ---------- REGALOS ---------- */
let ui = { matAbierto: false, grupos: {} };
function viewRegalos() {
  const premium = esPremium();
  const grupo = (id, label, icono, lista) => `<div class="group ${ui.grupos[id] ? "open" : ""}">
      <button class="group-head" onclick="toggleGrupo('${id}')"><span class="ic">${ic(icono)}</span><span class="mid"><span class="t">${esc(label)}</span><span class="s">${lista.length} ressurser · trykk for å åpne</span></span>${ic("ChevronDown", "chev")}</button>
      ${ui.grupos[id] ? `<div class="group-body">${lista.map(m => `<button class="mat-item" onclick="abrirHtml('${m.archivo}', '${esc(m.titulo).replace(/'/g, "\\'")}')"><span class="dot">${ic("ChevronRight")}</span><span class="t truncate">${esc(m.titulo)}</span>${ic("Download", "end")}</button>`).join("")}</div>` : ""}
    </div>`;
  render(`<div class="screen">
    ${topbarSimple("Mine gaver")}
    <div class="regalos-body">
      <p class="intro">Dine bonus: last dem ned og bruk dem når du vil.</p>
      <p class="sec-eyebrow">Til nedlasting</p>
      <div class="stack">${REGALOS.map(r => `<a class="gift-card" href="${r.archivo}" target="_blank" rel="noopener"><span class="ic">${ic("FileText")}</span><span class="mid"><span class="t">${esc(r.titulo)}</span><span class="s">${esc(r.desc)}</span></span><span class="end">${ic("Download")}</span></a>`).join("")}</div>
      ${premium ? `
      <button class="club-mat ${ui.matAbierto ? "open" : ""}" onclick="toggleMat()"><span class="ic">${ic("FolderOpen")}</span><span class="mid"><span class="t">${ic("Sparkles")} Eksklusive ressurser i klubben</span><span class="s">${ui.matAbierto ? "Trykk for å lukke" : "Trykk her for å åpne"}</span></span>${ic("ChevronDown", "chev")}</button>
      ${ui.matAbierto ? `<div class="stack" style="margin-top:.75rem">
        ${grupo("prot", "Protokoller for uforutsette hendelser", "Umbrella", PROTOCOLOS)}
        ${grupo("rec", "Eksklusive oppskrifter", "GlassWater", RECETAS)}
        ${grupo("rit", "7-minutters rutiner", "Flower2", RITUALES)}
      </div>` : ""}` : ""}
    </div>
  </div>`);
}
window.toggleMat = () => { ui.matAbierto = !ui.matAbierto; viewRegalos(); };
window.toggleGrupo = id => { ui.grupos[id] = !ui.grupos[id]; viewRegalos(); };

/* ---------- CLUB (página de oferta del upsell) ---------- */
function viewClub() {
  const v = CONFIG.CLUB_VSL_URL; const esMp4 = /\.(mp4|webm|m4v)(\?|$)/i.test(v);
  const video = !v ? `<div class="placeholder">${ic("Play")}<span>Presentasjonsvideo<br>(laster opp)</span></div>`
    : esMp4 ? `<video src="${esc(v)}" playsinline controls></video>` : `<iframe src="${esc(v)}" title="Video" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  const feats = [
    { icon: ic("Gauge"), t: "Protokoller for uforutsette hendelser", s: "Fest, reise, vanskelige dager i måneden, latskap: klare til bruk." },
    { icon: WA(""), t: `${CONFIG.DRA} personlig på WhatsApp`, s: "Tett oppfølging, du er aldri alene." },
    { icon: ic("Scale"), t: "Min utvikling", s: "Bilde, vekt og hvordan du føler deg, dag for dag." }
  ];
  render(`<div class="screen">
    ${topbarSimple(CONFIG.DRA)}
    <div class="club-body">
      <div class="club-hero"><div class="wa">${WA("")}</div><h1>${esc(CONFIG.DRA)} på WhatsApp</h1><p>${esc(CONFIG.PROGRAMA)} viser deg veien; ${esc(CONFIG.DRA)} går den sammen med deg på WhatsApp.</p></div>
      <div class="video-card"><div class="ratio ${CONFIG.CLUB_VSL_VERTICAL ? "vertical" : ""}">${video}</div></div>
      <p class="video-note">${ic("Play")} Se videoen før du bestemmer deg</p>
      <div class="features">${feats.map(f => `<div class="feature"><span class="ic">${f.icon}</span><div><p class="t">${esc(f.t)}</p><p class="s">${esc(f.s)}</p></div></div>`).join("")}</div>
      <div class="price-card"><p class="pre">Full tilgang</p><p class="price">${esc(CONFIG.CLUB_PRECIO)}</p><p class="once">engangsbetaling</p><p class="desc">${esc(CONFIG.DRA)} i 21 dager + protokoller og ressurser for alltid.</p><p class="gar">${ic("ShieldCheck")} 7 dagers ubetinget garanti</p></div>
      <ul class="bullets">${["Umiddelbar tilgang etter betaling", "Ingen abonnement, ingen overraskelser", "Du logger inn med samme e-post"].map(b => `<li>${ic("Check")} ${esc(b)}</li>`).join("")}</ul>
    </div>
    <div class="cta-bar"><button class="cta-gold" onclick="irClub()">${WA("wa")}<span>Jeg vil ha ${esc(CONFIG.DRA)} på min WhatsApp</span></button></div>
  </div>`);
}
window.irClub = () => {
  if (!CONFIG.CLUB_URL) { toast("Betalingssiden for Klubben er ikke konfigurert ennå.", "info"); return; }
  const email = state.cuenta?.email ? (CONFIG.CLUB_URL.includes("?") ? "&" : "?") + "e=" + encodeURIComponent(state.cuenta.email) : "";
  window.open(conAtrib(CONFIG.CLUB_URL + email), "_blank", "noopener");
};

/* ---------- MI CUENTA ---------- */
function viewPerfil() {
  const c = state.cuenta || {}; const premium = esPremium();
  const nombre = (c.email || "Du").split("@")[0];
  render(`<div class="screen">
    ${topbarSimple("Min konto")}
    <div class="perfil-body">
      <div class="me-card">${wb(56)}<div class="mid"><p class="name truncate">${esc(nombre)}</p><p class="mail truncate">${esc(c.email || "")}</p><span class="badge ${premium ? "gold" : "verde"}">${premium ? ic("Crown") : ""}${premium ? "Klubbmedlem" : "Grunntilgang"}</span></div></div>
      <div class="list-card">
        ${tieneDieta() ? `<button class="list-row" onclick="go('#/dieta')">${ic("Utensils", "lead")}<span class="t">${esc(DIETA.nombre)}<small>Dine 21 dager med lunsj og middag</small></span>${ic("ChevronRight", "chev")}</button>` : ""}
        ${mostrarInstalar() ? `<button class="list-row" onclick="instalarApp()">${ic("Download", "lead")}<span class="t">Installer appen på telefonen min<small>Ikonet vil ligge ved siden av de andre appene dine</small></span>${ic("ChevronRight", "chev")}</button>` : ""}
        <button class="list-row" onclick="accActualizar()">${ic("RefreshCw", "lead")}<span class="t">Oppdater kjøpene mine<small>Hvis du har gjort et nytt kjøp, trykk her</small></span>${ic("ChevronRight", "chev")}</button>
        ${!premium && CONFIG.CLUB_URL ? `<button class="list-row" onclick="go('#/club')">${ic("Crown", "lead")}<span class="t">Oppdag Premiumklubben</span>${ic("ChevronRight", "chev")}</button>` : ""}
      </div>
      ${c.verificado === false && accesoActivo() ? `<div class="notice">E-posten din er ikke bekreftet ennå. Hvis du allerede har kjøpt, trykk på «Oppdater kjøpene mine».</div>` : ""}
      ${!accesoActivo() && CONFIG.CLUB_URL ? `<div class="test-box"><p class="t">${ic("FlaskConical")} Testmodus – se som…</p><div class="grid">
        <button class="opt ${!premium ? "on-verde" : ""}" onclick="pruebaPlan(false)">Grunntilgang</button>
        <button class="opt ${premium ? "on-gold" : ""}" onclick="pruebaPlan(true)">Premium</button>
        <button class="opt ${state.pruebaDieta ? "on-gold" : ""}" onclick="pruebaDieta()">${state.pruebaDieta ? "Med måltidsplan ✓" : "Uten måltidsplan"}</button><button class="opt ${state.pruebaNoche ? "on-gold" : ""}" onclick="pruebaNoche()">${state.pruebaNoche ? "Med natt ✓" : "Uten natt"}</button></div></div>` : ""}
      <div style="margin-top:1.5rem"><button class="btn outline lg full" onclick="accSalir()">${ic("LogOut")} Logg ut</button></div>
      <p class="version">${esc(CONFIG.MARCA)} · ${esc(CONFIG.VERSION)}</p>
    </div>
  </div>`);
}
window.pruebaNoche = () => { state.pruebaNoche = !state.pruebaNoche; save(); toast(state.pruebaNoche ? "Du har nå Nattens hemmelighet 🌙" : "Du har ikke lenger Nattens hemmelighet"); viewPerfil(); };
window.pruebaDieta = () => { state.pruebaDieta = !state.pruebaDieta; save(); toast(state.pruebaDieta ? "Du har nå Måltidsplanen uten topper 🍽️" : "Du har ikke lenger Måltidsplanen"); viewPerfil(); };
window.pruebaPlan = (premium) => { state.pruebaPremium = premium; save(); toast(premium ? "Du er nå medlem av Klubben 💛" : "Du har nå basistilgang"); viewPerfil(); };

/* ---------- Instalar la app en el celular (ícono en la pantalla de inicio) ---------- */
// Android/Chrome: botón propio con el aviso nativo (beforeinstallprompt). iPhone: Apple no lo permite, mostramos los 3 pasos de Safari.
// Dentro de Instagram/Facebook/TikTok/etc. no se puede instalar: avisamos y damos el link para abrirlo en el navegador.
let avisoInstalar = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); avisoInstalar = e; if (location.hash === "" || location.hash === "#/") { if (state.cuenta) viewHome(); } });
window.addEventListener("appinstalled", () => { state.instalada = true; save(); avisoInstalar = null; toast("Sånn! Appen er på telefonen din 💛"); if (state.cuenta && (location.hash === "" || location.hash === "#/")) viewHome(); });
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
  if (/GSA\//i.test(UA)) return "Google-appen";
  if (esAndroid() && /; wv\)/.test(UA)) return "denne appen";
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
    <div class="mid"><p class="t">Installer appen på telefonen din</p><p class="s">Ikonet vil ligge ved siden av de andre appene dine, og du kommer rett inn uten å måtte lete etter lenken.</p></div>
    <div class="acciones"><button class="btn gold sm" onclick="instalarApp()">📲 Installer</button><button class="btn ghost sm" onclick="ocultarInstalar()">Ikke nå</button></div>
  </div>`;
}
window.ocultarInstalar = () => { state.instalarOculto = Date.now(); save(); viewHome(); };
const paso = (n, icono, txt) => `<div class="paso"><span class="n">${n}</span><span class="txt">${txt}</span>${icono ? `<span class="pic">${icono}</span>` : ""}</div>`;
window.instalarApp = async () => {
  if (enApp()) { toast("Du bruker allerede appen 💛"); return; }
  const interno = navegadorInterno();
  const link = location.origin + location.pathname + (state.cuenta?.email ? "?e=" + encodeURIComponent(state.cuenta.email) : "");
  if (interno) {
    const chrome = esAndroid() ? `<a class="btn gold lg full" href="intent://${location.host}${location.pathname}${state.cuenta?.email ? "?e=" + encodeURIComponent(state.cuenta.email) : ""}#Intent;scheme=https;package=com.android.chrome;end">Åpne i Chrome</a>` : "";
    abrirHoja(`<div class="install-sheet">
      <p class="lead">Du ser på appen i <b>${esc(interno)}</b>, og derfra kan den ikke installeres. Åpne den i ${esIOS() ? "<b>Safari</b>" : "<b>Chrome</b>"}:</p>
      ${chrome}
      ${paso(1, SVG_MENU, `Trykk på de <b>tre små prikkene</b> (øverst eller nederst til høyre).`)}
      ${paso(2, "", `Velg <b>«Åpne i nettleser»</b>${esIOS() ? " eller <b>«Åpne i Safari»</b>" : " eller <b>«Åpne i Chrome»</b>"}.`)}
      ${paso(3, "", `Der trykker du igjen på <b>📲 Installer</b>.`)}
      <p class="o">Ser du ikke dette alternativet? Kopier lenken og lim den inn i ${esIOS() ? "Safari" : "Chrome"}:</p>
      <button class="btn outline lg full" onclick="copiarLinkApp('${esc(link)}')">${ic("FileText")} Kopier applenken</button>
    </div>`, "Installer appen");
    return;
  }
  if (avisoInstalar) {                                   // Android/Chrome: aviso nativo
    avisoInstalar.prompt();
    const r = await avisoInstalar.userChoice.catch(() => null); avisoInstalar = null;
    if (r && r.outcome === "accepted") { state.instalada = true; save(); toast("Det er i orden! Se etter «Triksetklubben»-ikonet på telefonen din 💛"); viewHome(); }
    return;
  }
  if (esIOS()) {
    // En iPhone la app instalada no comparte la memoria de Safari: guardamos el correo en el link para que entre sola la primera vez
    if (state.cuenta?.email) history.replaceState(history.state, "", location.pathname + "?e=" + encodeURIComponent(state.cuenta.email) + location.hash);
    const safari = !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(UA);
    abrirHoja(`<div class="install-sheet">
      ${safari ? "" : `<p class="lead">På iPhone er det best å gjøre det fra <b>Safari</b>. Hvis du ikke ser alternativet, kopier lenken og åpne den i Safari.</p>`}
      ${paso(1, SVG_COMPARTIR, `Trykk på <b>Del</b>-knappen (firkanten med pilen som peker opp), nederst i midten av skjermen.`)}
      ${paso(2, SVG_AGREGAR, `Rull ned og trykk på <b>«Legg til på hjemskjerm»</b>.`)}
      ${paso(3, "", `Øverst til høyre, trykk på <b>«Legg til»</b>. Ferdig! Ikonet for <b>Triksetklubben</b> dukker opp ved siden av appene dine.`)}
      <img class="install-icono" src="icons/icon-192.png" alt="Ikon for Triksetklubben">
      <button class="btn soft lg full" onclick="marcarInstalada()">Jeg har lagt den til ✓</button>
      ${safari ? "" : `<button class="btn outline lg full" style="margin-top:.5rem" onclick="copiarLinkApp('${esc(link)}')">${ic("FileText")} Kopier lenken</button>`}
    </div>`, "Installer appen");
    return;
  }
  abrirHoja(`<div class="install-sheet">
    ${paso(1, SVG_MENU, `Trykk på de <b>tre små prikkene</b> øverst til høyre i Chrome.`)}
    ${paso(2, SVG_AGREGAR, `Velg <b>«Installer appen»</b> eller <b>«Legg til på startskjermen»</b>.`)}
    ${paso(3, "", `Bekreft med <b>«Installer»</b>. Ikonet for <b>Triksetklubben</b> vil være sammen med appene dine.`)}
    <img class="install-icono" src="icons/icon-192.png" alt="Ikon for Triksetklubben">
    <button class="btn soft lg full" onclick="marcarInstalada()">Jeg har installert den ✓</button>
  </div>`, "Installer appen");
};
window.marcarInstalada = () => { state.instalada = true; save(); cerrarHoja(); toast("Super! Fra nå av går du inn via ikonet 💛"); viewHome(); };
window.copiarLinkApp = async (link) => {
  try { await navigator.clipboard.writeText(link); toast("Lenke kopiert. Lim den inn i nettleseren din 💛"); }
  catch (e) { prompt("Kopier denne lenken og lim den inn i nettleseren din:", link); }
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
