# FASE 21: Especificación de IA para Recomendaciones y Analítica Agregada

## 1. Objetivos del Módulo
- Proveer analítica agregada y métricas de desempeño para creadoras en su Creator Studio (retención, concurrencia, etiquetas de alto impacto y horas pico de audiencia en Colombia).
- Implementar sistema de **alertas tempranas de calidad y abandono de sala** (caídas de bitrate, degradación de FPS, desconexiones masivas o baja interacción) para proteger la experiencia del usuario y los ingresos de las creadoras.
- Entregar **recomendaciones inteligentes no invasivas** para creadoras (horarios sugeridos de mayor tracción, etiquetas en tendencia y objetivos de interacción).
- Ofrecer a administradores un panel de telemetría macro agregada de la plataforma con estricto anonimato y respeto a la privacidad (cero exposición de datos personales de espectadores o PII).

## 2. Invariantes de Privacidad, Seguridad y Negocio
- **Privacidad Estricta y Cero Perfilamiento Invasivo**:
  - Ninguna métrica expone identidades personales, nombres reales, documentos de identidad ni ubicaciones detalladas de espectadores.
  - La analítica es 100% agregada (número de espectadores concurrentes, promedios de permanencia en minutos y distribución temporal).
- **Control de Acceso y RBAC**:
  - Las métricas y recomendaciones de una creadora son privadas y accesibles exclusivamente por ella (`MODEL`) o por administradores autorizados (`ADMIN`). Un espectador u otra creadora jamás tienen acceso a estadísticas ajenas (HTTP `403`).
  - La telemetría macro de plataforma está restringida exclusivamente a administradores (`ADMIN`).
- **Resiliencia y Análisis Local Determinista**:
  - Todos los cálculos agregados, alertas tempranas y recomendaciones se computan en NestJS mediante agregación determinista y reglas estadísticas locales.
  - Si el microservicio de IA está inactivo o en circuit breaker, el sistema continúa operando con normalidad sin degradación de servicio ni bloqueos.
- **Moneda TEST**:
  - Todos los ingresos, propinas y métricas de monetización se representan y calculan en créditos TEST simulados.

## 3. Taxonomía de Alertas y Recomendaciones
- **Tipos de Alerta Temprana**:
  - `BITRATE_DROP`: Caída del bitrate por debajo de 1500 kbps (riesgo de pixelado o congelamiento de imagen).
  - `FPS_DROP`: Pérdida de paquetes (>5%) o caída de cuadros por segundo (inestabilidad de conexión).
  - `HIGH_DROPOFF`: Tasa de abandono acelerada (>40% de audiencia en ventana corta).
  - `LOW_INTERACTION`: Silencio prolongado o ausencia de actividad en el chat en transmisión en vivo.
- **Categorías de Recomendación**:
  - `SCHEDULE`: Horarios óptimos de transmisión calculados según concurrencia en Colombia (`CO`).
  - `CONTENT_TAGS`: Sugerencia de categorías y etiquetas con mayor fidelidad de audiencia.
  - `ENGAGEMENT`: Consejos no invasivos para dinamizar el chat y la interacción en sala.
  - `GOAL_SETTING`: Metas alcanzables de propinas TEST y duración de transmisión.

## 4. Criterios de Aceptación
- Motor `AiAnalyticsEngine` con registro de sesiones, cálculo de resúmenes agregados, evaluación de telemetría y generador de recomendaciones.
- Protección estricta de datos agregados sin exposición de PII.
- Tests unitarios exhaustivos con cobertura completa en Node.js.
