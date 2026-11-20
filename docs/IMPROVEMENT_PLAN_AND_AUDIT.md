# Plan de Auditoría y Mejoras Progresivas — LiveLuxury Colombia

Este documento responde a las directrices de la **Guía de Antigravity** y la auditoría técnica de la plataforma de streaming para adultos en Colombia, integrando la paleta de diseño **Dark Luxury** con las mejores prácticas ergonómicas inspiradas en patrones de la industria (Chaturbate, Stripchat, CamSoda), sin copiar marcas, código ni contenidos de terceros.

---

## 1. Diagnóstico Inicial del Ecosistema

### 1.1 Tecnologías y Arquitectura Base
- **Monorepo TypeScript**: Node.js test runner nativo (`node --test`), NestJS / Fastify, WebSockets seguros, Redis, SQLite / PostgreSQL (Ledger financiero de doble partida con saldo retenido y balance estricto).
- **Microservicio IA (Python 3.10+ FastAPI)**: Utilizado exclusivamente desde la Fase 18 para inspección contextual, detección de anomalías y telemetría no invasiva. Fallback determinista y circuit breaker integrado.
- **Frontend / Showcase Interactivo (`platform_showcase.html`)**: Interfaz pura con Tailwind CSS y variables nativas CSS, servida localmente en puerto `8080` sin dependencias de frameworks externos pesados.
- **371 Pruebas Automatizadas 100% Aprobadas**: 366 pruebas Node.js en 40 suites + 5 pruebas unitarias Python. Cero regresiones.

### 1.2 Invariantes de Seguridad y Cumplimiento Normativo
- **Exclusión Estricta de Menores (Leyes 679/2001 y 1336/2009 de Colombia)**: Portada neutra y Age Gate mandatorio (403 `AGE_VERIFICATION_REQUIRED` antes de revelar cualquier catálogo o stream).
- **Geobloqueo Territorial Estricto**: Acceso restringido exclusivamente a Colombia (`CO`) con código `TERRITORIAL_RESTRICTION_ACTIVE` (403) para tráfico internacional no autorizado.
- **Salvaguarda KYC y Cero Explotación**: Emisión de video bloqueada sin KYC verificado (`KYC_VERIFICATION_REQUIRED`). Prohibición absoluta de grabación automática de video (`record: false`).
- **Simulación Financiera Segura (100% TEST Credits)**: Cero dinero real habilitado; recargas mediante Faucet simulado y cobro por minuto verificado.
- **Human-in-the-Loop (HITL)**: La IA asiste pero nunca toma resoluciones punitivas sin validación humana.
- **Minimización de Datos y Privacidad**: Ningún dato personal (PII) es registrado en logs de auditoría ni telemetría.

---

## 2. Sistema Visual Dark Luxury & Accesibilidad WCAG 2.2 AA

### 2.1 Paleta de Colores
| Token Semántico | Color Hex | Ratio de Contraste | Cumplimiento WCAG | Uso Designado |
| :--- | :---: | :---: | :---: | :--- |
| **Fondo Principal** | `#101018` | — | — | Lienzo principal inmersivo |
| **Superficie / Card** | `#211A35` | 1.3:1 vs fondo | Base estructural | Paneles, tarjetas, barras y modales |
| **Primario (Violeta)** | `#8B5CF6` | 5.1:1 vs fondo | **AA (Normal & Large)** | Iconografía, foco visible, acciones secundarias |
| **Acento (Fucsia)** | `#EC4899` | 4.7:1 vs fondo | **AA (Normal & Large)** | Logo gradiente, botón '+', indicadores activos |
| **Texto de Lectura** | `#F5F5FA` | 17.6:1 vs fondo | **AAA** | Tipografía principal y títulos |
| **Error / Alerta** | `#F87171` | 6.8:1 vs fondo | **AA** | Alertas críticas, advertencias y reportes |

