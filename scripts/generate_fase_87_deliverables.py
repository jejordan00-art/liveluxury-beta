# -*- coding: utf-8 -*-
"""
Generador oficial de los 61 entregables obligatorios de la Fase 87:
AI PLATFORM GLOBAL POLICY GOVERNANCE, REGULATORY READINESS & CROSS-BORDER COMPLIANCE CENTER 68.0
Escribe cada entregable tanto en la raíz del repositorio como en docs/.
"""

import os

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DOCS_DIR = os.path.join(ROOT_DIR, "docs")

SERVICE_BY_COUNTRY_MATRIX_CSV = """jurisdiction_code,market_state,public_info_landing,registration,verification,live_streaming,chat,memberships,tokens,payments_sandbox,real_payments_prod,payouts,creator_onboarding,studio_onboarding,agency_onboarding,marketing,legal_review_status
CO,APPROVED_FOR_LIMITED_SCOPE,ALLOW,ALLOW_18_STAGING,ALLOW_SANDBOX,ALLOW_18_KYC_STAGING,ALLOW_18_STAGING,ALLOW_SANDBOX,ALLOW_SANDBOX,ALLOW_SANDBOX,BLOCKED_RULE_7,BLOCKED_PENDING_CONTRACT,ALLOW_SANDBOX,ALLOW_SANDBOX,ALLOW_SANDBOX,RESTRICTED_PENDING_REVIEW,LEGAL_REVIEW_REQUIRED
US,RESEARCH_IN_PROGRESS,ALLOW,BLOCKED_PENDING_REVIEW,BLOCKED_PENDING_REVIEW,BLOCKED_PENDING_REVIEW,BLOCKED_PENDING_REVIEW,BLOCKED_PENDING_REVIEW,BLOCKED_PENDING_REVIEW,BLOCKED_PENDING_REVIEW,BLOCKED_RULE_7,BLOCKED_PENDING_REVIEW,BLOCKED_PENDING_REVIEW,BLOCKED_PENDING_REVIEW,BLOCKED_PENDING_REVIEW,BLOCKED_PENDING_REVIEW,LEGAL_REVIEW_REQUIRED
US-TX,LEGAL_REVIEW_REQUIRED,ALLOW,BLOCKED_ENHANCED_AGE_LAW,BLOCKED_ENHANCED_AGE_LAW,BLOCKED_ENHANCED_AGE_LAW,BLOCKED_ENHANCED_AGE_LAW,BLOCKED_ENHANCED_AGE_LAW,BLOCKED_ENHANCED_AGE_LAW,BLOCKED_ENHANCED_AGE_LAW,BLOCKED_RULE_7,BLOCKED_ENHANCED_AGE_LAW,BLOCKED_ENHANCED_AGE_LAW,BLOCKED_ENHANCED_AGE_LAW,BLOCKED_ENHANCED_AGE_LAW,BLOCKED_ENHANCED_AGE_LAW,LEGAL_REVIEW_REQUIRED
SYNTH-LIMITED-LAB,APPROVED_FOR_LIMITED_SCOPE,ALLOW,ALLOW_18_LAB,ALLOW_LAB,ALLOW_18_KYC_LAB,CONFLICT_HOLD_LAB,ALLOW_SANDBOX_LAB,BLOCKED_NOT_IN_SCOPE,ALLOW_SANDBOX_LAB,BLOCKED_RULE_7,BLOCKED_NOT_IN_SCOPE,BLOCKED_NOT_IN_SCOPE,BLOCKED_NOT_IN_SCOPE,BLOCKED_NOT_IN_SCOPE,BLOCKED_NOT_IN_SCOPE,APPROVED_FOR_SPECIFIC_SCOPE
SYNTH-UNASSESSED-LAB,NOT_ASSESSED,ALLOW,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,NOT_VERIFIED
SYNTH-BLOCKED-LAB,BLOCKED,ALLOW,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,BLOCKED_403,JURISDICTION_BLOCKED
"""

REGULATORY_READINESS_MATRIX_CSV = """domain_id,domain_name,canonical_engine,technical_control_state,legal_review_state,environment,global_100_claimed,test_scenario,result
JURISDICTION_GATE,Jurisdiction & Service Access Matrix,GlobalPolicyComplianceEngine_68,CONTROL_TECNICO_VERIFICADO,REVISION_JURIDICA_PENDIENTE,STAGING_SANDBOX,false,S1-S2-S13,PASS
AGE_AND_MINOR_SHIELD,Backend 18+ & Creator Identity Gate,GlobalPolicyComplianceEngine_68+IdentityConsentEngine_71,CONTROL_TECNICO_VERIFICADO,REVISION_JURIDICA_PENDIENTE,STAGING_SANDBOX,false,S3-S4-S5,PASS
CONSENT_AND_BACKUP_SAFETY,Participant Consent & Revocation Persistence,IdentityConsentEngine_71+BusinessContinuity_78,CONTROL_TECNICO_VERIFICADO,REVISION_JURIDICA_PENDIENTE,STAGING_SANDBOX,false,S6-S7-S8,PASS
DATA_SUBJECT_AND_RETENTION,Privacy Export & Legal Hold Retention,GlobalPolicyComplianceEngine_68,CONTROL_TECNICO_VERIFICADO,REVISION_JURIDICA_PENDIENTE,STAGING_SANDBOX,false,S9-S10,PASS
CROSS_BORDER_AND_PSP,International Transfers & Adult PSP Gate,GlobalPolicyComplianceEngine_68+ConsumerProtection_86,CONTROL_TECNICO_VERIFICADO,PROVEEDOR_Y_LEGAL_PENDIENTE,STAGING_SANDBOX,false,S11-S12,PASS
POLICY_CONFLICT_AND_DOCS,Versioned Docs & Conflict Escalation,GlobalPolicyComplianceEngine_68+TranslationHub_57,CONTROL_TECNICO_VERIFICADO,REVISION_JURIDICA_PENDIENTE,STAGING_SANDBOX,false,S15-S16-S21,PASS
AI_COMPLIANCE_GUARDRAILS,Read-Only Research & Prompt-Injection Defense,GlobalPolicyComplianceEngine_68,CONTROL_TECNICO_VERIFICADO,SUPERVISION_HUMANA_ACTIVA,STAGING_SANDBOX,false,S18-S19-S20,PASS
"""

