# Especificación FASE 5.A — Directorio de Descubrimiento, Filtros y Favoritos de Espectadores

## 1. Experiencia de Descubrimiento para Espectadores

### A. Directorio Principal (`/discover`)
- **Buscador Accesible**: Campo de búsqueda con icono, botón de limpieza (`aria-label="Limpiar búsqueda"`), y anuncio de resultados encontrados en tiempo real (`aria-live="polite"`).
- **Filtros Contextuales**:
  - Filtro de estado: `Solo en Vivo` vs `Todos`.
  - Filtro de categorías: `Tendencias`, `Conversación`, `Exclusivos`, `Nuevos Talentos`.
  - Filtro por idioma y etiquetas de interacción.
- **Cuadrícula Responsive (CSS Grid)**:
  - Móvil (< 640px): 1 columna completa con tarjetas ergonómicas.
  - Tableta (640px - 1024px): 2–3 columnas.
  - Escritorio (> 1024px): 4 columnas optimizadas.
- **Tarjetas de Emisión (`StreamCard`)**:
  - Miniatura con ratio de aspecto fijo 16:9 (cero CLS).
  - Distintivo `EN VIVO` en color de acento con alto contraste y badge de espectadores.
  - Nombre del creador, insignia de verificación de identidad, categoría y botón directo para seguir.

### B. Perfil del Creador (`/creators/[slug]`)
- Cabecera artística, biografía, horarios habituales de transmisión y tarifas visibles.
- Acciones principales: `Entrar al Directo` (si está transmitiendo) y `Guardar en Favoritos` (`aria-pressed`).

### C. Favoritos (`/following`)
- Agrupación clara entre creadores transmitiendo en vivo y creadores desconectados.
- Estado vacío (`EmptyState`) cuando no hay seguidos, con botón directo a `/discover`.

## 2. Requisitos WCAG 2.2 AA y Rendimiento
- **Foco visible**: Cada tarjeta es un enlace accesible operable íntegramente con `Tab` y `Enter`.
- **Rendimiento de Carga**: Skeletons coincidentes durante la carga para evitar movimientos de diseño (CLS ≤ 0.05).
- **Localización**: Cadenas externas y formato numérico adaptado (ej. "1.2K espectadores").

## 3. Criterios de Aceptación de FASE 5.A
- [x] Especificación de interfaz de descubrimiento y favoritos formalizada.
- [x] Contratos de datos de creadores y salas definidos con TypeScript estricto.
- [x] Motor de búsqueda y filtrado determinista desarrollado y probado.
