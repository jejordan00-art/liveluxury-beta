# Especificación FASE 3.A — Sistema de Componentes Accesibles y Criterios de Aceptación

## 1. Catálogo de Componentes del Sistema de Diseño

### A. Primitivas UI Universales
- **Button / IconButton**: Variantes `primary`, `secondary`, `danger` (acciones destructivas), `ghost`. Estados: `idle`, `hover`, `active`, `focus-visible`, `disabled` (`aria-disabled="true"`), `loading` (spinner accesible y texto inalterado para evitar CLS).
- **FormField, Input, Select**: Conectados semánticamente mediante `aria-describedby` al texto de ayuda o al mensaje de error (`aria-invalid="true"`).
- **Dialog & Drawer**: Trampa de foco integrada (`FocusTrap`), cierre con `Escape`, fondo atenuado (`overlay`), títulos asociados mediante `aria-labelledby`.
- **Tabs**: Navegación por flechas del teclado (`ArrowLeft` / `ArrowRight`) con `role="tablist"`, `role="tab"` y `aria-selected`.
- **Skeleton & EmptyState**: Carga sin parpadeo (CLS ≤ 0.1) y estados vacíos con ilustración neutra y llamada a la acción.

### B. Componentes Especializados de Streaming y Finanzas
- **StreamCard**: Tarjeta de creador con distintivo `LIVE`, contador de espectadores en vivo, categoría y enlace accesible al directo.
- **VideoShell**: Contenedor 16:9 adaptable a móvil y escritorio, capa de controles accesible, foco visible y atajo de teclado para pantalla completa (`F`) y silencio (`M`).
- **ChatFeed & ChatComposer**: Feed con scroll asistido, soporte para propinas destacadas (`aria-live="polite"`), y compositor con contador de caracteres y prevención de spam.
- **TipDialog & PriceDisclosure**: Desglose claro de créditos TEST, selección rápida de montos, y divulgación explícita de precio por minuto antes de iniciar privados.
- **BalanceChip**: Indicador de saldo en barra superior con alerta visual y sonora sutil cuando el saldo cae por debajo de 60 créditos TEST (umbral de 1 minuto).
- **SessionTimer**: Reloj de cobro por minuto en privado sincronizado con eventos del backend.
- **DeviceSelector & NetworkStatus**: Selector de cámara/micrófono con indicador visual de volumen y semáforo de calidad de red (verde/amarillo/rojo).
- **StopStreamAction**: Botón de pánico/detención de alta visibilidad para el modelo con confirmación rápida o instantánea mediante `Alt + X`.
- **AgeGateScreen**: Pantalla de verificación de mayoría de edad (18+) con base legal colombiana.

## 2. Criterios de Aceptación de FASE 3.A
- [x] Contratos de propiedades (Props) y eventos formalizados con TypeScript estricto.
- [x] Mapeo de roles ARIA y atributos de accesibilidad definidos para cada componente.
- [x] Invariantes de seguridad (StopStreamAction, PriceDisclosure) garantizadas en especificación.