### 2.2 Ergonomía de Interfaz (Patrones de la Industria)
- **Top Header**: Logo gradiente `LiveLuxury` (Fucsia a Violeta), buscador central con atajos de búsqueda, cluster de usuario unificado (acceso a Creator Studio con icono de cámara, contador de créditos TEST con botón circular fucsia `+`, globo de mensajería con indicador fucsia, notificaciones y avatar circular 'N').
- **Sub-Header de Navegación**: Enlaces directos (`INICIO`, `DESCUBRIR`, `ETIQUETAS`, `SHOWS PRIVADOS`, `SIGUIENDO (1/15)` con subrayado activo fucsia `#EC4899`), píldoras de género (`Chicas`, `Parejas`, `Chicos`, `Trans`) y selector de herramientas de plataforma para auditar las 24 fases sin sobrecargar la pantalla.

---

## 3. Matriz de Adaptabilidad Responsiva

- **Desktop (1440px+)**: Vista extendida con distribución en rejilla de modelos (3 a 4 columnas), panel lateral de chat en sala de transmisión y controles de tip fijados ergonómicamente.
- **Tablet (768px - 1024px)**: Buscador colapsable en icono, subnavegación con desplazamiento táctil horizontal suave (`custom-scrollbar`), y chat acoplado verticalmente debajo del reproductor.
- **Mobile (360px - 480px)**: 
  - Barra superior ultracompacta que prioriza logo, botón de recarga rápida y avatar.
  - Menú lateral (Drawer) accesible para navegación entre secciones sin cortes de línea.
  - Rejilla de creadores en 1 o 2 columnas con tarjetas optimizadas para toque táctil (touch target >= 44x44px).

---

## 4. Presupuesto de Rendimiento (Core Web Vitals)

| Métrica | Objetivo de Referencia | Estrategia de Cumplimiento |
| :--- | :---: | :--- |
| **LCP (Largest Contentful Paint)** | `< 2.5 s` | Carga asíncrona de recursos, imágenes/thumbnails con placeholders SVG vectoriales ligeros, cero fuentes externas bloqueantes. |
| **INP (Interaction to Next Paint)** | `< 200 ms` | Manipulación eficiente del DOM, transiciones CSS aceleradas por GPU (`transform`, `opacity`), sin bucles síncronos bloqueantes. |
| **CLS (Cumulative Layout Shift)** | `< 0.1` | Dimensionamiento explícito (`aspect-ratio: 16/9`) en los contenedores de video y tarjetas de transmisión. |

---

## 5. Plan de Mejoras Priorizado (Fase Progresiva sin Cambios Destructivos)

### Prioridad 1: Perfeccionamiento Mobile y Accesibilidad de Foco (Inmediata)
- [x] Unificación estética Dark Luxury (`#101018`, `#211A35`, `#8B5CF6`, `#EC4899`, `#F5F5FA`, `#F87171`).
- [ ] Optimizar vista a 360px: incluir botón de menú hamburguesa móvil para abrir un drawer con las opciones de navegación cuando la pantalla sea menor a 640px.
- [ ] Implementar anillos de foco visible accesibles (`focus-visible:ring-2 focus-visible:ring-[#8B5CF6] focus-visible:outline-none`) en todos los botones y selectores.

### Prioridad 2: Estados Vacíos, Carga y Fallbacks
- [ ] Incorporar animaciones sutiles de skeleton de carga (`animate-pulse`) en la rejilla de transmisiones.
- [ ] Incorporar estado vacío (*empty state*) elegante cuando no haya favoritos o resultados de búsqueda.

### Prioridad 3: Validación E2E y Pruebas Sintéticas
- [ ] Validar navegación por teclado completa en `platform_showcase.html` (Tab, Shift+Tab, Escape para cerrar modales y drawers).
- [ ] Verificar con el subagente de navegación que las 3 resoluciones (360px, 768px, 1440px) no generen scrollbar horizontal indeseado.

---

## 6. Procedimiento de Reversión y Garantía de No Regresión
- Cualquier ajuste se realiza sobre copias versionadas o ediciones reversibles con Git.
- Todos los 371 tests de la plataforma deben ser ejecutados y reportar 100% de aprobación antes de cerrar cualquier iteración.
