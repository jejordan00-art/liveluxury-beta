# Fase 36 — Contratación Digital, Orquestación de Hitos y Resolución de Conflictos

### 1. Flujo de Vida del Proyecto y Hitos Contractuales
Cada contratación de servicios profesionales sigue un ciclo de vida con estados verificados por el motor de backend:
1. `REQUESTED`: Solicitud de proyecto creada por la modelo o estudio.
2. `QUOTED`: El proveedor emite una propuesta formal con desglose de entregables, plazos y revisiones.
3. `NEGOTIATING`: Ajustes de alcance y términos mediante mensajería contextual.
4. `CONTRACTED`: Aceptación mutua y generación de contrato digital sellado con hash HMAC-SHA256.
5. `IN_PROGRESS`: Ejecución de tareas por fases/hitos.
6. `IN_REVIEW`: Entrega de archivos de trabajo con marcas de agua o enlaces temporales seguros.
7. `COMPLETED`: Aprobación formal de todos los hitos y liberación autorizada del desembolso.
8. `CANCELLED`: Cancelación justificada con reembolso según política contractual.
9. `DISPUTED`: Conflicto abierto remitido al centro de arbitraje con mediación humana.

### 2. Estructura de Hitos (Milestones)
- Cada hito contiene:
  - `milestoneId`: Identificador único UUID v4.
  - `title`: Título descriptivo (ej: "Primer corte de edición y corrección de color").
  - `amount`: Monto monetario o porción porcentual del proyecto.
  - `dueDate`: Fecha límite de entrega.
  - `status`: `PENDING` | `IN_PROGRESS` | `DELIVERED` | `APPROVED` | `REJECTED`.
  - `deliverableRef`: Hash o referencia segura al entregable verificado.
  - `approvalAudit`: Timestamp y firma digital de aceptación del cliente.

### 3. Orquestador de Pagos Sandbox y Comisiones
- **Sandbox Transaccional**: Toda simulación financiera utiliza pasarelas mock de alto riesgo y sandbox de transferencias locales (PSE/ACH sandbox). No se debitan fondos reales ni se generan deudas ficticias.
- **Transparencia en Comisiones**: La plataforma aplica una comisión por servicio profesional transparente (e.g. 10% a cargo del proveedor por visibilidad y herramientas de protección contractual) desglosada con antelación al confirmar la orden.
- **Prevención de Múltiples Reembolsos**: La lógica de reembolsos implementa control de idempotencia criptográfica, impidiendo reintegros dobles en caso de disputas resueltas.

### 4. Centro de Resolución de Disputas y Arbitraje Humano (HITL)
- En caso de desacuerdo por calidad o plazos:
  1. Apertura de caso de disputa documentada con historial de chat y entregables inmutables.
  2. Período de conciliación directa (48 horas).
  3. Escalación a árbitro humano certificado del equipo de Trust & Safety.
  4. La IA no puede emitir dictámenes punitivos o financieros irreversibles de forma autónoma.

### 5. Sistema de Valoraciones Verificadas
- Solo los clientes con proyectos con estado `COMPLETED` tienen autorización para calificar al proveedor.
- Criterios evaluados (1 a 5 estrellas):
  - Calidad del entregable final.
  - Comunicación y puntualidad.
  - Cumplimiento de especificaciones y alcance.
- Se previene la compra o falsificación de reseñas mediante verificación cruzada con el contrato digital.