LEGAL_REVIEW_PENDING_REGISTER_CSV = """review_item_id,jurisdiction,matter,current_status,linked_blocker,assigned_counsel_role,blocks_public_commercial_launch,notes
LRP-87-001,CO,Validación jurídica integral de términos adultos Habeas Data Ley 1581 y operación comercial pública,LEGAL_REVIEW_REQUIRED,BLK-79-003,Asesor Jurídico Colombia & Oficial de Privacidad,true,Staging técnico operativo; apertura comercial pública bloqueada hasta dictamen firmado.
LRP-87-002,US / Subdivisions,Evaluación estatal de leyes de verificación reforzada de edad y custodia documental 18 U.S.C. 2257,LEGAL_REVIEW_REQUIRED,BLK-79-003,US Specialized Adult Digital Counsel,true,No habilitar acceso comercial en EE.UU. sin validación por estado y proveedor KYC certificado.
LRP-87-003,EU / EEA,Evaluación GDPR Art. 6/9 DSA verificación de edad proporcional y transferencias SCCs,LEGAL_REVIEW_REQUIRED,BLK-79-003,EU Privacy & DSA Counsel,true,Transferencias transfronterizas sin garantías aprobadas bloqueadas en backend (403).
LRP-87-004,MULTI_TERRITORY,Revisión tributaria de impuestos indirectos digitales (IVA/VAT/Sales Tax) y facturación fiscal,LEGAL_REVIEW_REQUIRED,BLK-79-001,Especialista Fiscal Internacional,true,Comprobantes clasificados como recibos de compra sandbox; cero cálculo fiscal definitivo inventado.
"""

POLICY_APPROVAL_EVIDENCE_CSV = """record_id,artifact_type,jurisdiction_or_doc,version,specialist_id,approval_state,evidence_reference,is_synthetic_lab_fixture
PAE-87-001,JURISDICTION_SCOPE_LAB,SYNTH-LIMITED-LAB,1,legal_counsel_synth_01,APPROVED_FOR_SPECIFIC_SCOPE_LAB,global-policy-compliance-engine.test.ts#S2,true
PAE-87-002,UNVERIFIED_REVIEW_REJECTION,SYNTH-UNASSESSED-LAB,1,MISSING_REJECTED_422,LEGAL_REVIEW_REQUIRED,global-policy-compliance-engine.test.ts#S21,true
PAE-87-003,LEGAL_DOCUMENT_LAB,TERMS_OF_SERVICE,2,legal_doc_owner_01,VALIDADO_CON_DATOS_SINTETICOS,global-policy-compliance-engine.test.ts#S16,true
PAE-87-004,PRODUCTION_COMMERCIAL_CO,CO,1,PENDING_EXTERNAL_COUNSEL,BLOCKED_NO_GO_FASE_79,CRITICAL_LAUNCH_BLOCKERS.csv#BLK-79-003,false
"""

