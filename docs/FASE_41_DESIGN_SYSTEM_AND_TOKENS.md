# FASE 41: SISTEMA DE DISEÑO UNIVERSAL Y GESTOR DE TOKENS
## ESPECIFICACIÓN TÉCNICA DE TOKENS VISUALES, COMPONENTES Y RESPONSIVE DESIGN

### 1. TOKENS DE DISEÑO CENTRALIZADOS (CSS VARIABLES)
```css
:root {
  /* Fondos y Superficies Dark */
  --color-canvas-bg: #080911;
  --color-surface-base: #0f111e;
  --color-surface-elevated: #16192e;
  --color-surface-hover: #1f2342;
  
  /* Paleta Primaria & Acentos */
  --color-brand-primary: #8B5CF6; /* Violeta Luxury */
  --color-brand-secondary: #6366F1; /* Indigo */
  --color-brand-accent: #EC4899; /* Rosa Neón */
  --color-brand-gold: #F59E0B; /* VIP Gold */
  
  /* Textos & Legibilidad */
  --color-text-primary: #F8FAFC; /* Contraste 14.8:1 */
  --color-text-secondary: #94A3B8; /* Contraste 5.2:1 */
  --color-text-muted: #64748B;
  
  /* Estados de Interacción */
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-danger: #EF4444;
  --color-focus-ring: #A78BFA;
  
  /* Bordes y Radios */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
}
```

### 2. COMPONENTES Y PATRONES COMPARTIDOS
- **Botón Accesible (`AccessibleButton`):**
  - Área táctil mínima en móvil de 44x44 px (cumple WCAG 2.5.8 Criterio de Tamaño de Objetivo).
  - Indicador de foco visible de 2px con offset de 2px en `var(--color-focus-ring)`.
  - Atributos `aria-busy="true"` y `disabled` en estado de carga.
- **Diálogo Compuesto Accesible (`AccessibleModal`):**
  - `role="dialog"`, `aria-modal="true"`, `aria-labelledby` y `aria-describedby`.
  - Trampa de foco que cicla ordenadamente entre elementos interactivos internos con Tab y Shift+Tab.
- **Skeletons de Carga Progresiva:**
  - Sustituyen spinners circulares genéricos por siluetas de contenido con shimmer sutil (desactivable con reduced motion).
- **Tablas de Datos Inteligentes:**
  - Paginación de 10 a 50 filas, ordenación de columnas accesible con `aria-sort`, y tarjetas colapsables en móvil.
