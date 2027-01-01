# 13. Pruebas de Experiencia de Usuario y Responsive

## Verificación Real en Navegador (`http://127.0.0.1:8084/platform_showcase.html`)
- **Escritorio (`1920 × 1080`) y Móvil (`360 × 800`) en sesión autenticada `VIEWER`:**
  - `0` errores JS de consola y `0` excepciones no controladas.
  - `0` overflow horizontal en `#view-discover` y `#view-wallet` a `360 × 800` (`html`/`body`/`header`/`main` en `355px`, `#view-wallet` en `323px`, delta horizontal `0`).
  - `#admin-only-wallet-tools` oculto (`isVisible: false`) en ambas resoluciones.
  - **Accesibilidad verificada:** `0` imágenes visibles sin `alt`, `<h1>` visible en `#view-landing`, y `aria-label` no vacíos en `#global-currency-selector`, `#theme-selector-desktop`, `#cb-region-select`, `#tip-menu-preset-select` y `#chat-target-lang`.
  - **Observación visual menor (`UX-MOB-01` / `LOW`):** En la cabecera móvil (`360×800`) tras iniciar sesión, el botón de avatar derecho (`"N"`) se comprime a `9.16px` de ancho dentro de los `360px` (sin overflow horizontal).
- **Resoluciones previas (`D314`):** `1920×1080`, `1366×768`, `1024×768`, `768×1024`, `390×844`, `360×800` con `hScrollShift = 0`.
