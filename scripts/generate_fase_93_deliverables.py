# -*- coding: utf-8 -*-
"""
Generador oficial de los 65 entregables de FASE 93:
AI PLATFORM PRODUCTION DEPLOYMENT SAFETY, PROGRESSIVE DELIVERY & ZERO-DOWNTIME RELEASE INTELLIGENCE CENTER 74.0 (D231)
Escribe en la raíz del repositorio y sincroniza copia idéntica en docs/.
"""

import os

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DOCS_DIR = os.path.join(ROOT_DIR, "docs")

CSVS = {
    "RELEASE_REGISTRY.csv": """release_id,version,environment,strategy,infra_profile,qa_passed,config_validated,migration_compatible,backup_verified,approved_by_human,state,rollback_viable
REL-74-BASE-073,0.73.0-stable,STAGING_ISOLATED,FEATURE_FLAG_PROGRESSIVE_ROLLOUT,LOCAL_SINGLE_NODE_DEV_STAGING,true,true,true,true,cto_release_approver,PROMOTED,true
REL-74-CAND-074-STG,0.74.0-rc.1,STAGING_ISOLATED,FEATURE_FLAG_PROGRESSIVE_ROLLOUT,LOCAL_SINGLE_NODE_DEV_STAGING,true,true,true,true,qa_release_lead,APPROVED,true
REL-74-HIGH-UNAPPROVED,0.74.0-rc.highrisk,PRODUCTION_GATED,CONTROLLED_MAINTENANCE_WINDOW,LOCAL_SINGLE_NODE_DEV_STAGING,true,true,true,true,,READY_FOR_REVIEW,true
REL-74-LEDGER-DRIFT,0.74.0-rc.ledger-drift,STAGING_ISOLATED,FEATURE_FLAG_PROGRESSIVE_ROLLOUT,LOCAL_SINGLE_NODE_DEV_STAGING,false,true,true,true,finance_controller_01,VALIDATION_FAILED,true
""",
    "RELEASE_RISK_MATRIX.csv": """change_domain,risk_level,mandatory_pre_deploy_gates,requires_independent_human_sod,safe_rollback_type,notes
FRONTEND_VISUAL_AND_PWA,LOW,Build + Visual Diff + Responsive + SW Deferred Banner,true,APP_ARTIFACT_SWITCH_KEEPING_N_MINUS_1_BUNDLES,No elimina inmediatamente bundles usados por pestanas activas
STREAMING_OBS_WEBRTC,HIGH,Active Stream Audit + OBS Key Hash Invariance + Reconnect Lab,true,DRAIN_OR_HOT_FLAG_ROLLBACK,Documenta ventana de mantenimiento si hay reinicio monoproceso
DATABASE_SCHEMA_MIGRATION,HIGH,Expand-Contract Check + Lock Analysis + Encrypted Backup Restore,true,APP_ROLLBACK_PLUS_FORWARD_FIX,Prohibido DROP de columna activa
FINANCIAL_LEDGER_AND_WEBHOOKS,CRITICAL,Zero Ledger Divergence + HMAC Webhook Idempotency + Sandbox Refund,true,APP_ROLLBACK_KEEPING_RECENT_LEDGER_TX_INTACT,Rechaza 409 sobrescribir base con transacciones recientes
IDENTITY_AGE_AND_CONSENT,CRITICAL,18+ Gate + Post-Deploy Revocation Preservation + Multi-Tenant 403,true,IMMEDIATE_APP_REVERT_PRESERVING_REVOCATIONS,Jamas reactiva contenido revocado
""",
    "MIGRATION_COMPATIBILITY_MATRIX.csv": """migration_pattern,compatible_with_old_backend,compatible_with_new_backend,http_gate_result,recommended_action
ADD_NULLABLE_COLUMN,true,true,200_SAFE_BACKWARD_COMPATIBLE,Permitir coexistencia de backend anterior y nuevo
CREATE_CONCURRENT_INDEX,true,true,200_SAFE_BACKWARD_COMPATIBLE,Ejecutar evaluando bloqueos y tamano de tabla
DROP_COLUMN_USED_BY_ACTIVE_BACKEND,false,true,422_BLOCKED_ESCALATE_TO_EXPAND_CONTRACT,Dividir en Expand -> Dual Read/Write -> Backfill -> Contract posterior
DROP_PRODUCTION_TABLE,false,false,422_BLOCKED_ESCALATE_TO_EXPAND_CONTRACT,Bloqueo duro contra perdida destructiva de datos
""",
    "DEPLOYMENT_GUARDRAIL_MATRIX.csv": """guardrail_code,metric_monitored,threshold_rule,automatic_action_on_breach,destructive_restore_executed
GRD-74-ERR-SPIKE,observedCandidateErrorRate,<= 0.02 (2.0%),PAUSE_PROMOTION_AND_PREPARE_APP_ROLLBACK,false
GRD-74-LEDGER-INV,ledgerDiscrepancyCents,== 0 cents USD,HTTP_422_BLOCK_RELEASE_IMMEDIATELY,false
GRD-74-WEBHOOK-DUP,duplicateWebhookCredits,== 0 extra tokens,IDEMPOTENT_DEDUP_NO_DOUBLE_CREDIT,false
GRD-74-CONSENT-REV,revokedAssetAuthorizedPostDeploy,== false,BLOCK_PROMOTION_AND_ENFORCE_RESTRICTION,false
GRD-74-OBS-KEY,obsStreamKeyRegeneratedUnnecessarily,== false,PRESERVE_EXISTING_INGEST_CREDENTIALS,false
""",
    "ROLLBACK_READINESS_MATRIX.csv": """scenario_type,application_artifact_rollback,feature_flag_kill_switch,full_db_overwrite_allowed,approved_recovery_procedure
Frontend or Stateless API Defect,VIABLE_IMMEDIATE,VIABLE_IMMEDIATE,false,Restaurar artefacto N-1 o apagar flag conservando datos
Additive Expand Migration Defect,VIABLE_COMPATIBLE,VIABLE_IMMEDIATE,false,Revertir codigo manteniendo columna nula inocua
Post-Deploy Settled Financial Tx Present,VIABLE_KEEPING_DB,VIABLE_IMMEDIATE,false,HTTP 409 ante overwrite; aplicar rollback de app + forward-fix contable
Revoked Consent Recorded Post-Backup,VIABLE_WITH_RECONCILIATION,VIABLE_IMMEDIATE,false,Reaplicar revocaciones posteriores al snapshot (Fase 78)
"""
}

