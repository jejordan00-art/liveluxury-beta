# Especificación FASE 6.A — Dashboard Creador, Onboarding, Tarifas y Ganancias DEMO

## 1. Módulos y Pantallas del Panel de Creador

### A. Onboarding por Pasos (`/creator/onboarding`)
- **Paso 1 (Identidad y Mayoría)**: Nombre legal, seudónimo artístico, fecha de nacimiento (validación 18+) y carga de documento de identidad.
- **Paso 2 (Consentimiento Legal)**: Formulario de consentimiento informado según legislación aplicable y declaración jurada de mayoría de edad.
- **Paso 3 (Revisión y Aprobación)**: Estado visual de verificación (`PENDING_REVIEW` -> `APPROVED`). Sin aprobación no se habilitan transmisiones.

### B. Dashboard Principal del Creador (`/creator/dashboard`)
- **Indicadores Clave (KPIs)**:
  - Ganancias netas acumuladas en créditos TEST.
  - Minutos transmitidos en salas privadas.
  - Propinas recibidas en directos públicos.
  - Conteo de seguidores en tiempo real.
- **Acceso Rápido**:
  - Botón prominente "Ir al Studio de Transmisión" (`/creator/studio`).
  - Tarjeta de estado de cuenta (Verificado con distintivo verde de seguridad).

### C. Configuración de Tarifas (`/creator/prices`)
- Selector de tarifa por minuto para sesiones privadas (rango permitido: 30 a 300 créditos TEST).
- **Desglose de Transparencia Financiera**:
  - Muestra en tiempo real la distribución exacta: 80% para la creadora, 20% tarifa de plataforma.

### D. Historial de Ganancias (`/creator/earnings`)
- Tabla de transacciones con filtros por tipo (`PROPINA`, `PRIVADO_MINUTO`, `REVERSO_DISPUTA`).
- Simulador de solicitud de retiro con balance disponible.

### E. Seguridad y Privacidad (`/creator/safety`)
- Configuración de bloqueo geográfico preventivo y lista de espectadores bloqueados.

## 2. Requisitos WCAG 2.2 AA y Estados
- **Tablas accesibles**: Tablas de ingresos con encabezados `th` con `scope="col"` y celdas numéricas alineadas.
- **Controles de formulario**: Sliders e inputs de tarifas con etiquetas explícitas y valor actual anunciado a tecnologías de asistencia.

## 3. Criterios de Aceptación de FASE 6.A
- [x] Flujo de onboarding por pasos y panel de creador formalizados.
- [x] Contratos y cálculo de comisiones transparentes (80/20) implementados en TypeScript.
- [x] Validación de límites de tarifas y reglas de onboarding testeadas.
