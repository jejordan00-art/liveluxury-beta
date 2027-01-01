# 15. Correcciones Realizadas en PROMPT 28

| ID | Problema detectado | Archivo(s) | Corrección aplicada | Estado |
| --- | --- | --- | --- | --- |
| `A11Y-01` | `#view-landing` usaba `<h2>` como título principal (`0` `<h1>` visibles en portada) | `platform_showcase.html`, `index.html` | Promovido el encabezado principal de `#view-landing` a `<h1>` manteniendo estilos visuales y paridad binaria (`True`) | `FIXED` |
| `A11Y-02` | Selectores `<select>` en `#view-discover` y `#room` sin `aria-label` accesible | `platform_showcase.html`, `index.html` | Añadido `aria-label` a `#cb-region-select`, selector regional de `#view-discover`, `#tip-menu-preset-select` y `#chat-target-lang` | `FIXED` |
