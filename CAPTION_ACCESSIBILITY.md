# Conformidad de Accesibilidad de Subtítulos WCAG 2.2 AA / AAA

## 1. Criterios de Éxito Cumplidos
- **WCAG 1.2.4 (Subtítulos en Directo):** Proveer subtítulos para todo el contenido de audio en directo.
- **WCAG 1.4.3 / 1.4.6 (Contraste Mínimo y Mejorado):**
  - Fondo negro con opacidad 85% (`#000000D9`).
  - Texto amarillo de alto contraste (`#FFFF00`) o blanco puro (`#FFFFFF`).
  - Relación de contraste calculada: **8.5:1** (supera el umbral AAA de 7.0:1).
- **WCAG 1.4.12 (Espaciado de Texto):** Altura de línea 1.4x y espaciado entre palabras optimizado.
- **Soporte de Lectores de Pantalla:** Región `aria-live="polite"` y etiqueta `role="status"` para compatibilidad con lectores NVDA, JAWS y VoiceOver.
