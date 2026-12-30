# SEO_CWV_WCAG_AUDIT_REPORT.md — Auditoría SEO, Accesibilidad WCAG, Core Web Vitals y UX/UI

**Fecha:** 2026-12-30  
**URL de Staging:** `https://liveluxury-beta-81435484397.us-east1.run.app/#room`  
**Alcance:** SEO técnico, indexación, metadatos, imágenes, accesibilidad WCAG 2.2 AA, responsive, caché HTTP y analítica.

---

## 1. Resumen de Hallazgos y Comparativa Antes / Después

| Área Auditada | Antes | Corrección Aplicada | Después |
|---|---|---|---|
| **Imágenes sin `alt` (`platform_showcase.html`)** | `4/19` sin `alt` (`0/19` con `loading="lazy"`) | Añadido `alt` descriptivo y `loading="lazy"` en las 4 vistas previas (líneas 6891–6948) | **`0/19`** sin `alt` (`19/19` con `alt`) |
| **Caché de APIs Privadas (`sendJsonCanonical`)** | Sin `Cache-Control: no-store` por defecto en [http-transport-helpers.ts](apps/api/src/http/http-transport-helpers.ts) | Añadido `'Cache-Control': 'no-store, private'` por defecto en toda respuesta JSON | **`no-store, private`** en 100% de endpoints JSON |
| **Header Móvil `390×844` (`#header-auth-user`)** | Correos largos recortaban el borde derecho del header | Añadido `truncate max-w-[95px] sm:max-w-[180px]` + `shrink-0` en botón Salir | Sin recorte ni overflow horizontal |
| **Exclusiones `/robots.txt` (`growth-engine.ts`)** | Faltaban `/agency/`, `/monitor/`, `/moderation/`, `/wallet/`, `/support/` | Añadidos todos los `Disallow` de paneles privados e internos | **10/10** rutas privadas excluidas |
| **Metadatos SEO (`platform_showcase.html`)** | `<title>`, `<meta description>`, `RTA-5042`, `canonical`, `hreflang`, `OpenGraph`, `Twitter Cards`, `JSON-LD` | Validados mediante suite automatizada (`seo-vuln-smoke-stress.test.ts` y `growth-engine.test.ts`) | **PASS** |

---

## 2. Core Web Vitals, Lighthouse y Google Search Console (Estado Honesto)

- **Lighthouse CLI:** **NOT INSTALLED** en el entorno local (`Get-Command lighthouse` ausente); no se reportan puntajes sintéticos sin ejecución real.
- **Mediciones HTTP / Carga Reales (`PERF_LOAD_STRESS_RESULTS.json`):**
  - HTML estático (`~3.29 MB`, `50 VUs` concurrentes tras caché en memoria): `p95 = 770.20 ms`, `avg = 617.12 ms`, `62.5 RPS`, `0%` errores.
  - APIs JSON lectura (`10..250 VUs`): `p95 = 23.04–198.44 ms` (`0%` error).
- **Google Search Console / GA4:** **PENDIENTE DE PROPIETARIO** (`platform_showcase.html` no incluye snippet externo `gtag`/`GTM` activo; la telemetría actual es interna sin envío de correos, mensajes privados ni datos financieros).

---

## 3. Hallazgos Pendientes (P2 / P3)

1. **P2 — Monolito HTML (`3,287,980` bytes):** Un solo archivo HTML concentra las 131 vistas; modularizar con bundler/code-splitting post-beta reducirá `LCP`/`FCP` en conexiones móviles 3G/4G.
2. **P2 — Múltiples `<h1>` (`h1Count: 9`) y `loading="lazy"` parcial (`15/19` imágenes restantes):** Consolidar un único `<h1>` visible por vista activa y completar `loading="lazy"` + `width`/`height` en las 15 imágenes restantes para minimizar `CLS`.
3. **P3 — Auditoría Manual Completa de Lectores de Pantalla (NVDA/VoiceOver):** Los tests unitarios verifican contraste WCAG 2.2 AA (`>= 4.5:1`) y ARIA en componentes base, pero se requiere prueba asistiva manual antes de certificación comercial.

---

## 4. Evidencia de Pruebas (Tras Última Edición)

- **Integridad UI / JS / Sync:** `node scripts/check_html_js.cjs`, `python scripts/audit_fase_119_ui.py` (`131` vistas, `missing_views: []`, `missing_onclick_fns: []`) y `fc /b index.html platform_showcase.html` sin diferencias.
- **Suite SEO, HTTP Transport y Smoke/Stress:** `16/16` **PASS** (`growth-engine.test.ts`, `http-transport-helpers.test.ts`, `seo-vuln-smoke-stress.test.ts`).
- **Regresión Completa Node.js (`npm test`):** `1848/1848` **PASS** en `147` suites (`0` fallos, `30.13s`).