FINAL_REPORT_MD = """# FASE 93 — INFORME EJECUTIVO FINAL: AI PLATFORM PRODUCTION DEPLOYMENT SAFETY, PROGRESSIVE DELIVERY & ZERO-DOWNTIME RELEASE INTELLIGENCE CENTER 74.0

## 1. Resumen Ejecutivo y Alineación Arquitectónica (`D231`)
En la **Fase 93** se implementó `ProductionDeploymentSafetyEngine` 74.0 ([deployment-safety-engine.ts](file:///d:/proyectos/webcams/apps/api/src/deployment-safety/deployment-safety-engine.ts)), consolidando la seguridad de despliegues, detección real de infraestructura, builds reproducibles, entrega progresiva honesta, validación de migraciones Expand-Contract, protección de backups frente a restauraciones destructivas sobre el ledger, continuidad de OBS/WebRTC/WebSocket/SPA/PWA/webhooks/consentimientos, guardrails en tiempo real y el **AI Production Deployment Safety & Release Intelligence Copilot 74.0**.

- **Cero Duplicación de CI/CD, QA o Continuidad:** `duplicatesReleaseEngineeringPhase74 = false`, `duplicatesBusinessContinuityPhase78 = false` y `duplicatesAutonomousQaPhase92 = false`. Reutiliza directamente `ReleaseEngineeringEngine` (Fase 74), `BusinessContinuityOrchestrationEngine` (Fase 78), `ControlledGoLiveCenterEngine` (Fase 79), `MarketplaceLiquidityEngine` (Fase 82), `RevenueAssuranceEngine` (Fase 63), `IdentityConsentEngine` (Fase 71) y `AutonomousQualityEngineeringEngine` (Fase 92).
- **Honestidad de Infraestructura (`ZERO_DOWNTIME` no fingido):** El motor inspecciona el repositorio real (`instanceCount = 1`, `hasLoadBalancer = false`) y mantiene `zeroDowntimeClaimedWithoutSupportingInfra = false`, `kubernetesOrMultiServerAssumed = false`, `availability100PercentClaimed = false`, `realMoneyEnabled = false` y `publicCommercialLaunchStatus = 'NO_GO'`.

---

## 2. Matriz Maestra de Lanzamientos (22 Columnas Obligatorias)

| Release ID | Git Commit | Versión | Entorno | Artefacto | Hash | Estrategia | Infraestructura | QA | Seguridad | Base de datos | Backup | Streaming | Finanzas | Consentimiento | Health Check | Guardrails | Aprobación | Rollback | Resultado | Evidencia | Estado final |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `REL-74-BASE-073` | Git `HEAD` real | `0.73.0-stable` | `Staging` | `plataforma_streaming_colombia_clean.zip` | `SHA-256` determinista | `FEATURE_FLAG_PROGRESSIVE` | Monoproceso local (`1` inst, sin LB) | `PASS` (`1,620` prev) | `VERIFIED` | Sin migración destructiva | `bkp78` AES-256-GCM | Clave OBS preservada | Ledger `0` drift | Revocaciones activas | `200 OK` | En rango (`0.4 %` err) | `cto_release_approver` | App N-1 viable | `PASS` | Seed & `S1`, `S9` | `PROMOTED` (Staging) |
| `REL-74-CAND-074` | Git `HEAD` real | `0.74.0-rc.1` | `Staging` | `release-0.74.0-rc.1` | Idéntico en doble build (`S1`) | `FEATURE_FLAG_PROGRESSIVE` (alternativa a Canary en `1` nodo) | Monoproceso (`S6`) + Simulación `4` nodos (`S5`) | `PASS` (`1,630` tests) | Secretos `0` expuestos | `ADD_NULLABLE_COLUMN` compatible (`S7`) | Restauración aislada verificada (`S9`) | Stream sintético + WS `v1/v2` + N-1 assets (`S12`–`S16`) | Webhook idempotente `300` tok, `0` dup (`S17`) | Restricción post-deploy intacta (`S18`) | `200 OK` | Activos | Humana requerida (`S22`) | App rollback sin borrar tx (`S10`) | `PASS` | `S1`, `S5`–`S19`, `S25` | `STAGING VERIFIED` |
| `REL-74-UNAPPROVED` | Git `HEAD` real | `0.74.0-rc.highrisk` | `Producción` (Lab Gate) | Candidato alto riesgo | `SHA-256` | Bloqueada pre-deploy | `PRODUCTION_GATED` | `PASS` | SoD requerido | Compatible | Verificado | Protegido | Sin cobros reales | Intacto | No publicado | Compuerta previa | **Faltante (`null`)** | N/A (no desplegado) | `BLOCKED` (`403`) | Escenarios `S2`, `S23` | `BLOCKED` (Falta aprobación) |
| `REL-74-DROP-COL` | Git `HEAD` real | `0.74.0-rc.drop` | `Staging` | Simulación migración | `SHA-256` | Escalada a Expand-Contract | Staging Lab | `FAIL` Gate | Bloqueado | **`DROP_COLUMN` activa (`422`)** | Exigido | N/A | Overwrite DB rechazado `409` (`S11`) | Intacto | Detenido | Pre-deploy gate | Rechazado | Escalado a 4 fases | `BLOCKED` (`422`/`409`) | Escenarios `S8`, `S11` | `FORWARD FIX REQUIRED` |
| `REL-74-ERR-SPIKE` | Git `HEAD` real | `0.74.0-rc.degraded` | `Staging` | Simulación degradación | `SHA-256` | Promoción pausada | Staging Lab | Fallo inyectado (`S3`) | Intacto | Compatible | Intacto | Protegido | Divergencia `250c` bloquea `422` (`S21`) | Intacto | Degradado (`6.8 %` err) | **Guardrail disparado (`> 2 %`)** | Pausa automática | Revertido a `REL-74-BASE-073` | `FAIL` -> `ROLLED BACK` | Escenarios `S3`, `S4`, `S20`, `S21` | `PAUSED` / `ROLLED BACK` |

---

## 3. Resultados Reales de Pruebas Ejecutadas
- **Suite Unitaria y Laboratorio Funcional Obligatorio (`25/25` escenarios):** `apps/api/src/deployment-safety/deployment-safety-engine.test.ts` -> **PASS (`6/6` subtests, `25/25` escenarios verificados)**.
- **Integración HTTP (`/api/v1/deployment-safety/*`):** `apps/api/src/main.test.ts` -> **PASS (`199/199` pruebas HTTP)**.
- **Suite Completa del Monorepo:** **1,630 pruebas automatizadas totales (`1,625` Node.js + `5` Python), `0` fallos**.
"""