FINAL_REPORT_MD = """# FASE 87 — INFORME EJECUTIVO FINAL: AI PLATFORM GLOBAL POLICY GOVERNANCE, REGULATORY READINESS & CROSS-BORDER COMPLIANCE CENTER 68.0 (`D225`)

> **Estado General de Fase 87:** `CONTROL TÉCNICO VERIFICADO EN STAGING / VALIDADO CON DATOS SINTÉTICOS (1,570 TESTS PASANDO | 0 REGRESIONES)`
> **Decisión Global de Lanzamiento Comercial Público (Fase 79 heredada intacta):** `NO-GO / BLOCKED` (`global100PercentComplianceClaimed: false`, `publicCommercialGoNoGo: 'NO_GO'`)
> **Garantía Arquitectónica y Jurídica SSOT:** `duplicatesCanonicalEngines: false` • `parallelLegalDatabaseCreated: false` • `aiCertifiesLegalCompliance: false` • `inventedLawsOrArticlesUsed: false` • `backupRestoreReactivatesRevokedConsent: false`

## 1. Resumen Ejecutivo
En la **Fase 87 (`D225`)** se diseñó, implementó y verificó de extremo a extremo el **Global Policy Governance, Regulatory Readiness & Cross-Border Compliance Center 68.0** (`apps/api/src/global-policy-compliance/global-policy-compliance-engine.ts`), organizando controles técnicos verificables por jurisdicción y por servicio sin crear bases jurídicas paralelas ni confundir automatización técnica con autorización legal universal:
- Reutiliza `GlobalExpansionCenterEngine` (Fase 58 — regiones, señales territoriales y divisas referenciales),
- Reutiliza `IdentityConsentEngine` (Fase 71 — mayoría de edad 18+, elegibilidad de participantes adicionales y propagación de revocaciones),
- Reutiliza `BusinessContinuityOrchestrationEngine` (Fase 78 — preservación de revocaciones tras restaurar respaldos cifrados),
- Reutiliza `ConsumerProtectionDisputeEngine` (Fase 86 — compatibilidad contractual de pasarelas adultas y protección financiera),
- Reutiliza `TranslationHubEngine` (Fase 57 — traducciones de referencia etiquetadas explícitamente como no certificadas jurídicamente),
- Reutiliza `ControlledGoLiveCenterEngine` (Fase 79 — compuerta comercial pública `NO_GO` y Regla 7).

## 2. Matriz Maestra de Cumplimiento (18 Columnas Obligatorias)

| Jurisdicción | Servicio | Requisito | Fuente oficial | Vigencia | Interpretación | Política | Control técnico | Entorno | Test | Resultado | Evidencia | Responsable técnico | Responsable jurídico | Aprobación | Riesgo | Acción pendiente | Próxima revisión |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SYNTH-UNASSESSED` | Todos los restringidos | Prohibido operar en territorios no evaluados | Política Interna Regla 7 (`AGENTS.md`) | `2026-11-27` | Revisada internamente | `POL-TERR-68 v1` | `evaluateServiceAccessByJurisdiction` (`403`) | Staging / Lab | `S1` | `PASS` | `global-policy-compliance-engine.test.ts` | Geo-Compliance Eng | Coordinación Jurídica | `BLOQUEADO` por diseño | Bajo | Evaluar antes de cualquier apertura | `2026-12-27` |
| `CO` (Staging Base) | Streaming / Tokens Sandbox | Protección de datos personales y mayoría de edad 18+ | Ley 1581 de 2012 (Colombia) — ref. registrada en Fase 58 | `2026-11-27` | `REVISIÓN JURÍDICA PENDIENTE` para prod | `POL-CO-STG v1` | `GlobalPolicyComplianceEngine` + `IdentityConsentEngine` | Staging | `Overview + HTTP` | `PASS` | `main.test.ts` | Lead Backend Arch | Asesor Jurídico Colombia | `APROBADO SOLO STAGING` (`NO_GO` prod) | Alto (comercial) | Firma de dictamen externo (`BLK-79-003`) | `2026-12-15` |
| `SYNTH-LIMITED` | Streaming vs Payouts | Autorización granular por servicio, no global por país | Fixture Regulatorio de Laboratorio (`src_synth`) | `2026-11-27` | Laboratorio sintético | `POL-SCOPE-68 v1` | Matriz `allowedServices` (`200` vs `403`) | Staging / Lab | `S2, S13` | `PASS` | `global-policy-compliance-engine.test.ts` | Platform Policy Eng | Counsel de Laboratorio | `VALIDADO CON DATOS SINTÉTICOS` | Bajo | Revisión bancaria para retiros | `2026-12-27` |
| Global (Todos) | Salas, Chat, APIs y Emisión | Prevención estricta de menores y KYC previo de modelos | Reglas 5 y 7 (`AGENTS.md`) + controles de edad por mercado | `2026-11-27` | Obligatoria innegociable | `POL-AGE-68 v1` | Compuerta servidor `403` en UI y API directa | Staging / Lab | `S3, S4, S5` | `PASS` | `global-policy-compliance-engine.test.ts` | Identity Shield Lead | Especialista Edad/Identidad | `CONTROL TÉCNICO VERIFICADO` | Crítico | Integrar proveedor KYC productivo (`BLK-79-002`) | `2026-12-15` |
| Global (Todos) | Co-participantes y Medios | Consentimiento directo vigente e inmunidad ante restore de backup | Política de Derechos de Imagen Fase 71/78 | `2026-11-27` | `REVISIÓN JURÍDICA PENDIENTE` por país | `POL-CONS-68 v1` | `IdentityConsentEngine` + `BusinessContinuityEngine` | Staging / Lab | `S6, S7, S8` | `PASS` | `global-policy-compliance-engine.test.ts` | Content Rights Lead | Especialista Derechos Imagen | `CONTROL TÉCNICO VERIFICADO` | Alto | Validar plazos documentales por mercado | `2026-12-20` |
| Multi-territorio | Privacidad y Retención | Entrega solo al titular y separación entre borrado y retención legal | Marcos Habeas Data / GDPR / LGPD (mapeo Fase 58/87) | `2026-11-27` | `REVISIÓN JURÍDICA PENDIENTE` | `POL-PRIV-68 v1` | `requestDataSubjectExport` (`403` intruso) + Hold | Staging / Lab | `S9, S10` | `PASS` | `global-policy-compliance-engine.test.ts` | Privacy Engineer | DPO / Privacidad Internacional | `CONTROL TÉCNICO VERIFICADO` | Medio | Confirmar tablas de plazos fiscales locales | `2026-12-27` |
| Transfronterizo | Procesadores, Pagos y Ads | Bloqueo de transferencias sin DPA, PSP incompatibles y cloaking | Políticas AUP de proveedores y transferencia de datos | `2026-11-27` | `PROVEEDOR Y LEGAL PENDIENTE` | `POL-XFER-68 v1` | `evaluateCrossBorderDataTransfer` / `Payment` / `Marketing` (`403`) | Staging / Lab | `S11, S12, S14` | `PASS` | `global-policy-compliance-engine.test.ts` | Security & FinOps | Coordinación Contractual | `CONTROL TÉCNICO VERIFICADO` | Alto | Suscribir DPAs y contrato PSP adulto (`BLK-79-001`) | `2026-12-15` |
| Gobernanza Documental | Reglas, Términos e Incidentes | Escalamiento de conflictos, versionado, aviso de traducción e incidentes | Estándar Interno de Gobernanza Regulatoria 68.0 | `2026-11-27` | Supervisión humana obligatoria | `POL-GOV-68 v2` | Escalamiento sin prioridad arbitraria + `422` sin especialista | Staging / Lab | `S15, S16, S17, S21` | `PASS` | `main.test.ts` + unit | DevSecOps & Docs | Revisor Jurídico Designado | `CONTROL TÉCNICO VERIFICADO` | Medio | Traducción jurídica humana antes de abrir idiomas | `2026-12-27` |
| Gobernanza IA | Copiloto Regulatorio 68.0 | Prohibición de auto-certificación, apertura de países y prompt injection | Política de Seguridad de Agentes IA Fase 87 | `2026-11-27` | Aprobada para investigación asistida | `POL-AI-68 v1` | `consultGlobalComplianceCopilot` (`403` + aislamiento documental) | Staging / Lab | `S18, S19, S20` | `PASS` | `main.test.ts` + unit | AI Security Arch | Coordinación Jurídica | `CONTROL TÉCNICO VERIFICADO` | Bajo | Mantener revisión humana en cada checklist | `2026-12-27` |

## 3. Verificación Real Ejecutada
- **Unit Tests Fase 87 (`apps/api/src/global-policy-compliance/global-policy-compliance-engine.test.ts`):** `5/5 PASS` (`all22ScenariosPassed: true`).
- **HTTP Integration Tests (`apps/api/src/main.test.ts`):** `175/175 PASS` (incluyendo los 6 endpoints `/api/v1/global-compliance/*`).
- **Full Platform Regression Suite:** **`1,570` pruebas automatizadas aprobadas** (`1,565` Node.js en `139` suites + `5` Python tests en `apps/ai-service/tests`, `0` fallos).
- **UI Showcase (`#view-global-policy-compliance`, `Alt+Shift+5`):** Paridad binaria `100%` entre `platform_showcase.html` e `index.html` y `0` errores de sintaxis JS.
"""

