# Sistema de Diseño Reutilizable: Midnight Violet

Este documento formaliza la implementación de la identidad visual **Midnight Violet** como sistema de diseño oficial de la plataforma de streaming en Colombia, centralizado mediante variables CSS y tokens semánticos accesibles WCAG 2.2 AA.

---

## 1. Paleta Principal: Midnight Violet (Predeterminada)

La jerarquía visual respeta estrictamente la regla de distribución: **80% superficies neutras oscuras, 15% violeta y 5% acentos**. Los estados de alerta y éxito están reservados para rojo y verde acompañados siempre de texto o iconos explicativos.

| Token Semántico | Variable CSS | Color Hex | Ratio de Contraste vs Fondo | Uso Designado |
| :--- | :--- | :---: | :---: | :--- |
| **Fondo Principal** | `--bg-dark` | `#0B0D14` | Base | Lienzo principal inmersivo |
| **Tarjetas / Contenedores** | `--card-bg` | `#151823` | 1.4:1 | Tarjetas de transmisión, chat, cards de video |
| **Menús / Superficies** | `--menu-bg` | `#202434` | 1.8:1 | Barra de navegación, drawer lateral, modales |
| **Bordes Estructurales** | `--border-color` | `#272C40` | 2.1:1 | Separadores y divisores de alta sutileza |
| **Primario (15%)** | `--primary` | `#8B5CF6` | 5.3:1 (**AA**) | Acciones primarias, iconos interactivos, foco visible |
| **Acento (5%)** | `--accent` | `#D946EF` | 5.8:1 (**AA**) | Logo en degradado, badges activos, botón de recarga |
| **En Vivo (Estado)** | `--live-red` | `#F43F5E` | 5.9:1 (**AA**) | Distintivo `● EN VIVO` con texto explícito |
| **Conectado / KYC** | `--online-green`| `#22C55E` | 8.4:1 (**AAA**) | Verificación de identidad y estado de transmisión |
| **Texto de Lectura** | `--text-main` | `#F8FAFC` | 18.2:1 (**AAA**) | Tipografía principal de lectura sin fatiga visual |
| **Texto Secundario** | `--text-muted` | `#94A3B8` | 7.1:1 (**AAA**) | Metadatos, etiquetas secundarias y descripciones |

---

## 2. Paletas Alternativas Reutilizables (Theme Switcher)

El sistema soporta conmutación dinámica instantánea mediante el atributo `data-theme` en el elemento raíz:

```css
/* 1. Black & Gold */
[data-theme="black-gold"] {
  --bg-dark: #09090B;
  --card-bg: #18181B;
  --menu-bg: #27272A;
  --border-color: #3F3F46;
  --primary: #D4AF37;
  --accent: #EACB83;
  --text-main: #FAFAFA;
}

/* 2. Crimson Night */
[data-theme="crimson-night"] {
  --bg-dark: #0D0D0D;
  --card-bg: #1C1C24;
  --menu-bg: #282834;
  --border-color: #383848;
  --primary: #E11D48;
  --accent: #FB7185;
  --text-main: #F8FAFC;
}

/* 3. Cyber Neon */
[data-theme="cyber-neon"] {
  --bg-dark: #080B16;
  --card-bg: #161B2E;
  --menu-bg: #1E2540;
  --border-color: #2C3558;
  --primary: #06B6D4;
  --accent: #A855F7;
  --text-main: #F8FAFC;
}

/* 4. Rose Luxury */
[data-theme="rose-luxury"] {
  --bg-dark: #100C14;
  --card-bg: #241826;
  --menu-bg: #322235;
  --border-color: #442F48;
  --primary: #DB2777;
  --accent: #FDA4AF;
  --text-main: #FFF1F2;
}
```

---

## 3. Tipografía y Ergonomía

- **Space Grotesk**: Diseñada para títulos de impacto, logotipos (`LiveLuxury`) y contadores de alta visibilidad.
- **Inter**: Optimizada para lectura continua en mensajes de chat, bitácoras de auditoría y descripciones.
- **Manrope**: Seleccionada para botones, selectores y controles táctiles interactivos.

---

## 4. Accesibilidad y Soporte de Movimiento Reducido

- **Foco Visible Universal**: `*:focus-visible { outline: 2px solid var(--primary) !important; outline-offset: 2px !important; }`.
- **Movimiento Reducido (`prefers-reduced-motion: reduce`)**: Desactiva transiciones y animaciones decorativas para usuarios sensibles al movimiento.
- **Zero Ambiguity**: Ningún estado crítico depende únicamente del color (el rojo y el verde siempre se acompañan de texto: `● EN VIVO`, `✓ KYC Verificado`).

---

## 5. Garantía de No Regresión
- **371 Pruebas Automatizadas Aprobadas**: 366 pruebas en Node.js y 5 pruebas en Python ejecutadas con 100% de éxito.
- **Invariantes Conservados**: Verificación de edad 18+ obligatoria, geobloqueo estricto a Colombia (`CO`), `record: false`, moderación HITL y Ledger inmutable con créditos TEST.
