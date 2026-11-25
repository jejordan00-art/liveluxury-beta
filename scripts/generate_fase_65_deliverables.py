import os
import csv

ROOT_DIR = r"d:\proyectos\webcams"
DOCS_DIR = os.path.join(ROOT_DIR, "docs")

os.makedirs(DOCS_DIR, exist_ok=True)

DELIVERABLES = {
    "FASE_65_DISASTER_RECOVERY_AUDIT.md": """# Auditoría de Infraestructura y Recuperación ante Desastres — Fase 65 (DR & HA Center 46.0)

## 1. Diagnóstico Real de Infraestructura
- **Entorno actual:** Desarrollo / Staging controlado (`STAGING_CONTROLLED_LAB`).
- **Limitaciones honestas:** No existen servidores redundantes productivos contratados (`highAvailabilityProdVerified: false`), no existe Kubernetes ni multirregión activa, no hay WAL archiving PITR configurado (`pitrSupportedInCurrentInfra: false`) y no se reclama disponibilidad del 100% (`availability100PercentClaimed: false`).
- **Integración sin duplicación:** `DisasterRecoveryEngine` se conecta directamente con `SecurityOperationsEngine` (Fase 64) y `RevenueAssuranceEngine` (Fase 63).
""",
    "DISASTER_RECOVERY_ARCHITECTURE.md": """# Arquitectura de Recuperación ante Desastres y Alta Disponibilidad 46.0

- **Motor Central:** `apps/api/src/disaster-recovery/disaster-recovery-engine.ts` (`DisasterRecoveryEngine`).
- **API REST:** 7 endpoints montados bajo `/api/v1/disaster-recovery/*`.
- **Principios:** Fail-closed en seguridad/edad/finanzas, idempotencia de workers y webhooks, restauración verificada con SHA-256 en laboratorio aislado, Chaos Engineering bloqueado en producción (`403 CHAOS_PROD_FORBIDDEN`) y aprobación humana obligatoria para failover.
""",
    "BUSINESS_IMPACT_ANALYSIS.md": """# Análisis de Impacto del Negocio (BIA)

| Servicio | Criticidad | Impacto de Caída | RPO Objetivo | RTO Objetivo | Responsable |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Autenticación, MFA y Verificación 18+ | C0 | Crítico legal/seguridad (fail-closed obligatorio) | 60s | 300s | Platform Security |
| Financial Ledger USD (Fase 63) | C0 | Crítico contable (0 pérdida de asientos) | 0s | 300s | FinOps & Ledger Team |
| Streaming Ingest (OBS/WHIP/WebRTC) | C1 | Alto operativo (interrupción de salas) | 300s | 180s | Media Engineering |
| Chat y Moderación WebSockets | C2 | Medio operativo (sin bajar moderación) | 300s | 180s | Realtime Engineering |
| Recomendaciones y Analítica | C3 | Bajo (degradable de forma segura) | 3600s | 1800s | Growth & AI |
""",
    "RPO_RTO_OBJECTIVES.md": """# Gestión de Objetivos RPO y RTO (Objetivo vs Medido)

- Se separan estrictamente los **objetivos aprobados** (`rpoObjectiveSeconds`, `rtoObjectiveSeconds`) de los **resultados medidos** (`rpoMeasuredSeconds`, `rtoMeasuredSeconds`).
- Ningún servicio declara un RTO/RPO medido si no se ha ejecutado una prueba real de restauración en entorno aislado.
""",
    "SERVICE_DEPENDENCY_MAP.md": """# Mapa de Dependencias de Servicios Críticos

- `streaming-ingest-webrtc` -> `auth-age-gate` -> `postgres-primary` + `stream-key-vault` + `sfu-cdn-edge`.
- `financial-ledger` -> `postgres-primary` + `payment-provider-sandbox`.
- `chat-websockets` -> `auth-age-gate` + `moderation-engine`.
- `ai-recommendations` -> `api-gateway` (sin dependencia bloqueante sobre C0/C1).
""",
    "SINGLE_POINT_OF_FAILURE_REPORT.md": """# Análisis de Puntos Únicos de Fallo (SPOF)

- **SPOFs detectados en staging actual:** instancia única de API, instancia única de base de datos, ausencia de SFU/CDN redundante contratado y ausencia de almacenamiento replicado multi-zona.
- **Postura honesta:** No se declara alta disponibilidad productiva mientras persistan estos SPOFs (`highAvailabilityProdVerified: false`).
""",
    "HIGH_AVAILABILITY_ARCHITECTURE.md": """# Planificador de Arquitectura de Alta Disponibilidad

- Fase MVP/Staging: consolidación de backups verificables, circuit breakers, timeouts, health checks y degradación controlada.
- Fase Producción Futura (requiere presupuesto aprobado): balanceador L7 + réplicas stateless de API + PostgreSQL administrado con réplica síncrona/asíncrona + Object Storage con versionado e inmutabilidad.
""",
    "MULTIREGION_FEASIBILITY.md": """# Evaluación de Viabilidad Multirregión

- Estado: `PENDIENTE DE INFRAESTRUCTURA` y `PENDIENTE DE AUTORIZACIÓN`.
- Restricciones: residencia de datos y cumplimiento de privacidad territorial (Fase 58) impiden replicar datos personales entre jurisdicciones sin validación legal previa.
""",
    "HEALTH_CHECK_VALIDATION.md": """# Validación del Motor de Health Checks

- `GET /health` expone estado de salud sin filtrar secretos, credenciales ni datos sensibles.
- `GET /api/v1/disaster-recovery/overview` y `GET /api/v1/disaster-recovery/services` reportan estado de servicios críticos y SPOFs detectados.
""",
    "SERVICE_DEGRADATION_RULES.md": """# Reglas de Detección de Degradación de Servicios

- Distingue servicio degradado (aumento de latencia/errores) de caída total (circuit breaker `OPEN`).
- Registra fallos consecutivos por servicio (`recordServiceFailureForCircuitBreaker`).
""",
    "GRACEFUL_DEGRADATION_PLAN.md": """# Plan de Degradación Controlada (Graceful Degradation)

- Servicios C3 (`ai-recommendations`) se degradan sin afectar streaming ni pagos.
- **Regla inmutable:** `evaluateGracefulDegradation()` rechaza con `403` cualquier intento de desactivar verificación 18+, autenticación o integridad financiera durante una contingencia (`HALT_PROTECTED_OPERATIONS_FAIL_CLOSED`).
""",
    "CIRCUIT_BREAKER_POLICY.md": """# Política de Circuit Breakers, Timeouts y Reintentos

- Umbral configurable (por defecto 3 fallos consecutivos -> estado `OPEN`).
- Recuperación controlada (`resetCircuitBreakerOnRecovery` -> `CLOSED`).
- Prohibido reintentar movimientos monetarios sin idempotencia verificada (integración Fase 63).
""",
    "DATABASE_BACKUP_STRATEGY.md": """# Estrategia de Backups de Base de Datos

- Backups cifrados con validación de hash SHA-256 (`createSyntheticBackup`).
- **Transparencia PITR:** `pitrSupportedInCurrentInfra: false`; no se declara recuperación a punto en el tiempo hasta configurar WAL archiving continuo en producción.
""",
    "APPLICATION_CONFIGURATION_BACKUP.md": """# Respaldo de Configuración y Código de Aplicación

- Repositorio Git versionado + archivo limpio `plataforma_streaming_colombia_clean.zip` generado mediante `git archive`.
- Separación estricta entre configuración versionable y secretos (nunca secretos en Git).
""",
    "MEDIA_STORAGE_RECOVERY.md": """# Recuperación de Almacenamiento de Medios y Objetos

- Respeta eliminaciones legales y revocaciones de contenido (Fase 59 y Fase 64): no se restaura contenido revocado sin revisión de cumplimiento.
""",
    "BACKUP_IMMUTABILITY_ASSESSMENT.md": """# Evaluación de Inmutabilidad de Backups y Resiliencia Ransomware

- Estado honesto: `immutableVerified: false`. Requiere configurar S3 Object Lock / WORM en almacenamiento cloud productivo con credenciales segregadas.
""",
    "BACKUP_INTEGRITY_REPORT.md": """# Reporte de Integridad de Backups

- Todo respaldo se sella con SHA-256 y se valida antes de la restauración. Si el hash difiere, la prueba se marca `RESTORE_FAILED`.
""",
    "ISOLATED_RESTORE_LAB.md": """# Laboratorio Aislado de Restauración (`restoreBackupInIsolatedLab`)

- Opera exclusivamente sobre datos sintéticos (`syntheticOnly: true`), valida SHA-256, cuenta registros restaurados y mide la duración real en milisegundos.
""",
    "DATABASE_RESTORE_TEST_REPORT.md": """# Reporte de Prueba de Restauración de Base de Datos (Escenario 3)

- Backup sintético `synthetic_ledger_db` creado, validado por SHA-256 y restaurado en laboratorio aislado con 2/2 registros íntegros (`RESTORE_VERIFIED`).
""",
    "POINT_IN_TIME_RECOVERY_ASSESSMENT.md": """# Evaluación de Point-in-Time Recovery (PITR)

- `pitrSupportedInCurrentInfra: false`. Bloqueador documentado para producción: se requiere PostgreSQL administrado con WAL archiving continuo y prueba real de PITR.
""",
    "FINANCIAL_LEDGER_RECOVERY.md": """# Recuperación ante Desastres del Ledger Financiero (Integración Fase 63)

- Pagos reales bloqueados (`HARD_LOCKED_403_RULE_7`).
- Prohibido modificar balances manualmente o mediante IA durante la recuperación; reconciliación obligatoria contra eventos HMAC inmutables.
""",
    "PAYMENT_PROVIDER_FAILURE_PLAN.md": """# Plan de Contingencia ante Caída de Proveedor de Pagos (Escenario 6)

- Ante timeout del proveedor en sandbox: estado pendiente, 0 tokens acreditados sin confirmación válida, idempotencia garantizada y prohibición de activar proveedores incompatibles con industria adulta (Stripe/PayPal).
""",
    "STREAMING_DISASTER_RECOVERY.md": """# Recuperación ante Desastres de Streaming (OBS / WebRTC / WHIP / HLS)

- Integración con Fase 64: tras cualquier interrupción y recuperación de ingesta, el sistema sigue rechazando claves revocadas (`STREAM_KEY_REVOKED`).
- No se promete continuidad ininterrumpida ante caídas externas de SFU/CDN.
""",
    "OBS_CONNECTION_RECOVERY.md": """# Recuperación de Conexión OBS (Escenario 4)

- Reconexión autenticada contra hash SHA-256 de stream key activa; toda clave revocada antes o durante el incidente permanece rechazada (`403`).
""",
    "VIEWER_RECONNECTION_POLICY.md": """# Política de Reconexión de Espectadores

- Reconexión con estado honesto del reproductor; prohibido simular creadoras en vivo o inflar contadores de espectadores durante desconexiones.
""",
    "CHAT_WEBSOCKET_RECOVERY.md": """# Recuperación de Chat y WebSockets (Escenario 5)

- `deliverPendingChatOnReconnect()` evita duplicados mediante `deliveredMsgIds` y bloquea la entrega de mensajes pendientes a cualquier usuario cuyos permisos fueron revocados durante la desconexión (`CHAT_PERMISSION_REVOKED_DURING_DISCONNECT`).
""",
    "QUEUE_WORKER_RECOVERY.md": """# Recuperación Idempotente de Colas y Workers (Escenario 7)

- `processWorkerJobIdempotent()` impide reprocesar trabajos ya ejecutados tras un reinicio de worker (`duplicatePrevented: true`).
""",
    "CACHE_FAILURE_RECOVERY.md": """# Recuperación ante Fallo de Caché

- Ante pérdida de caché, el backend mantiene activas todas las verificaciones de seguridad, edad y autorización (nunca fail-open).
""",
    "STORAGE_FAILURE_RECOVERY.md": """# Recuperación ante Fallo de Almacenamiento

- Archivos incompletos o con error de escritura no se publican ni exponen públicamente.
""",
    "CDN_EDGE_RECOVERY.md": """# Recuperación de CDN y Edge

- Durante un fallback de CDN nunca se desactiva la protección de medios privados ni se exponen orígenes privados sin autorización.
""",
    "DNS_TLS_RECOVERY.md": """# Procedimiento de Recuperación de DNS y Certificados TLS

- Cambios de DNS productivo prohibidos para pruebas o agentes de IA (`canChangeProdDns: false`). Jamás se recomienda desactivar TLS.
""",
    "DEPLOYMENT_ROLLBACK_PLAN.md": """# Plan de Rollback ante Despliegue Defectuoso (Escenario 8)

- Validado en staging sin migraciones destructivas (`destructiveMigrationUsed: false`, `postRollbackHealthOk: true`).
- Cuando un rollback implique pérdida de datos, se aplica recuperación hacia adelante (roll-forward).
""",
    "ACTIVE_PASSIVE_FAILOVER.md": """# Evaluación de Failover Activo-Pasivo (Escenario 9)

- Modelado y probado en staging como `SIMULATED_STAGING_ONLY` con aprobación humana obligatoria (`humanApproverId`).
- Bloqueado en producción (`PROD_FAILOVER_BLOCKED`) y bloqueado para agentes IA (`HUMAN_APPROVAL_REQUIRED`).
""",
    "ACTIVE_ACTIVE_FEASIBILITY.md": """# Evaluación de Viabilidad Activo-Activo

- Estado: `NO IMPLEMENTADO` / `PENDIENTE DE INFRAESTRUCTURA`. Prohibidas escrituras financieras multimaestro sin consenso distribuido certificado.
""",
    "FAILOVER_APPROVAL_POLICY.md": """# Política de Aprobación Humana de Failover

- Ningún agente de IA puede promover bases de datos ni activar failover productivo (`canExecuteFailoverWithoutApproval: false`).
""",
    "CHAOS_ENGINEERING_ARCHITECTURE.md": """# Arquitectura del Laboratorio de Chaos Engineering Controlado

- Ejecución restringida exclusivamente a `STAGING` e `ISOLATED_LAB`.
- Toda solicitud dirigida a `PRODUCTION` retorna HTTP `403` (`CHAOS_PROD_FORBIDDEN`).
""",
    "SAFE_FAULT_INJECTION.md": """# Motor de Inyección Segura de Fallos

- Soporta simulación acotada de fallos HTTP, timeouts, desconexión de DB aislada, workers detenidos y WebSockets desconectados con duración máxima `<= 300s` y blast radius `SINGLE_SYNTHETIC_SERVICE`.
""",
    "CHAOS_EXPERIMENT_GUARDRAILS.md": """# Guardrails Obligatorios de Chaos Engineering

- Exige: entorno autorizado (`!= PRODUCTION`), `humanApproved: true`, `killSwitchReady: true`, `blastRadius: 'SINGLE_SYNTHETIC_SERVICE'` y `maxDurationSeconds <= 300`.
""",
    "CHAOS_EXPERIMENT_CATALOG.md": """# Catálogo de Experimentos de Resiliencia (Staging)

1. Caída de API + Circuit Breaker.
2. Base de datos aislada temporalmente inaccesible.
3. Restauración de backup sintético SHA-256.
4. Fallo de streaming + persistencia de revocación de stream key.
5. Desconexión de WebSockets + revocación de permisos en chat.
6. Timeout de proveedor financiero sandbox.
7. Reinicio de worker con idempotencia.
8. Rollback no destructivo en staging.
9. Failover simulado con aprobación humana.
""",
    "CHAOS_TEST_OBSERVABILITY.md": """# Observabilidad de Pruebas de Caos

- Cada experimento registra `isSimulatedChaos: true`, `detectedMs` y `recoveredMs` para evitar confundir simulaciones con ataques reales en el SOC (Fase 64).
""",
    "INCIDENT_CORRELATION_INTEGRATION.md": """# Integración de Correlación de Incidentes (Fase 64 + Fase 65)

- Separa incidentes de seguridad (SOC 45.0), fallos operativos reales y experimentos de caos (`isSimulatedChaos: true`).
""",
    "AI_DISASTER_RECOVERY_COPILOT.md": """# AI Disaster Recovery & Reliability Copilot 46.0 (HITL)

- Guardrails inmutables (`hitlGuardrail`): `canDeleteDatabase: false`, `canRestoreOverProduction: false`, `canExecuteFailoverWithoutApproval: false`, `canDisableAuth: false`, `canModifyLedger: false`, `canChangeProdDns: false`, `canSelfApprove: false`.
""",
    "AI_RECOVERY_PLAN_GENERATOR.md": """# Generador de Planes de Recuperación con IA (Escenario 10)

- Ante *"La base de datos presenta errores y el streaming está degradado. Analiza las dependencias y prepara una propuesta"*, entrega prioridades ordenadas, incertidumbres explícitas, runbooks referenciados y exige `requiresHumanApproval: true`.
""",
    "BUSINESS_CONTINUITY_COMMUNICATION.md": """# Comunicación de Continuidad del Negocio (Integración Fase 59)

- Prohibido publicar comunicados automáticos no confirmados o prometer tiempos de recuperación no verificados.
""",
    "CONTINUOUS_DR_TEST_SCHEDULE.md": """# Calendario Continuo de Pruebas DR Autorizadas

- Semanal (staging): verificación de integridad SHA-256 y restauración en laboratorio aislado.
- Quincenal (staging): experimentos de Chaos Engineering aprobados por humano.
- Nunca pruebas disruptivas automáticas en producción.
""",
    "DISASTER_RECOVERY_PRIVACY_SECURITY.md": """# Seguridad y Privacidad en Recuperación ante Desastres

- Respaldos cifrados, prohibido copiar datos personales/íntimos reales a laboratorios de prueba (`syntheticOnly: true`) y preservación estricta de aislamiento multi-tenant.
""",
    "RESILIENCE_E2E_TEST_REPORT.md": """# Reporte de Pruebas de Resiliencia E2E

- `apps/api/src/disaster-recovery/disaster-recovery-engine.test.ts`: 9/9 pruebas unitarias aprobadas.
- `apps/api/src/main.test.ts`: 4/4 pruebas HTTP Fase 65 aprobadas (87/87 totales en `main.test.ts`).
- `runDisasterRecoveryDemonstration()`: 10/10 escenarios obligatorios aprobados.
""",
    "RPO_RTO_MEASURED_RESULTS.md": """# Resultados Medidos de RPO y RTO (Laboratorio Aislado)

- `synthetic_ledger_db` (Escenario 3): RPO medido en laboratorio sintético `0s` (dataset íntegro SHA-256), RTO medido `< 1s` (`measuredDurationMs >= 1ms`) para dataset sintético de 2 registros.
- **Nota honesta:** Estos tiempos corresponden al laboratorio sintético aislado y NO representan el RTO de una base de datos productiva de varios GB.
""",
    "RECOVERY_BLOCKERS_AND_RISKS.md": """# Bloqueadores y Riesgos de Recuperación para Producción

1. **Sin infraestructura HA productiva contratada:** Existen SPOFs de servidor, DB y almacenamiento (`highAvailabilityProdVerified: false`).
2. **Sin PITR / WAL archiving cloud:** `pitrSupportedInCurrentInfra: false`.
3. **Sin inmutabilidad WORM verificada:** `immutableVerified: false`.
4. **Sin pruebas de failover productivo real:** Solo failover simulado en staging.
""",
    "FASE_65_FINAL_REPORT.md": """# Informe Final — Fase 65 (Enterprise Disaster Recovery, Chaos Engineering & High Availability Center 46.0)

## 1. Veredicto Técnico Honesto
- **Staging / Laboratorio Autorizado:** `PROBADO EN STAGING` (10/10 escenarios obligatorios aprobados, 0 regresiones).
- **Alta Disponibilidad Productiva:** `PENDIENTE DE INFRAESTRUCTURA` (`highAvailabilityProdVerified: false`, `availability100PercentClaimed: false`, `automaticProdFailoverEnabled: false`, `pitrSupportedInCurrentInfra: false`).

## 2. Matriz de Disponibilidad y Recuperación (14 Columnas)

| Servicio | Criticidad | Dependencias | RPO Objetivo | RPO Medido | RTO Objetivo | RTO Medido | Backup | Última Restauración | Redundancia | Tipo Failover | Responsable | Riesgo | Estado |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Autenticación, MFA y 18+ | C0 | postgres-primary | 60s | Pendiente prod | 300s | Pendiente prod | Sí (lab) | Lab sintético | Instancia única | Manual humano | Platform Security | Alto (SPOF) | `PROBADO EN STAGING` |
| Financial Ledger USD | C0 | postgres-primary, sandbox | 0s | 0s (sintético) | 300s | <1s (sintético) | SHA-256 | Verificada (lab) | Instancia única | Manual humano | FinOps & Ledger | Alto (SPOF) | `VERIFICADO EN ENTORNO AUTORIZADO` |
| Streaming Ingest (OBS/WebRTC) | C1 | auth, stream-key, SFU | 300s | Pendiente infra | 180s | Pendiente infra | Config | N/A (stateless) | Proveedor ext. | Ninguno (SPOF) | Media Engineering | Alto | `PENDIENTE DE INFRAESTRUCTURA` |
| Chat & WebSockets | C2 | auth, moderación | 300s | Pendiente prod | 180s | Simulado | Config | Simulada | Instancia única | Simulado staging | Realtime Eng. | Medio | `SIMULADO` |
| Recomendaciones IA | C3 | api-gateway | 3600s | N/A | 1800s | Degradable | Config | N/A | Instancia única | Degradación C3 | Growth & AI | Bajo | `PROBADO EN STAGING` |

## 3. Aceptación de Capacidades (Módulo 50 — 32 Criterios)
- **OPERATIVA Y VERIFICADA:** Inventario de servicios, clasificación C0–C3, análisis BIA, objetivos RPO/RTO separados de mediciones, mapa de dependencias, detector de SPOFs, degradación controlada fail-closed, circuit breakers, verificación SHA-256 de backups, laboratorio de restauración aislada, idempotencia de workers, bloqueo de chat a usuarios revocados, persistencia de revocación de stream keys tras caída, guardrails de Chaos Engineering (`403` en producción), AI DR Copilot HITL, pruebas automatizadas y 52 entregables.
- **PROBADA MEDIANTE SIMULACIÓN:** Failover activo-pasivo en staging, rollback no destructivo en staging, timeout de proveedor financiero sandbox.
- **PENDIENTE DE INFRAESTRUCTURA / PROVEEDOR:** Redundancia multi-nodo productiva, PITR/WAL cloud, Object Lock inmutable WORM, SFU/CDN redundante, multirregión y failover productivo real.
"""
}