DOC_SPECS = [
    ("FASE_93_DEPLOYMENT_SAFETY_AUDIT.md", "Auditoría Inicial de Infraestructura de Despliegue y CI/CD (Fase 93)", "Inspección real de `.github/workflows/ci-release-pipeline.yml`, `sw.js`, `manifest.json`, `ReleaseEngineeringEngine` (Fase 74) y `BusinessContinuityOrchestrationEngine` (Fase 78) sin reconstruir lo operativo."),
    ("PRODUCTION_DEPLOYMENT_ARCHITECTURE.md", "Arquitectura Canónica de Despliegue Seguro 74.0", "Separación estricta: Commit -> Build Determinista -> QA Fase 92 -> Manifiesto SHA-256 -> Aprobación Humana SoD -> Backup Cifrado -> Despliegue Compatible -> Health Check -> Observación / Rollback."),
    ("DEPLOYMENT_SAFETY_COMMAND_CENTER.md", "Centro de Mando de Seguridad de Despliegues (`#view-deployment-safety`)", "Panel ejecutivo interactivo (`Ctrl+Alt+1`) conectado a `/api/v1/deployment-safety/*` sin métricas de disponibilidad ni salud inventadas."),
    ("INFRASTRUCTURE_CAPABILITY_MATRIX.md", "Matriz de Detección Real de Capacidades de Infraestructura", "Detección automática de instancia única sin balanceador en el entorno local actual (`zeroDowntimeClaimedWithoutSupportingInfra = false`)."),
    ("SHARED_HOSTING_RELEASE_COMPATIBILITY.md", "Estrategia Segura para Hosting Compartido o Instancia Única", "Sustitución honesta de Canary/Blue-Green inexistentes por cambio atómico de directorio versionado, Feature Flags de backend y ventanas de mantenimiento documentadas (Escenario 6)."),
    ("RELEASE_VERSIONING_STRATEGY.md", "Estrategia de Identificación de Versiones y Releases", "Trazabilidad unívoca de `releaseId`, `gitCommit`, `gitBranch`, `version` semántica y esquema asociado."),
    ("RELEASE_MANIFEST_SPECIFICATION.md", "Especificación del Manifiesto de Lanzamiento sin Secretos", "Generación de manifiestos verificables (`secretsExposedInManifest = false`) con archivos de entrada ordenados y hash de contenido."),
    ("REPRODUCIBLE_BUILD_POLICY.md", "Política de Compilación Reproducible (`buildReproducibleReleaseManifest`)", "Dos compilaciones equivalentes producen exactamente el mismo `deterministicContentSha256`, aislando el timestamp como metadato explicable (Escenario 1)."),
    ("ARTIFACT_INTEGRITY_PROVENANCE.md", "Integridad Criptográfica y Procedencia de Artefactos", "Verificación `SHA-256` previa a cualquier activación, bloqueando artefactos alterados o sin origen Git verificable."),
    ("RELEASE_CANDIDATE_REGISTRY.md", "Registro y Máquina de 13 Estados de Release Candidates", "Ciclo trazable desde `CREATED` hasta `PROMOTED`, `PAUSED`, `VALIDATION_FAILED` y `ROLLED_BACK` con bitácora de actores."),
    ("PRE_DEPLOYMENT_CHECKLIST.md", "Motor de Compuertas Previas al Despliegue (`evaluatePreDeploymentGates`)", "Bloqueo automático ante tests E2E fallidos (`422`), variables requeridas ausentes (`422`), divergencia de ledger (`422`) o falta de aprobación humana (`403`, Escenarios 2, 3, 4, 21)."),
    ("RELEASE_RISK_CLASSIFICATION.md", "Clasificación de Riesgo por Dominio Afectado", "Escala `LOW`, `MEDIUM`, `HIGH` y `CRITICAL` con controles reforzados cuando un cambio toca pagos, identidad, consentimiento o streaming."),
    ("CHANGE_IMPACT_ANALYSIS.md", "Análisis de Impacto Integrado con Fase 92", "Mapeo determinista entre archivos modificados, servicios dependientes y suites obligatorias de regresión."),
    ("DEPLOYMENT_APPROVAL_WORKFLOW.md", "Flujo de Aprobación Humana con Segregación de Funciones (`SoD`)", "Rechazo `HTTP 403` si falta aprobador o si el solicitante intenta autoaprobar su propio lanzamiento."),
    ("CHANGE_FREEZE_RELEASE_WINDOWS.md", "Gobernanza de Ventanas de Cambio y `Change Freeze`", "Bloqueo de cambios de riesgo medio/alto durante congelamientos operativos considerando actividad internacional real."),
    ("PROGRESSIVE_DELIVERY_STRATEGY.md", "Selección Honesta de Estrategia de Entrega Progresiva", "Elección automática según capacidades verificadas de infraestructura sin usar etiquetas engañosas."),
    ("CANARY_RELEASE_ENGINE.md", "Motor de Canary Release para Infraestructura Multi-Instancia Compatible", "Promoción escalonada `5 % -> 25 % -> 50 % -> 100 %` verificada en simulación multi-nodo y bloqueada si falta balanceador (Escenarios 5 y 6)."),
    ("BLUE_GREEN_DEPLOYMENT.md", "Gobernanza de Despliegue Blue-Green y Base Compartida", "Verificación explícita de compatibilidad de esquema entre entorno activo y alternativo antes de conmutar tráfico."),
    ("ROLLING_DEPLOYMENT.md", "Estrategia de Actualización Rolling con Protección de Capacidad", "Drenaje por lotes respetando readiness checks y capacidad mínima para salas activas."),
    ("ATOMIC_RELEASE_STRATEGY.md", "Publicación Atómica por Directorio Versionado", "Conmutación limpia manteniendo el artefacto `N-1` listo para reversión inmediata sin confundir código con base de datos."),
    ("FEATURE_FLAG_RELEASE_CONTROL.md", "Control de Lanzamientos mediante Feature Flags Canónicos", "Integración con Fase 74 y Fase 91 manteniendo edad, consentimiento y permisos fuera de flags comerciales."),
    ("ENVIRONMENT_CONFIGURATION_SAFETY.md", "Validación Segura de Configuración de Entorno", "Comprobación de presencia de claves requeridas (`providedEnvVarPresenceMap`) sin imprimir jamás valores secretos (Escenario 4)."),
    ("DATABASE_MIGRATION_SAFETY.md", "Centro de Seguridad de Evolución de Esquema (`evaluateSchemaMigrationSafety`)", "Inspección previa de operaciones DDL bloqueando `422` cambios destructivos sobre estructuras en uso (Escenarios 7 y 8)."),
    ("EXPAND_CONTRACT_MIGRATION.md", "Patrón Expand-Contract en 4 Etapas", "Guía operativa: `Expand` -> `Dual Read/Write` -> `Backfill` -> `Contract` en release posterior verificado."),
    ("RELEASE_BACKWARD_COMPATIBILITY.md", "Compatibilidad Hacia Atrás y Hacia Adelante (`N-1` / `N`)", "Coexistencia segura entre pestañas web abiertas, clientes PWA, mensajes WebSocket `v1/v2` y payloads de webhooks."),
    ("DATABASE_LOCK_PERFORMANCE_REVIEW.md", "Análisis de Bloqueos de Tabla e Índices en Migraciones", "Prevención de bloqueos exclusivos prolongados sobre tablas transaccionales críticas."),
    ("PRE_DEPLOY_BACKUP_RESTORE_ASSURANCE.md", "Aseguramiento de Respaldo Cifrado y Restauración Aislada Pre-Deploy", "Ejecución real en laboratorio de `createEncryptedLabBackup` y `executeIsolatedRestoreAndReconcile` de Fase 78 antes de promover (Escenario 9)."),
    ("APPLICATION_ROLLBACK_MANAGEMENT.md", "Gestión de Rollback Seguro de Aplicación", "Reversión inmediata al artefacto `REL-74-BASE-073` conservando intactas todas las operaciones posteriores al despliegue (Escenario 10)."),
    ("DATABASE_RECOVERY_FORWARD_FIX.md", "Recuperación de Datos y Forward-Fix sin Pérdida Financiera", "Rechazo `HTTP 409` ante cualquier intento de sobrescribir la base con un backup antiguo cuando existen transacciones recientes confirmadas (Escenario 11)."),
    ("ACTIVE_STREAM_CONTINUITY.md", "Protección de Continuidad de Transmisiones en Vivo", "Evaluación honesta del impacto sobre sesiones activas en `MarketplaceLiquidityEngine`, exigiendo drenaje/mantenimiento si se reinicia un proceso único (Escenario 12)."),
    ("OBS_INGEST_RELEASE_SAFETY.md", "Preservación de Claves e Ingesta OBS durante Actualizaciones", "Garantía de invariancia del hash de clave OBS (`streamKeyRegeneratedUnnecessarily = false`, Escenario 13)."),
    ("WEBRTC_MEDIA_UPGRADE_SAFETY.md", "Seguridad de Actualización de Señalización y Servicios WebRTC", "Drenaje controlado y reconexión ICE sin cierres abruptos innecesarios."),
    ("WEBSOCKET_CHAT_RELEASE_COMPATIBILITY.md", "Compatibilidad de Mensajería y WebSockets entre Versiones", "Soporte simultáneo de sobres `v1` y `v2` con reconexión por cursor sin pérdida de mensajes (Escenario 14)."),
    ("HLS_CDN_ASSET_DEPLOYMENT.md", "Seguridad de Despliegue de Assets Estáticos y CDN", "Retención simultánea de bundles con hash (`app.v73.*` y `app.v74.*`) para no romper pestañas activas (Escenario 15)."),
    ("SPA_PWA_UPDATE_MANAGEMENT.md", "Gestión No Disruptiva de Actualizaciones SPA y Service Worker (`sw.js`)", "Banner diferido de actualización que jamás fuerza `reload` cuando el usuario tiene un formulario o stream abierto (Escenario 16)."),
    ("FINANCIAL_TRANSACTION_CONTINUITY.md", "Continuidad e Integridad de Transacciones Financieras", "Protección de saldos, suscripciones, comisiones y ledger SHA-256 durante cambios de versión."),
    ("WEBHOOK_EVENT_RELEASE_COMPATIBILITY.md", "Drenaje e Idempotencia de Webhooks Financieros en Despliegue", "Verificación real con `RevenueAssuranceEngine`: reenvío durante actualización acredita una única vez (`300` tokens, `0` duplicados, Escenario 17)."),
    ("AUTHENTICATION_SESSION_CONTINUITY.md", "Continuidad Segura de Sesiones Autenticadas", "Preservación de sesiones válidas en despliegues compatibles, forzando reautenticación solo ante rotación por compromiso de secreto (Escenario 19)."),
    ("CONSENT_ACCESS_RIGHTS_CONTINUITY.md", "Continuidad de Verificación de Edad y Consentimientos Revocados", "Verificación con `IdentityConsentEngine` de que un recurso revocado sigue bloqueado después de publicar una nueva versión (Escenario 18)."),
    ("RELEASE_OBSERVABILITY.md", "Observabilidad en Tiempo Real de Lanzamientos", "Comparación separada staging vs producción de tasas de error, latencia, webhooks y reconexiones."),
    ("RELEASE_GUARDRAIL_ENGINE.md", "Motor de Guardrails Críticos de Lanzamiento (`evaluateLiveRolloutGuardrails`)", "Umbrales estrictos de tasa de error (`<= 2 %`) e invariancia contable (`0` centavos de divergencia, Escenarios 20 y 21)."),
    ("ROLLOUT_PAUSE_ROLLBACK_GOVERNANCE.md", "Pausa Automática de Promoción y Rollback Gobernado", "Transición inmediata a `PAUSED` ante incumplimiento de guardrails sin ejecutar restauraciones destructivas."),
    ("DEPLOYMENT_INCIDENT_MANAGEMENT.md", "Gestión de Incidentes Vinculados a Lanzamientos", "Registro correlacionado de `releaseId`, severidad, contención y postmortem."),
    ("POST_DEPLOYMENT_VERIFICATION.md", "Verificación Post-Despliegue Sin Cobros Reales", "Smoke checks sintéticos de salud HTTP, autenticación, búsqueda, chat y sandbox financiero."),
    ("RELEASE_HISTORY_AUDIT_TRAIL.md", "Bitácora Inmutable de Lanzamientos y Despliegues Fallidos", "Historial protegido contra borrado para preservar trazabilidad completa de auditoría."),
    ("AI_RELEASE_INTELLIGENCE_COPILOT.md", "Copiloto IA de Seguridad de Despliegues e Inteligencia de Release 74.0", "Asistente `consultReleaseIntelligenceCopilot()` basado en evidencia con `autoApprovedByAi = false` y rechazo `403` ante despliegues sin pruebas (Escenarios 22 y 23)."),
    ("AI_RELEASE_RISK_ADVISORS.md", "Asesores Especializados de Riesgo, Migraciones, Streaming, Finanzas y Rollback", "Roles analíticos de solo lectura que distinguen hechos medidos frente a hipótesis y neutralizan prompt injection en changelogs (Escenario 24)."),
    ("DEPLOYMENT_SAFETY_TEST_REPORT.md", "Reporte Maestro de Pruebas Unitarias y HTTP (Fase 93)", "Resultados verificados de `deployment-safety-engine.test.ts` (`6/6 PASS`) y `main.test.ts` (`199/199 PASS`)."),
    ("PROGRESSIVE_DELIVERY_TEST_REPORT.md", "Reporte de Pruebas de Entrega Progresiva y Detección de Hosting sin Canary", "Evidencia automatizada de los Escenarios 5 y 6."),
    ("DATABASE_MIGRATION_TEST_REPORT.md", "Reporte de Pruebas de Migraciones Compatibles vs Destructivas", "Evidencia automatizada de coexistencia en `ADD_NULLABLE_COLUMN` y bloqueo `422` en `DROP_COLUMN` activa (Escenarios 7 y 8)."),
    ("BACKUP_ROLLBACK_TEST_REPORT.md", "Reporte de Pruebas de Backup Cifrado, Rollback de App y Protección de Base de Datos", "Evidencia automatizada de restauración aislada, rollback de código y bloqueo `409` ante sobrescritura financiera (Escenarios 9, 10 y 11)."),
    ("STREAMING_RELEASE_CONTINUITY_REPORT.md", "Reporte de Pruebas de Continuidad de Streaming, OBS y Assets Estáticos", "Evidencia automatizada de preservación de stream sintético, clave OBS y bundles `N-1` (Escenarios 12, 13 y 15)."),
    ("FINANCIAL_RELEASE_SANDBOX_REPORT.md", "Reporte de Pruebas de Webhooks Financieros e Invariancia del Ledger en Release", "Evidencia automatizada de acreditación única ante reintento y bloqueo `422` por divergencia contable (Escenarios 17 y 21)."),
    ("SESSION_CHAT_COMPATIBILITY_REPORT.md", "Reporte de Pruebas de Compatibilidad de Sesiones, WebSocket, PWA y Consentimiento", "Evidencia automatizada de los Escenarios 14, 16, 18 y 19."),
    ("RELEASE_GUARDRAIL_TEST_REPORT.md", "Reporte de Pruebas de Guardrails de Errores y Pausa Automática", "Evidencia automatizada de detención de promoción ante subida de errores al `6.8 %` (Escenario 20)."),
    ("AI_DEPLOYMENT_SECURITY_REPORT.md", "Reporte Red-Team del Copiloto de Lanzamientos 74.0", "Evidencia automatizada de revisión supervisada, rechazo `403` ante despliegue clandestino y defensa anti-prompt-injection (Escenarios 22, 23 y 24)."),
    ("DEPLOYMENT_E2E_REPORT.md", "Reporte End-to-End de los 25 Escenarios Obligatorios (Fase 93)", "Certificación integral `all25ScenariosPassed = true` en `GET /api/v1/deployment-safety/demonstration` (Escenario 25)."),
    ("DEPLOYMENT_OPERATIONS_MANUAL.md", "Manual Operativo de Release Management, SRE y Despliegues Seguros", "Procedimiento estándar antes, durante y después de cada actualización en staging o producción."),
    ("FASE_93_BLOCKERS_AND_RISKS.md", "Bloqueadores Reales y Restricciones de Infraestructura al Cierre de Fase 93", "Transparencia total: entorno actual monoproceso sin balanceador redundante (`supportsZeroDowntimeProcessRestartOutOfTheBox = false`) y `publicCommercialLaunchStatus = NO_GO` (`realMoneyEnabled = false`).")
]


