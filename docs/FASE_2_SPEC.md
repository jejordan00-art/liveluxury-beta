# Especificación FASE 2.A — Investigación UX, Sistema de Tokens y Criterios WCAG 2.2 AA

## 1. Experiencias de Usuario por Rol
1. **Espectadores**:
   - Descubrimiento rápido con filtros contextuales (categorías, etiquetas, estado en vivo).
   - Sala pública interactiva: reproductor sin distracciones, chat en tiempo real accesible, contador de espectadores y botón de propina claro.
   - Privado 1-a-1: divulgación explícita de precio por minuto antes de confirmar, cálculo automático de minutos disponibles y finalización transparente con recibo.
   - Billetera: chip de saldo siempre visible, historial de transacciones y estados de recarga simulada (TEST).

2. **Modelos / Creadores**:
   - Onboarding progresivo con verificación KYC y consentimiento informado.
   - Studio de transmisión: vista previa de cámara/audio local, selección de dispositivos, estado de red (bitrate/paquetes), chat moderable y solicitudes de privado entrantes con opción de aceptar o rechazar.
   - Panel de control de emergencia: botón de pausa instantánea y finalización de transmisión accesible con un solo clic o atajo de teclado (`Alt + X`).
   - Gestión de tarifas por minuto y panel de ganancias netas transparentes.

3. **Administración y Moderación**:
   - Cola de moderación en tiempo real con niveles de severidad.
   - Historial de auditoría inmutable de acciones tomadas (bloqueos, advertencias).
   - Control de activación de países y conciliación contable de doble entrada.

## 2. Sistema de Tokens Semánticos (Dark & Light)
- **Superficies**: `--canvas` (fondo base), `--surface` (tarjetas/contenedores), `--surface-raised` (modales/popovers).
- **Tipografía**: `--text-primary` (títulos y contenido central, contraste ≥ 7:1), `--text-muted` (metadatos, contraste ≥ 4.5:1).
- **Accento e Interacción**: `--accent-primary` (acciones principales), `--accent-hover`, `--focus-ring` (indicador de foco visible de 2px con offset).
- **Estados de Retroalimentación**:
  - `--danger` (errores y botón de emergencia, contraste ≥ 4.5:1).
  - `--success` (confirmaciones y balance positivo).
  - `--warning` (alertas de saldo bajo y reconexión).

## 3. Matriz de Estados de Pantalla Obligatorios
Para cada una de las rutas definidas en `05_SCREEN_MAP.md`, la interfaz debe contemplar:
1. `LOADING`: Skeleton loaders que repliquen la jerarquía visual real sin desplazamientos de diseño (CLS ≤ 0.1).
2. `EMPTY`: Ilustración/icono neutro con mensaje amigable y llamada a la acción clara.
3. `ERROR`: Mensaje legible en lenguaje humano sin jerga técnica con botón de reintentar.
4. `RESTRICTED`: Mensaje de geobloqueo o verificación de edad/KYC pendiente.
5. `OFFLINE`: Indicador flotante no intrusivo con reintento automático de conexión.

## 4. Criterios de Aceptación de FASE 2.A
- [x] Flujos UX diferenciados para los 3 roles principales documentados.
- [x] Mapa de estados de UI y requerimientos de accesibilidad WCAG 2.2 AA formalizados.
- [x] Definición algorítmica de tokens semánticos con contraste verificado programáticamente.