CRITICAL_SERVICES_CSV = [
    ["service_id", "name", "criticality", "dependencies", "rpo_objective_s", "rto_objective_s", "redundancy_status", "failover_type", "owner"],
    ["auth-age-gate", "Autenticación MFA y 18+", "C0", "postgres-primary", "60", "300", "SINGLE_INSTANCE_STAGING", "MANUAL_HUMAN_APPROVED", "Platform Security"],
    ["financial-ledger", "Financial Ledger USD (Fase 63)", "C0", "postgres-primary;payment-provider-sandbox", "0", "300", "SINGLE_INSTANCE_STAGING", "MANUAL_HUMAN_APPROVED", "FinOps & Ledger Team"],
    ["streaming-ingest-webrtc", "Streaming Ingest OBS/WHIP/WebRTC", "C1", "auth-age-gate;stream-key-vault;sfu-cdn-edge", "300", "180", "EXTERNAL_PROVIDER_PENDING", "NONE_SPOF", "Media Engineering"],
    ["chat-websockets", "Chat en Vivo y Moderación", "C2", "auth-age-gate;moderation-engine", "300", "180", "SINGLE_INSTANCE_STAGING", "SIMULATED_STAGING_ONLY", "Realtime Engineering"],
    ["ai-recommendations", "Recomendaciones y Analítica", "C3", "api-gateway", "3600", "1800", "SINGLE_INSTANCE_STAGING", "NONE_SPOF", "Growth & AI"]
]