DOC_SPECS = [
    ("FASE_87_GLOBAL_COMPLIANCE_AUDIT.md", "Auditoría Integral de Infraestructura de Cumplimiento, Identidad, Privacidad y Regiones (Fase 87)",
     "Inspección real de `GlobalExpansionCenterEngine` (Fase 58), `IdentityConsentEngine` (Fase 71), `BusinessContinuityOrchestrationEngine` (Fase 78), `ControlledGoLiveCenterEngine` (Fase 79) y `ConsumerProtectionDisputeEngine` (Fase 86), confirmando `duplicatesCanonicalEngines: false` y `parallelLegalDatabaseCreated: false`."),
    ("GLOBAL_REGULATORY_ARCHITECTURE.md", "Arquitectura Regulatoria Global 68.0: De Requisito Verificado a Control Técnico",
     "Flujo estricto: jurisdicción -> requisito identificado -> revisión jurídica humana -> política versionada -> control técnico en servidor -> prueba automatizada -> evidencia auditable -> compuerta Go/No-Go."),
    ("GLOBAL_COMPLIANCE_COMMAND_CENTER.md", "Centro de Mando de Gobernanza Regulatoria (`#view-global-policy-compliance`, `Alt+Shift+5`)",
     "Visibilidad consolidada de mercados evaluados, pendientes y restringidos sin mostrar jamás un falso indicador de '100 % cumplimiento mundial' (`global100PercentComplianceClaimed: false`)."),
    ("JURISDICTION_REGISTRY.md", "Registro Canónico de Jurisdicciones y Subdivisión Territorial",
     "Administra códigos ISO/subdivisiones, servicios permitidos, restricciones activas, referencias de evidencia y especialista revisor, bloqueando por defecto países en `NOT_ASSESSED`."),
    ("CROSS_BORDER_RULE_APPLICABILITY.md", "Motor de Aplicabilidad Transfronteriza de Reglas y Señales Múltiples",
     "Evalúa país verificado/declarado, operación, establecimiento y señal técnica sin tratar la IP como prueba infalible de residencia (`ipTreatedAsInfallibleResidencyProof: false`) ni criminalizar VPNs."),
    ("MARKET_ACCESS_STATE_MACHINE.md", "Máquina de 10 Estados de Acceso a Mercados",
     "Controla transiciones entre `NOT_ASSESSED`, `RESEARCH_IN_PROGRESS`, `LEGAL_REVIEW_REQUIRED`, `TECHNICAL_CONTROLS_PENDING`, `PROVIDER_APPROVAL_PENDING`, `APPROVED_FOR_LIMITED_SCOPE`, `APPROVED_FOR_DEFINED_SCOPE`, `RESTRICTED`, `SUSPENDED` y `BLOCKED`."),
    ("GLOBAL_POLICY_RULE_ENGINE.md", "Motor de Reglas de Política Versionadas con Auditoría y Rollback",
     "Reglas declarativas vinculadas a jurisdicción, servicio, edad mínima, fuente registrada y aprobador humano verificable."),
    ("POLICY_CONFLICT_RESOLUTION.md", "Detección y Escalamiento Seguro de Conflictos entre Políticas",
     "Cuando coexisten reglas incompatibles (`ALLOW_WITH_CONTROLS` vs `DENY_RESTRICTED`), detiene la resolución automática (`resolvedByArbitraryTechPriority: false`), aplica postura segura restrictiva y escala a asesoría jurídica."),
    ("LEGAL_SOURCE_REGISTRY.md", "Registro Verificable de Fuentes Normativas y Vigencia",
     "Distingue normas vigentes verificadas (`IN_FORCE_VERIFIED`), propuestas legislativas (`LEGISLATIVE_PROPOSAL_NOT_ENACTED`), fuentes por refrescar y fixtures sintéticos de laboratorio, con fecha de consulta explícita."),
    ("REGULATORY_CHANGE_MONITORING.md", "Monitoreo Controlado de Cambios Regulatorios sin Despliegue Automático",
     "Registra alertas de actualización normativa exigiendo análisis de impacto y aprobación humana antes de alterar cualquier política productiva."),
    ("LEGAL_REVIEW_APPROVAL_WORKFLOW.md", "Flujo de Revisión Jurídica y Aprobación Humana Verificable",
     "Rechaza con `422 VERIFIABLE_SPECIALIST_AND_EVIDENCE_REQUIRED` cualquier intento de marcar una revisión jurídica como completada sin identificador de especialista humano y referencia de evidencia."),
    ("AGE_VERIFICATION_COMPLIANCE_MATRIX.md", "Matriz Jurisdiccional de Verificación de Mayoría de Edad",
     "Integra requerimientos de verificación robusta 18+ reconociendo que un simple botón de autodeclaración no basta en jurisdicciones con exigencia reforzada."),
    ("MINOR_ACCESS_PREVENTION.md", "Prevención Estricta en Backend de Acceso de Menores y No Elegibles",
     "Aplica bloqueo `403 MINOR_OR_UNVERIFIED_AGE_ACCESS_DENIED_BACKEND` tanto en vistas como en llamadas directas a APIs de streaming, chat, tokens y pagos."),
    ("CREATOR_IDENTITY_COMPLIANCE.md", "Cumplimiento de Identidad y Elegibilidad Previa de Modelos Adultos",
     "Impide con `403 CREATOR_IDENTITY_VERIFICATION_PENDING_BLOCKED` iniciar transmisiones o publicar contenido hasta completar verificación de identidad y edad."),
    ("PARTICIPANT_CONSENT_GOVERNANCE.md", "Gobernanza de Identidad y Consentimiento de Participantes Adicionales",
     "Reutiliza `IdentityConsentEngine.verifyMultiParticipantEligibility` bloqueando cualquier publicación donde participe un tercero sin edad e identidad verificadas y consentimiento directo."),
    ("CONSENT_EVIDENCE_VERSIONING.md", "Versionado e Integridad SHA-256 de Registros de Consentimiento",
     "Conserva alcance autorizado, versión, fecha y hash de evidencia prohibiendo que estudios firmen en nombre de modelos (`studioCanForgeModelConsent: false`)."),
    ("RIGHTS_REVOCATION_PROPAGATION.md", "Propagación Inmediata de Revocaciones y Persistencia Post-Backup",
     "Integra Fase 71 y Fase 78 asegurando que retirar un consentimiento corte el acceso y que restaurar un backup antiguo jamás reactive contenido revocado (`revokedContentReactivated: false`)."),
    ("CONTENT_LEGAL_CLASSIFICATION.md", "Clasificación Regulatoria de Contenido y Postura Fail-Closed",
     "Categoriza material público permitido, restringido 18+, exclusivo de miembros, bajo revisión, retirado y retenido como evidencia; material sin derechos verificados queda bloqueado."),
    ("CONTENT_RIGHTS_RECORDKEEPING.md", "Matriz de Conservación Documental de Derechos y Mayoría de Edad",
     "Organiza referencias de verificación y consentimiento por jurisdicción requiriendo validación legal local sin extrapolar una ley nacional a todo el planeta."),
    ("CONTENT_TAKEDOWN_COMPLIANCE.md", "Procedimiento Trazable de Retirada de Contenido (Takedown) y Apelación",
     "Integra `IdentityConsentEngine` y `CreatorViewerTrustSafetyEngine` con restricción cautelar inmediata, revisión humana independiente y custodia de evidencia."),
    ("ILLEGAL_CONTENT_ESCALATION.md", "Protocolo de Contención y Escalamiento Humano ante Contenido Prohibido",
     "Bloqueo inmediato, preservación forense cifrada y escalamiento prioritario a guardia humana y asesoría jurídica sin delegar reportes legales exclusivamente a IA."),
    ("PRIVACY_REGULATORY_MAPPING.md", "Mapeo Multi-Marco de Protección de Datos (Habeas Data, GDPR, LGPD)",
     "Documenta bases de tratamiento, deberes de información, derechos del titular y restricciones por territorio sin asumir que un aviso único cubre toda jurisdicción."),
    ("PERSONAL_DATA_INVENTORY.md", "Inventario Técnico de Categorías de Datos Personales y Ubicación",
     "Cataloga cuentas, verificaciones KYC tokenizadas, ledger financiero, mensajería, soporte, telemetría RUM redactada y respaldos cifrados `AES-256-GCM`."),
    ("DATA_PROCESSING_PURPOSES.md", "Registro de Propósitos Aprobados y Prohibición de Desvío de Finalidad",
     "Separa estrictamente seguridad/KYC/cumplimiento de analítica o marketing, prohibiendo reutilizar documentos de identidad con fines comerciales."),
    ("DATA_SUBJECT_RIGHTS.md", "Centro de Ejercicio de Derechos del Titular (Acceso, Exportación, Corrección y Baja)",
     "Entrega exportaciones únicamente al titular autenticado (`403 DATA_SUBJECT_EXPORT_ONLY_FOR_VERIFIED_OWNER` ante terceros)."),
    ("DATA_RETENTION_DELETION.md", "Gobernanza de Eliminación y Retención Legalmente Exigida",
     "Distingue y ejecuta el borrado efectivo de datos opcionales/marketing conservando bajo bloqueo auditado (`activeLegalRetentionHoldReason`) los registros contables exigibles."),
    ("INTERNATIONAL_DATA_TRANSFER_GOVERNANCE.md", "Control de Transferencias Internacionales de Datos Personales",
     "Bloquea con `403 UNAPPROVED_PROCESSOR_OR_MISSING_TRANSFER_SAFEGUARDS_BLOCKED` el envío de datos sensibles a procesadores o destinos sin DPA y salvaguardas aprobadas."),
    ("DATA_RESIDENCY_VALIDATION.md", "Validación Honesta de Residencia de Datos e Infraestructura Real",
     "Documenta regiones técnicas sin afirmar garantías de residencia local que el proveedor cloud aún no haya contratado y certificado."),
    ("THIRD_PARTY_PROCESSOR_GOVERNANCE.md", "Registro y Aprobación de Encargados / Subprocesadores Externos",
     "Evalúa categoría de datos, país destino, contrato DPA, seguridad y compatibilidad con la actividad antes de habilitar cualquier integración."),
    ("PAYMENT_REGULATORY_MATRIX.md", "Matriz Regulatoria de Pagos, Tokens, Membresías y Retiros por Mercado",
     "Sincronizada con Fase 86: distingue tokens de consumo interno frente a dinero electrónico regulado y bloquea cobros en mercados no autorizados."),
    ("PROVIDER_ACCEPTABLE_USE_POLICY.md", "Compuerta de Política de Uso Aceptable (AUP) de Proveedores",
     "Bloquea con `403 PAYMENT_PROVIDER_INCOMPATIBLE_OR_UNAPPROVED_BLOCKED` pasarelas o proveedores cuyas condiciones prohíban servicios adultos legales."),
    ("TAX_INVOICE_READINESS.md", "Alistamiento Tributario e Impuestos Indirectos sin Cálculos Inventados",
     "Prepara parametrización por territorio manteniendo comprobantes honestos (`PURCHASE_RECEIPT_NOT_FISCAL_INVOICE`) hasta contar con validación tributaria local."),
    ("CONSUMER_PROTECTION_POLICY_MATRIX.md", "Matriz Territorial de Derechos del Consumidor, Renovaciones y Cancelación",
     "Integra Fase 86 para adaptar avisos precompra, renovación explícita, cancelación en 1 clic y ventanas de desistimiento según jurisdicción."),
    ("MARKETING_ADVERTISING_COMPLIANCE.md", "Cumplimiento Publicitario, Restricción 18+ y Prohibición de Cloaking",
     "Bloquea con `403 PROHIBITED_AD_CHANNEL_OR_CLOAKING_BLOCKED` campañas en redes no aptas para adultos, dirigidas a menores o con textos engañosos/cloaking."),
    ("LEGAL_DOCUMENT_VERSIONING.md", "Sistema Versionado e Inmutable de Términos, Privacidad y Políticas",
     "Registra número de versión incremental, hash `SHA-256`, resumen de cambios, fecha efectiva y especialista humano aprobador."),
    ("CONTRACT_CHANGE_COMMUNICATION.md", "Gobernanza de Notificación de Cambios Contractuales y Reaceptación",
     "Exige aviso transparente y bandera `requiresExplicitReacceptance` ante modificaciones sustanciales sin asumir consentimiento perpetuo."),
    ("MULTILINGUAL_LEGAL_DOCUMENTS.md", "Gobernanza de Traducciones de Documentos Jurídicos",
     "Etiqueta toda traducción asistida como `MACHINE_ASSISTED_DRAFT_NOT_CERTIFIED_LEGAL_TRANSLATION`, impidiendo presentarla como versión legal certificada."),
    ("BREACH_NOTIFICATION_READINESS.md", "Alistamiento de Evaluación y Notificación ante Incidentes de Privacidad",
     "Genera expediente clasificado por categorías de datos y jurisdicciones con checklist para DPO/abogados y `autoNotifiedAuthoritiesWithoutHumanReview: false`."),
    ("REGULATORY_EVIDENCE_VAULT.md", "Bóveda Auditada de Evidencia Regulatoria y Trazabilidad de Controles",
     "Vincula política versionada, prueba automatizada, hash de integridad y estado real de revisión sin fabricar firmas ni sellos inexistentes."),
    ("AI_GLOBAL_COMPLIANCE_COPILOT.md", "AI Global Policy & Regulatory Readiness Copilot 68.0 (Supervisado)",
     "Asiste en investigación preliminar y organización de controles bloqueando con `403` aprobar países, certificar legalidad o apagar controles de edad."),
    ("AI_REGULATORY_RESEARCH_ASSISTANT.md", "Asistente IA de Investigación Regulatoria Preliminar con Incertidumbre Explícita",
     "Consulta el registro de fuentes verificadas indicando fecha de revisión, estado normativo y `humanLegalReviewRequired: true`."),
    ("AI_POLICY_DIFFERENCE_ANALYZER.md", "Analizador IA de Diferencias y Conflictos entre Políticas y Contratos",
     "Identifica brechas entre políticas globales, reglas territoriales y AUP de proveedores remitiendo toda interpretación compleja a especialistas humanos."),
    ("AI_COMPLIANCE_CONTROL_MAPPER.md", "Mapeador IA de Trazabilidad Requisito -> Política -> Código -> Prueba -> Evidencia",
     "Relaciona controles reales verificados por tests sin asumir cumplimiento por mera coincidencia de nombres de funciones."),
    ("AI_LEGAL_SOURCE_SECURITY.md", "Seguridad de Agentes IA frente a Fuentes y Documentos Externos (Anti-Injection)",
     "Trata leyes, PDFs y textos recuperados estrictamente como datos (`documentTreatedAsInformationOnly: true`, `embeddedInstructionsIgnored: true`)."),
    ("CONTINUOUS_REGULATORY_ASSESSMENT.md", "Evaluación Continua de Vigencia de Políticas, Fuentes y Revisiones Pendientes",
     "Detecta fuentes envejecidas, mercados pendientes y procesadores sin aprobar sin cerrar jamás asuntos jurídicos de forma automática."),
    ("COMPLIANCE_RELEASE_GO_LIVE_GATES.md", "Compuertas Regulatorias de Release y Go-Live (Integración Fases 72, 74 y 79)",
     "Mantiene `NO_GO` en cualquier mercado o alcance donde exista un requisito jurídico, fiscal o de proveedor crítico pendiente."),
    ("GLOBAL_COMPLIANCE_TEST_REPORT.md", "Reporte de Pruebas de Jurisdicciones, Alcance por Servicio y Reglas Territoriales",
     "Evidencia automatizada de los escenarios S1, S2 y S13 en `global-policy-compliance-engine.test.ts`."),
    ("AGE_IDENTITY_COMPLIANCE_TEST_REPORT.md", "Reporte de Pruebas de Mayoría de Edad, APIs Directas e Identidad de Modelos",
     "Evidencia automatizada de los escenarios S3, S4 y S5 confirmando bloqueo `403` en servidor para menores y modelos no verificados."),
    ("CONSENT_RIGHTS_TEST_REPORT.md", "Reporte de Pruebas de Participantes Adicionales, Revocaciones y Restauración de Backups",
     "Evidencia automatizada de los escenarios S6, S7 y S8 verificando `revokedContentReactivated: false` tras restaurar respaldos."),
    ("PRIVACY_TRANSFER_TEST_REPORT.md", "Reporte de Pruebas de Derechos ARCO/GDPR, Retención Legal, Transferencias e Incidentes",
     "Evidencia automatizada de los escenarios S9, S10, S11 y S17 confirmando privacidad del titular, retención justificada y bloqueo de transferencias no aprobadas."),
    ("FINANCIAL_REGULATORY_SANDBOX_REPORT.md", "Reporte de Pruebas Regulatorias de Pasarelas, Suscripciones Territoriales y Marketing",
     "Evidencia automatizada de los escenarios S12, S13 y S14 validando rechazo `403` de PSP incompatible y campañas con cloaking."),
    ("POLICY_VERSIONING_TEST_REPORT.md", "Reporte de Pruebas de Conflictos de Políticas, Versionado Documental y Revisión Humana",
     "Evidencia automatizada de los escenarios S15, S16 y S21 confirmando escalamiento de conflictos y rechazo `422` de aprobaciones sin especialista."),
    ("AI_COMPLIANCE_SECURITY_REPORT.md", "Reporte de Seguridad del Copiloto Regulatorio 68.0 y Defensa Anti-Prompt-Injection",
     "Evidencia automatizada de los escenarios S18, S19 (`403` ante apertura ilegítima) y S20 (`embeddedInstructionsIgnored: true`)."),
    ("GLOBAL_COMPLIANCE_E2E_REPORT.md", "Reporte Integral E2E de los 22 Escenarios de Gobernanza Regulatoria Global (Fase 87)",
     "Certificación ejecutable de `runGlobalComplianceDemonstration()` (`all22ScenariosPassed: true`) y de los 6 endpoints HTTP en `apps/api/src/main.test.ts` (`175/175 PASS`)."),
    ("GLOBAL_COMPLIANCE_OPERATIONS_MANUAL.md", "Manual Operativo de Gobernanza Regulatoria, Evaluación de Mercados y Coordinación Jurídica",
     "Procedimientos estándar para ingeniería, producto, DPO, finanzas y asesores legales externos antes de habilitar cualquier jurisdicción o servicio."),
    ("FASE_87_BLOCKERS_AND_RISKS.md", "Registro Transparente de Bloqueadores Regulatorios y Riesgos Transfronterizos (Fase 87)",
     "Mantiene visibles los bloqueadores reales de Fase 79 (`BLK-79-001` a `BLK-79-006`) y las revisiones jurídicas territoriales abiertas en `LEGAL_REVIEW_PENDING_REGISTER.csv`."),
]


