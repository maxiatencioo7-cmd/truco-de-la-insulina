> **Versión Bulgaria (bulgaria/app-new/)** — copia de polonia/app con `i18n/bg.json` (sin pl.json), `APP_LANG='bg'`.
> Carpetas de upsells renombradas a los slugs de la tienda búlgara: `son/` (modo `sen`), `sladko/` (modo `slodycze`), `sokove/` (modo `soki`); `menu/` y `prostata/` igual.
> El resto de este archivo describe la versión polaca original.

# App del comprador — Japoński Fioletowy Mounjaro (Polonia)

App web estática (sin build, sin librerías). Se sirve en `https://pl.kenjijuice.com/app/`.

## Links de entrega (no cambiar nombres de carpetas)
| URL | Modo (`APP_MODE`) | Qué es |
|---|---|---|
| `/app/` | `main` | Producto principal: protocolo del jugo, plan 21 días, peso y cintura con gráfico, 10 cenas, 7 versiones, lista de compras, recordatorio, frases de Pan Kenji, FAQ |
| `/app/menu/` | `menu` | Upsell «Menu Anty-Brzuch · 21 dni»: 21 días × desayuno/almuerzo/cena + lista de compras por semana + reglas |
| `/app/sen/` | `sen` | Upsell «Sen, który spala tłuszcz»: rutina, respiración 4-7-8 guiada, 6 bebidas, plan de 14 noches |
| `/app/slodycze/` | `slodycze` | Upsell «Słodycze bez wyrzutów sumienia»: 30 recetas con ingredientes y pasos, favoritos, filtro |
| `/app/soki/` | `soki` | Upsell «30 nowych fioletowych soków»: 30 jugos, jugo del día, marcar probados, favoritos |
| `/app/prostata/` | `prostata` | Extra «Spokojna Prostata»: té, hábitos, alimentos, 14 días |

La app principal **no enlaza** a los upsells (para no regalarlos): cada comprador entra a su extra por el link que le llega.

## Archivos
- `index.html` y `<carpeta>/index.html` → solo fijan `APP_LANG`, `APP_MODE`, `APP_BASE` y cargan `app.css` + `app.js`.
- `app.js` → toda la lógica. **No tiene textos**: todo sale de `i18n/<idioma>.json`.
- `app.css` → estética (violeta, ola seigaiha, sello hanko 紫, Cormorant Garamond + Inter de Google Fonts).
- `i18n/pl.json` → TODOS los textos en polaco (incluye el contenido de los upsells).
- `img/*.webp` → fotos (ninguna tiene texto adentro, sirven para cualquier idioma). `img/icon-*.png` → íconos (sin texto).
- `sw.js` + `manifest.webmanifest` → funciona offline y se puede agregar a la pantalla del celular.
- Datos del usuario: `localStorage` con prefijo `jmj_<idioma>_` (plan, vasos, peso/cintura, compras, favoritos…).

## Cómo agregar un idioma (ej. búlgaro)
1. Copiá la carpeta `app/` entera al funnel del otro país.
2. Copiá `i18n/pl.json` → `i18n/bg.json` y traducí **solo los valores** (no las claves). Cambiá `"lang": "bg"`.
   - No traducir: `"img"` (nombres de fotos), `"kanji"`, `"vk"`, `"k"` de las reglas (son kanji decorativos), números (`time`, `scale`, `from`/`to`).
   - Revisar que el menú y las recetas tengan sentido local (ej. platos polacos → búlgaros).
3. En los 6 `index.html` cambiá `window.APP_LANG='pl'` → `'bg'` y `<html lang="pl">` → `lang="bg"`.
4. En `manifest.webmanifest` traducí `name` / `short_name`.
5. Fuentes: Cormorant Garamond e Inter ya traen cirílico (Google lo sirve solo); no hay que tocar nada.
6. Probá local: `python3 -m http.server 8795` desde la carpeta del país y abrí `/app/`, `/app/menu/` etc.

## Fotos (`img/`)
kenji, kenji-face (Pan Kenji, generado con referencia a `vsl/av/kenji.jpg`), glass, ingredients, prep, evening, kitchen,
berries, greenjuice, creamy, cabbage, breakfast, lunch, dinner, soup, sleep, dessert1, dessert2, dessert3, prostata.
Todas sin texto. Se reusan por categoría en las recetas (campo `"img"` del JSON).