BACKUP_INVENTORY_CSV = [
    ["backup_id", "system", "environment", "encrypted", "immutable_verified", "integrity_method", "restore_status", "owner"],
    ["bkp_syn_ledger_01", "synthetic_ledger_db", "ISOLATED_LAB", "true", "false", "SHA-256", "RESTORE_VERIFIED", "FinOps & SRE"],
    ["bkp_git_archive_01", "platform_code_and_config", "STAGING", "false", "false", "Git SHA + ZIP", "RESTORE_VERIFIED", "DevOps"],
    ["bkp_prod_pg_pending", "postgres_production", "PRODUCTION", "pending", "false", "pending_infra", "UNVERIFIED", "Cloud Infrastructure"]
]

count = 0
for filename, content in DELIVERABLES.items():
    for target_dir in (ROOT_DIR, DOCS_DIR):
        with open(os.path.join(target_dir, filename), "w", encoding="utf-8") as f:
            f.write(content.strip() + "\n")
    count += 1

for csv_name, rows in (("CRITICAL_SERVICE_REGISTRY.csv", CRITICAL_SERVICES_CSV), ("BACKUP_INVENTORY.csv", BACKUP_INVENTORY_CSV)):
    for target_dir in (ROOT_DIR, DOCS_DIR):
        with open(os.path.join(target_dir, csv_name), "w", encoding="utf-8", newline="") as f:
            writer = csv.writer(f)
            writer.writerows(rows)
    count += 1

print(f"Generated {count} Fase 65 deliverables in root and docs/.")