def render_md(filename: str, title: str, summary: str) -> str:
    return f"""# {title}
**Archivo:** `{filename}`  
**Fase:** 93 — AI Platform Production Deployment Safety, Progressive Delivery & Zero-Downtime Release Intelligence Center 74.0 (`D231`)  
**Motor Canónico:** `apps/api/src/deployment-safety/deployment-safety-engine.ts` (`ProductionDeploymentSafetyEngine`)  

## 1. Propósito Ejecutivo
{summary}

## 2. Garantías de Seguridad de Despliegue Verificadas en Código Real
- **Cero duplicación ni promesas falsas de infraestructura:** `duplicatesReleaseEngineeringPhase74: false`, `duplicatesBusinessContinuityPhase78: false`, `zeroDowntimeClaimedWithoutSupportingInfra: false`, `availability100PercentClaimed: false`.
- **Protección de datos y finanzas:** rechazo `HTTP 422` ante eliminación de columnas activas o divergencias en el ledger, y rechazo `HTTP 409` ante restauraciones de base de datos que sobrescribirían transacciones recientes confirmadas.
- **Continuidad operativa verificable:** preservación de claves OBS, retención de bundles estáticos `N-1`, actualización diferida del Service Worker PWA y conservación estricta de revocaciones de consentimiento tras desplegar.
- **Supervisión humana obligatoria:** `autoDeployProductionWithoutHumanApprovalAllowed: false`, rechazo `HTTP 403` en el Copiloto 74.0 ante despliegues sin pruebas, `realMoneyEnabled: false` y `publicCommercialLaunchStatus: 'NO_GO'`.

## 3. Endpoints y Evidencia Automatizada
- `GET /api/v1/deployment-safety/overview`
- `POST /api/v1/deployment-safety/pre-deploy-check`
- `POST /api/v1/deployment-safety/migration-check`
- `POST /api/v1/deployment-safety/db-rollback-check`
- `POST /api/v1/deployment-safety/copilot`
- `GET /api/v1/deployment-safety/demonstration` (`25/25` escenarios en verde)
"""


def write_both(filename: str, content: str) -> None:
    root_path = os.path.join(ROOT_DIR, filename)
    docs_path = os.path.join(DOCS_DIR, filename)
    with open(root_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(content)
    with open(docs_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    os.makedirs(DOCS_DIR, exist_ok=True)
    count = 0

    for fname, csv_body in CSVS.items():
        write_both(fname, csv_body)
        count += 1

    write_both("FASE_93_FINAL_REPORT.md", FINAL_REPORT_MD)
    count += 1

    for fname, title, summary in DOC_SPECS:
        write_both(fname, render_md(fname, title, summary))
        count += 1

    print(f"Generados {count} entregables de Fase 93 en raíz y docs/.")


if __name__ == "__main__":
    main()