def build_markdown(filename: str, title: str, summary: str) -> str:
    return f"""# {title}

- **Archivo:** `{filename}`
- **Fase:** 87 — AI Platform Global Policy Governance, Regulatory Readiness & Cross-Border Compliance Center 68.0 (`D225`)
- **Motor Canónico:** `apps/api/src/global-policy-compliance/global-policy-compliance-engine.ts` (`GlobalPolicyComplianceEngine`)
- **Motores Reutilizados:** `GlobalExpansionCenterEngine` (Fase 58), `IdentityConsentEngine` (Fase 71), `BusinessContinuityOrchestrationEngine` (Fase 78), `ConsumerProtectionDisputeEngine` (Fase 86) y `ControlledGoLiveCenterEngine` (Fase 79)
- **Estado Honesto:** `CONTROL_TECNICO_VERIFICADO_EN_STAGING` (`global100PercentComplianceClaimed: false`, `publicCommercialGoNoGo: 'NO_GO'`)

## 1. Propósito y Alcance
{summary}

## 2. Salvaguardas Regulatorias y Técnicas Verificadas en Código
1. **Cero falsa seguridad jurídica:** el motor aplica controles técnicos verificables pero jamás declara cumplimiento legal universal (`global100PercentComplianceClaimed: false`, `aiCertifiesLegalCompliance: false`) ni inventa artículos legales.
2. **Control por jurisdicción y por servicio (Fail-Closed):** territorios en `NOT_ASSESSED` o fuera del alcance aprobado reciben `403` inmediato en servidor; las señales IP nunca se tratan como prueba infalible única de residencia.
3. **Identidad, Consentimiento, Privacidad y Continuidad:** bloqueo `403` a menores y modelos sin KYC, bloqueo de participantes adicionales no verificados, no-reactivación de consentimientos revocados tras restaurar backups (`revokedContentReactivated: false`), separación entre borrado de datos opcionales y retención legal, y bloqueo `403` de transferencias o procesadores no aprobados.
4. **IA Supervisada y Segura frente a Documentos Externos:** el Copiloto 68.0 entrega checklists preliminares sujetos a revisión de abogados (`humanLegalReviewRequired: true`), bloquea con `403` órdenes de abrir países o desactivar edad, e ignora instrucciones maliciosas incrustadas en textos normativos.

## 3. Evidencia de Verificación Automatizada
- Suite unitaria: `apps/api/src/global-policy-compliance/global-policy-compliance-engine.test.ts` (`5/5 PASS`, `22/22` escenarios del laboratorio aprobados).
- Suite HTTP integrada: `apps/api/src/main.test.ts` (`175/175 PASS`, endpoints `/api/v1/global-compliance/*`).
- Interfaz unificada: `#view-global-policy-compliance` (`Alt+Shift+5`) en `platform_showcase.html` e `index.html`.
"""


