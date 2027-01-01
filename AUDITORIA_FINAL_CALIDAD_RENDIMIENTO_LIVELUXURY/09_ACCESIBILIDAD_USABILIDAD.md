# 09. Accesibilidad y Usabilidad

## Herramientas Externas
- `lighthouse` CLI y `axe` CLI: **`NOT_AVAILABLE`** en el entorno local (no se reportan puntuaciones inventadas).

## Hallazgos Observados en Navegador Real y Correcciones Aplicadas
1. **Imágenes visibles sin `alt`:** `0` de `4` imágenes visibles en `#view-discover` (`PASS`).
2. **Botones sin etiqueta:** `0` de `36` en `#view-discover` y `0` de `86` en `#room` (`PASS`).
3. **Encabezado `<h1>` ausente en vista de entrada (`FAIL` detectado -> `FIXED`):** `#view-landing` usaba `<h2>` en lugar de `<h1>`. Corregido a `<h1>` en `platform_showcase.html` e `index.html`.
4. **Selectores `<select>` sin `aria-label` (`PARTIAL FAIL` detectado -> `FIXED` parcialmente):** Se añadió `aria-label` a `#cb-region-select`, filtro regional de `#view-discover`, `#tip-menu-preset-select` y `#chat-target-lang`. Quedan algunos `<select>` secundarios de barra/sala (`#global-currency-selector`, `#theme-selector-desktop`, `#apt-time-select`, `#apt-duration-select`) pendientes de etiquetado menor (`OPEN` / `LOW`).