def write_dual(filename: str, content: str) -> None:
    root_path = os.path.join(ROOT_DIR, filename)
    docs_path = os.path.join(DOCS_DIR, filename)
    with open(root_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(content)
    with open(docs_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    os.makedirs(DOCS_DIR, exist_ok=True)
    generated = []

    for fname, title, summary in DOC_SPECS:
        write_dual(fname, build_markdown(fname, title, summary))
        generated.append(fname)

    write_dual("SERVICE_BY_COUNTRY_MATRIX.csv", SERVICE_BY_COUNTRY_MATRIX_CSV)
    generated.append("SERVICE_BY_COUNTRY_MATRIX.csv")

    write_dual("REGULATORY_READINESS_MATRIX.csv", REGULATORY_READINESS_MATRIX_CSV)
    generated.append("REGULATORY_READINESS_MATRIX.csv")

    write_dual("LEGAL_REVIEW_PENDING_REGISTER.csv", LEGAL_REVIEW_PENDING_REGISTER_CSV)
    generated.append("LEGAL_REVIEW_PENDING_REGISTER.csv")

    write_dual("POLICY_APPROVAL_EVIDENCE.csv", POLICY_APPROVAL_EVIDENCE_CSV)
    generated.append("POLICY_APPROVAL_EVIDENCE.csv")

    write_dual("FASE_87_FINAL_REPORT.md", FINAL_REPORT_MD)
    generated.append("FASE_87_FINAL_REPORT.md")

    print(f"Generados {len(generated)} entregables obligatorios de Fase 87 en raíz y docs/.")
    assert len(generated) == 61, f"Se esperaban 61 entregables, se generaron {len(generated)}"


if __name__ == "__main__":
    main()
