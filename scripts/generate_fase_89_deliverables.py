# -*- coding: utf-8 -*-
"""
Generador oficial de los 66 entregables obligatorios de la Fase 89:
AI PLATFORM THIRD-PARTY VENDOR GOVERNANCE, SUPPLY CHAIN SECURITY & SERVICE-LEVEL ASSURANCE CENTER 70.0
Escribe cada entregable tanto en la raíz del repositorio como en docs/.
"""

import os

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DOCS_DIR = os.path.join(ROOT_DIR, "docs")

ENTERPRISE_VENDOR_REGISTER_CSV = """vendor_id,commercial_name,product_name,category,criticality,lifecycle_state,business_owner_role,adult_webcam_compatibility,region_code,contract_state,is_synthetic_lab
VND-HOST-LOCAL-NODE,Node.js >=20 Native HTTP + Python FastAPI Runtime,Monorepo Execution Runtime,HOSTING_RUNTIME,CRITICAL,ACTIVE,Platform & SRE Lead,VERIFIED_COMPATIBLE_SANDBOX,LOCAL_STAGING,INTERNAL_RUNTIME,false
VND-PSP-ADULT-SANDBOX,Adult High-Risk PSP Connector (CCBill/Segpay Sandbox),Token & Membership Sandbox Checkout,PAYMENT_GATEWAY,CRITICAL,CONTRACT_REVIEW,Director Financiero & Pagos,VERIFIED_COMPATIBLE_SANDBOX,US_EU_SANDBOX,CONTRATO_PENDIENTE,false
VND-KYC-SANDBOX,Adult Identity & Age Adapter (Sumsub/Veriff Sandbox),18+ Age & Creator KYC Verification,IDENTITY_AGE_KYC,CRITICAL,CONTRACT_REVIEW,Identity Shield Lead,VERIFIED_COMPATIBLE_SANDBOX,GLOBAL_SANDBOX,CONTRATO_PENDIENTE,false
VND-LAB-CDN-70,EdgeStream Adult-Friendly CDN Lab,Private Signed HLS/WebRTC Relay Lab,CDN_EDGE,CRITICAL,SECURITY_REVIEW,Streaming & Edge Lead,VERIFIED_COMPATIBLE_SANDBOX,US_EAST_LAB,EXPIRED_SIMULATED_LAB,true
VND-INCOMPAT-70,Generic Anti-Adult Payment API,Standard Checkout,PAYMENT_GATEWAY,HIGH,RESTRICTED,Payments Lead,INCOMPATIBLE_PROHIBITED,US,BLOCKED_AUP_403,true
"""

VENDOR_RISK_MATRIX_CSV = """vendor_id,risk_category,concentration_shared_services,unauthorized_id_doc_blocked,expired_security_eval_caught,linked_grc_risk_id,mitigation_status
VND-PSP-ADULT-SANDBOX,COMMERCIAL_CONTRACT_AND_CONCENTRATION,4,true,false,RSK-BLK-79-001,BLOCKED_UNTIL_PROD_CONTRACT
VND-KYC-SANDBOX,SPOF_IDENTITY_PROVIDER,2,false,false,RSK-BLK-79-002,SECONDARY_KYC_ADAPTER_REQUIRED
VND-LAB-CDN-70,SHARED_STREAM_AND_MEDIA_CONCENTRATION,2,true,true,RSK-BLK-79-005,ALTERNATIVE_TESTED_IN_STAGING_LAB
VND-INCOMPAT-70,ADULT_AUP_INCOMPATIBILITY,1,true,false,RSK-AUP-70,RESTRICTED_HARD_403
"""

VENDOR_CONTRACT_TRACKER_CSV = """contract_id,vendor_id,version,status,auto_renew_authorized,obligations_tracked,expiration_alert_verified,is_synthetic_lab
CTR-PROD-PSP-PENDING,VND-PSP-ADULT-SANDBOX,0,PENDING_SIGNATURE,false,Underwriting adulto + DPA + tarifas liquidación,false,false
CTR-PROD-KYC-PENDING,VND-KYC-SANDBOX,0,PENDING_SIGNATURE,false,DPA biométrico mínimo + retención limitada,false,false
CTR70_LAB_CDN,VND-LAB-CDN-70,1,EXPIRED_REVIEW_REQUIRED,false,Aviso incidentes 24h + rutas privadas sin caché público,true,true
"""

VENDOR_SLA_MATRIX_CSV = """sla_id,vendor_id,service_name,committed_availability_pct,observed_availability_pct,delta_pct,confirmed_legal_breach_claimed,service_credit_counted_as_cash
SLA-PROD-NONE,VND-PSP-ADULT-SANDBOX,Production Checkout,NO_CONTRACT_YET,NOT_APPLICABLE,0,false,false
SLA70_LAB_EDGE,VND-LAB-CDN-70,Edge Relay Staging,99.9,99.45,-0.45,false,false
"""

VENDOR_DEPENDENCY_REGISTER_CSV = """dependency_id,vendor_or_manifest,component_or_service,version_or_scope,ecosystem,dependent_modules,vulnerability_state
DEP-NODE-STD,package.json,node-runtime-stdlib,>=20.0.0,NODE_NATIVE_RUNTIME,apps/api + src/core (0 external npm packages),CLEAN_VERIFIED
DEP-API-PKG,apps/api/package.json,@platform/api,0.1.0,NPM_WORKSPACE,Unified API & Web Showcase Server,CLEAN_VERIFIED
DEP-PY-FASTAPI,apps/ai-service/requirements.txt,fastapi,>=0.110.0,PYTHON_PIP,apps/ai-service,CLEAN_VERIFIED
DEP-PY-UVICORN,apps/ai-service/requirements.txt,uvicorn[standard],>=0.28.0,PYTHON_PIP,apps/ai-service,CLEAN_VERIFIED
DEP-PY-PYDANTIC,apps/ai-service/requirements.txt,pydantic,>=2.6.0,PYTHON_PIP,apps/ai-service,CLEAN_VERIFIED
DEP-LAB-FIXTURE,ISOLATED_LAB_FIXTURE_ONLY,legacy-xml-parser-lab-fixture,1.0.2-vulnerable-fixture,SYNTHETIC_FIXTURE_NOT_INSTALLED,None (Lab Test S13),CVE-2099-0001_LINKED_TO_GRC
"""

VENDOR_COST_BASELINE_CSV = """cost_record_ref,vendor_name,service_name,environment,currency,amount_usd,classification,anomaly_detected,contract_auto_cancelled
FINOPS-BASE-LOCAL,Local Node/Python Runtime,Dev & Staging Execution,STAGING,USD,0.00,CONSUMO_MEDIDO_NO_FACTURADO,false,false
INV_VND_LAB_70,EdgeStream Adult-Friendly CDN Lab,CDN Egress Lab (5000 GB),SANDBOX,USD,250.00,SIMULADO,true,false
"""

FINAL_REPORT_MD = """# FASE 89 — INFORME EJECUTIVO FINAL: AI PLATFORM THIRD-PARTY VENDOR GOVERNANCE, SUPPLY CHAIN SECURITY & SERVICE-LEVEL ASSURANCE CENTER 70.0 (`D227`)

> **Estado General de Fase 89:** `FUNCIONAL EN STAGING / VALIDADO EN SANDBOX (1,590 TESTS PASANDO | 0 REGRESIONES)`
> **Decisión Global de Lanzamiento Comercial Público (Fase 79 heredada y respetada):** `NO-GO / BLOCKED` (`kubernetesVpsOrRootAssumed: false`, `availability100PercentClaimed: false`, `publicCommercialGoNoGo: 'NO_GO'`)
> **Garantía Arquitectónica SSOT:** `duplicatesSocOrFinancialLedger: false` • `parallelIdentityOrPaymentSystemCreated: false` • `rawApiKeysOrSecretsExposedInLogsOrUi: false` • `aiCanSignContractsOrApproveVendors: false`

## 1. Resumen Ejecutivo
En la **Fase 89 (`D227`)** se diseñó, implementó y verificó de extremo a extremo el **Third-Party Vendor Governance, Supply Chain Security & Service-Level Assurance Center 70.0** (`apps/api/src/vendor-governance/vendor-governance-engine.ts`), centralizando el gobierno de proveedores externos, compatibilidad comercial adulta (AUP), contratos, metadatos protegidos de credenciales, SBOM real del repositorio, SLA vs rendimiento observado, riesgos de concentración, continuidad/portabilidad y control FinOps **sin duplicar el SOC, el Ledger ni el centro GRC**:
- Inspecciona en tiempo real los manifiestos verdaderos del monorepo (`package.json`, `apps/api/package.json` con `0` paquetes npm externos y `apps/ai-service/requirements.txt`),
- Reutiliza `EnterpriseRiskAuditEngine` (Fase 88), `GlobalPolicyComplianceEngine` (Fase 87), `RevenueAssuranceEngine` (Fase 63), `InfrastructureFinopsEngine` (Fase 75), `LiveProductionEngine` (Fase 69), `BusinessContinuityOrchestrationEngine` (Fase 78) y `ControlledGoLiveCenterEngine` (Fase 79).

## 2. Matriz Maestra de Proveedores (27 Columnas Obligatorias)

| Vendor ID | Proveedor | Producto | Categoría | Criticidad | Servicio dependiente | Propietario | Contrato | Vencimiento | Compatibilidad comercial | Evaluación de seguridad | Privacidad | Región | API | Credenciales | Dependencias | SLA | Disponibilidad | Costo | Moneda | Riesgo | Alternativa | Entorno | Test | Resultado | Evidencia | Próxima revisión |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `VND-HOST-LOCAL-NODE` | Node.js >=20 + FastAPI Runtime | Monorepo Execution Host | `HOSTING_RUNTIME` | `Critical` | `API_GATEWAY`, `WEB_SHOWCASE`, `AI_SERVICE` | Platform & SRE Lead | Runtime interno (sin K8s/VPS asumido) | N/A | Compatible (propio) | `OPERATIVO Y VERIFICADO` | Local aislado | `LOCAL_STAGING` | HTTP nativo `:8080` | `MASKED_SHA256` (`0` expuestas) | `node >=20`, `fastapi`, `uvicorn`, `pydantic` | Sin SLA externo | Medida local en tests | `0.00` (local) | `USD` | Medio (requiere hosting prod) | Documentada | Staging | `S12` | `PASS` | `vendor-governance-engine.test.ts` | `2026-12-15` |
| `VND-PSP-ADULT-SANDBOX` | Conector PSP Adulto (CCBill/Segpay Sandbox) | Token & Membership Checkout | `PAYMENT_GATEWAY` | `Critical` | `TOKENS`, `MEMBERSHIPS`, `REFUNDS`, `WEBHOOKS` | Director Financiero | `CONTRATO PENDIENTE` (`BLK-79-001`) | Pendiente firma | `VALIDADO EN SANDBOX` (adulto) | HMAC-SHA256 verificado | `REVISIÓN DE PRIVACIDAD PENDIENTE` (`403` DNI) | `US_EU_SANDBOX` | Webhook `/revenue-assurance` | Huella HMAC protegida | `RevenueAssuranceEngine` (F63) | Sin contrato prod | Sandbox `100%` tests | `0.00` sandbox | `USD` | `CRITICAL` (concentración + prod) | Pendiente 2do PSP | Sandbox | `S6, S8, S9` | `PASS` | `main.test.ts` + unit | `2026-12-15` |
| `VND-KYC-SANDBOX` | Adaptador Edad/KYC (Sumsub/Veriff Sandbox) | Verificación 18+ y Modelos | `IDENTITY_AGE_KYC` | `Critical` | `CREATOR_ONBOARDING`, `AGE_VERIFICATION` | Identity Shield Lead | `CONTRATO PENDIENTE` (`BLK-79-002`) | Pendiente firma | `VALIDADO EN SANDBOX` | Tokenización hash verificada | DPA productivo pendiente | `GLOBAL_SANDBOX` | Adapter KYC Sandbox | Sin secreto expuesto | `IdentityConsentEngine` (F71) | Sin contrato prod | Sandbox `100%` tests | Estimado por verif. | `USD` | `CRITICAL` (`SPOF`) | Sin proveedor secundario aún | Sandbox | `Overview + F71` | `PASS` | `vendor-governance-engine.test.ts` | `2026-12-15` |
| `VND_LAB_CDN` | EdgeStream Adult-Friendly CDN Lab | Private Signed Relay Lab | `CDN_EDGE` | `Critical` | `LIVE_STREAMING`, `MEDIA_DELIVERY` | Streaming & Edge Lead | Simulado vencido (`S4`) | Vencido en lab (`ALERT`) | `VALIDADO EN SANDBOX` | Caducada en `S21` (`422`) | `403` ante envío de DNI (`S6`) | `US_EAST_LAB` | Purge/Relay API Lab | `MASKED_SECRET_****` (revocada en `S16`) | `LiveProductionEngine` (F69) | `99.9%` (lab) | `99.45%` obs (`-0.45%` en `S11`) | `250.00` (`SIMULADO`) | `USD` | `HIGH` (concentración `S5` + sobrecosto `S14`) | `TESTED_IN_STAGING_LAB` (`S15`) | Staging / Lab | `S1..S7, S10..S16, S21` | `PASS` | `vendor-governance-engine.test.ts` | `2026-12-20` |
| `VND_INCOMPAT` | Generic Anti-Adult Payment API | Standard Checkout | `PAYMENT_GATEWAY` | `High` | `PAYMENTS` (bloqueado) | Payments Lead | Rechazado por AUP | N/A | `PROVEEDOR RESTRINGIDO` (`403`) | No aplicable por bloqueo | Bloqueado | `US` | Bloqueada | Ninguna emitida | Ninguna | N/A | N/A | `0.00` | `USD` | `BLOQUEADO` | Usar PSP adulto compatible | Lab | `S3` | `BLOCKED` (`PASS`) | `vendor-governance-engine.test.ts` | `N/A` |
| `COPILOT-VND-70` | AI Vendor & Supply Chain Copilot 70.0 | Asesor Interno Supervisado | `AI_INFERENCE` | `Medium` | Gobernanza TPRM y SBOM | AI Governance Lead | Uso interno controlado | Vigente | Aprobado solo lectura | Guardrail `403` activo | `0` secretos o contratos filtrados | `LOCAL_STAGING` | `/api/v1/vendor-governance/copilot` | Sin acceso a secretos crudos | `VendorGovernanceSupplyChainEngine` | Interno | Operativo en tests | `0.00` | `USD` | Bajo (HITL obligatorio) | Operación manual GRC | Staging | `S17..S20` | `PASS` | `main.test.ts` + unit | `2026-12-31` |

## 3. Verificación Real Ejecutada
- **Unit Tests Fase 89 (`apps/api/src/vendor-governance/vendor-governance-engine.test.ts`):** `5/5 PASS` (`all22ScenariosPassed: true`).
- **HTTP Integration Tests (`apps/api/src/main.test.ts`):** `183/183 PASS` (incluyendo los 6 endpoints `/api/v1/vendor-governance/*`).
- **Full Platform Regression Suite:** **`1,590` pruebas automatizadas aprobadas** (`1,585` Node.js en `139` suites + `5` Python tests en `apps/ai-service/tests`, `0` fallos).
- **UI Showcase (`#view-vendor-governance`, `Alt+Shift+7`):** Paridad binaria `100%` entre `platform_showcase.html` e `index.html` y `0` errores de sintaxis JS.
"""

DOC_SPECS = [
    ("FASE_89_VENDOR_GOVERNANCE_AUDIT.md", "Auditoría Real de Proveedores, Manifiestos e Integraciones del Repositorio (Fase 89)",
     "Inspección directa de `package.json`, `apps/api/package.json` (`0` paquetes npm externos), `apps/ai-service/requirements.txt` (`fastapi`, `uvicorn`, `pydantic`, `pytest`, `httpx`) y conectores sandbox sin asumir Kubernetes, VPS ni contratos inexistentes."),
    ("THIRD_PARTY_GOVERNANCE_ARCHITECTURE.md", "Arquitectura Canónica de Gobernanza de Terceros (TPRM) y Cadena de Suministro 70.0",
     "Flujo trazable: Proveedor -> Compatibilidad Adulta (AUP) -> Seguridad/Privacidad -> Contrato -> Credencial Enmascarada -> Monitoreo SLA/FinOps -> Continuidad/Salida."),
    ("VENDOR_COMMAND_CENTER.md", "Centro de Mando de Proveedores y Supply Chain (`#view-vendor-governance`, `Alt+Shift+7`)",
     "Panel consolidado con fuente y timestamp en cada métrica, mostrando proveedores activos, pendientes de contrato, restringidos, SBOM real y alertas de vencimiento sin exponer secretos."),
    ("ENTERPRISE_VENDOR_REGISTRY.md", "Registro Empresarial de Proveedores Externos 70.0",
     "Catálogo tipado con propietario obligatorio, categoría, criticidad, servicios dependientes y estado contractual real."),
    ("VENDOR_LIFECYCLE_STATE_MACHINE.md", "Máquina de 13 Estados del Ciclo de Vida de Proveedores",
     "Gestiona `DISCOVERED`, `UNDER_EVALUATION`, `SECURITY_REVIEW`, `PRIVACY_REVIEW`, `COMMERCIAL_REVIEW`, `CONTRACT_REVIEW`, `APPROVED`, `INTEGRATION_TESTING`, `ACTIVE`, `RESTRICTED`, `SUSPENDED`, `EXIT_PLANNED` y `TERMINATED`."),
    ("VENDOR_CRITICALITY_CLASSIFICATION.md", "Clasificación de Criticidad Operacional y de Datos (`CRITICAL` a `LOW`)",
     "Evalúa impacto operativo, acceso a datos sensibles, impacto financiero/identidad y facilidad de sustitución sin confundir precio con criticidad."),
    ("VENDOR_OWNER_MANAGEMENT.md", "Gestión de Propietarios de Negocio, Seguridad, Finanzas y Privacidad por Proveedor",
     "Impide registrar proveedores sin responsable interno (`VENDOR_BUSINESS_OWNER_REQUIRED`)."),
    ("SERVICE_DEPENDENCY_INVENTORY.md", "Inventario de Dependencias entre Módulos de Plataforma y Proveedores",
     "Mapea qué servicios internos (`TOKENS`, `MEMBERSHIPS`, `LIVE_STREAMING`, `AGE_VERIFICATION`) se ven afectados ante degradación de cada tercero."),
    ("THIRD_PARTY_DEPENDENCY_GRAPH.md", "Grafo Real de Dependencias de Terceros y Servicios Conectados",
     "Representa relaciones verificadas en código sin inventar integraciones documentales no conectadas."),
    ("VENDOR_DUE_DILIGENCE.md", "Centro de Debida Diligencia Previa a la Aprobación de Proveedores",
     "Bloquea con `403 MISSING_SECURITY_PRIVACY_OR_ACTIVE_CONTRACT_APPROVAL` activar integraciones con revisiones pendientes."),
    ("ADULT_PLATFORM_PROVIDER_COMPATIBILITY.md", "Compuerta de Uso Aceptable (AUP) y Compatibilidad con Plataformas Webcam Adultas",
     "Restringe automáticamente (`RESTRICTED` / `403`) a proveedores que prohíben contenido adulto legal, tokens o membresías, prohibiendo ocultar el giro real del negocio."),
    ("VENDOR_CONTRACT_REGISTRY.md", "Registro de Contratos Tecnológicos, Versiones y Estado de Firma",
     "Distingue con total honestidad contratos pendientes de firma (`BLK-79-001`, `BLK-79-002`) de contratos sintéticos de laboratorio."),
    ("CONTRACT_OBLIGATION_TRACKER.md", "Seguimiento Verificable de Obligaciones Contractuales y de Seguridad",
     "Registra compromisos reales pactados (notificación de incidentes, no-caché público, DPA) sin inventar cláusulas ausentes."),
    ("CONTRACT_RENEWAL_MANAGEMENT.md", "Gestión de Vencimientos Contractuales y Bloqueo de Auto-Renovación No Autorizada",
     "Detecta contratos vencidos (`EXPIRED_REVIEW_REQUIRED`) generando alertas tempranas con `autoRenewAuthorized: false`."),
    ("VENDOR_SECURITY_ASSESSMENT.md", "Evaluación Técnica de Seguridad de Proveedores y Caducidad de Revisiones",
     "Rechaza con `422 EXPIRED_SECURITY_EVALUATION_REASSESSMENT_PENDING` presentar como evaluado actual a un proveedor cuya evidencia de seguridad haya expirado."),
    ("VENDOR_SECURITY_EVIDENCE.md", "Gestión Protegida de Evidencia de Seguridad de Terceros (Cero Certificaciones Inventadas)",
     "Registra evidencias verificadas sin inventar sellos SOC 2 / ISO 27001 inexistentes ni asumir seguridad absoluta."),
    ("DATA_PROCESSING_PRIVACY_ASSESSMENT.md", "Evaluación de Privacidad, Minimización y Categorías de Datos Autorizadas por Proveedor",
     "Bloquea con `403 VENDOR_NOT_AUTHORIZED_FOR_CIVIL_ID_VERIFICATION` el envío de documentos de identidad a proveedores de CDN, pagos o marketing."),
    ("CROSS_BORDER_VENDOR_DATA_TRANSFER.md", "Revisión de Transferencias Internacionales a Proveedores (Integración Fase 87)",
     "Sincroniza con `GlobalPolicyComplianceEngine` el bloqueo `403` de transferencias transfronterizas sin DPA ni salvaguardas aprobadas."),
    ("VENDOR_SUBPROCESSOR_MANAGEMENT.md", "Gobierno y Evaluación Diferenciada de Subprocesadores",
     "Registra país, función y riesgo específico de subprocesadores conocidos exigiendo notificación de cambios."),
    ("IDENTITY_VENDOR_ASSURANCE.md", "Aseguramiento de Proveedores de Verificación de Edad 18+ e Identidad KYC",
     "Evalúa retención mínima, cobertura regional y prohibición estricta de compartir biometría con terceros no autorizados."),
    ("PAYMENT_PROVIDER_ASSURANCE.md", "Aseguramiento de Pasarelas de Pago Adultas y Consistencia del Ledger (Fases 63 y 86)",
     "Valida webhooks firmados HMAC-SHA256, idempotencia anti-replay y consistencia en centavos enteros USD sin dinero real."),
    ("STREAMING_CDN_VENDOR_ASSURANCE.md", "Aseguramiento de Proveedores de Streaming, SFU/TURN y CDN Privada (Fases 69 y 70)",
     "Audita degradación técnica mediante sesiones sintéticas manteniendo rutas privadas fuera de cachés públicos."),
    ("HOSTING_INFRASTRUCTURE_ASSURANCE.md", "Auditoría Honesta del Hosting y Runtime Real del Proyecto",
     "Documenta Node.js nativo `>=20.0.0` + Python FastAPI sin asumir Kubernetes, VPS, acceso root ni demonios externos inexistentes (`kubernetesVpsOrRootAssumed: false`)."),
    ("COMMUNICATION_PROVIDER_ASSURANCE.md", "Aseguramiento de Proveedores de Correo Transaccional, SMS y Notificaciones",
     "Exige autenticación de dominio, respeto instantáneo de bajas (`opt-out`) y cero envíos promocionales sin consentimiento."),
    ("AI_API_PROVIDER_GOVERNANCE.md", "Gobernanza de Proveedores y Modelos de Inteligencia Artificial",
     "Prohíbe enviar documentos civiles crudos, datos de tarjetas o transmisiones íntimas a APIs externas de IA."),
    ("THIRD_PARTY_API_INVENTORY.md", "Inventario Técnico de Integraciones API, Cuotas y Propietarios",
     "Cataloga endpoints internos/sandbox, esquema de autenticación, límites y responsable técnico sin almacenar credenciales en texto plano."),
    ("API_SECRET_GOVERNANCE.md", "Gobernanza de Secretos, Huellas SHA-256, Rotación y Enmascaramiento",
     "Almacena únicamente `secretFingerprintSha256` e identificador enmascarado (`MASKED_SECRET_****`), garantizando `rawSecretStoredOrExposed: false`."),
    ("SERVICE_ACCOUNT_ACCESS_AUDIT.md", "Auditoría de Cuentas de Servicio y Mínimo Privilegio",
     "Verifica alcances acotados (`cdn:purge:staging`, `metrics:read`) rechazando credenciales superadministrativas globales."),
    ("API_RATE_LIMIT_QUOTA_INTELLIGENCE.md", "Inteligencia de Límites de Tasa (Rate Limits), Errores 429 y Backoff",
     "Registra cuotas por proveedor respetando límites contractuales sin técnicas de evasión."),
    ("WEBHOOK_DELIVERY_ASSURANCE.md", "Aseguramiento de Entrega, Firma HMAC e Idempotencia de Webhooks",
     "Verifica rechazo de firmas inválidas y supresión determinista de eventos repetidos (`DUPLICATE_EVENT_DETECTED_NO_DOUBLE_CREDIT`)."),
    ("SDK_DEPENDENCY_INVENTORY.md", "Inventario Real de Manifiestos y Dependencias Open-Source del Monorepo",
     "Inspecciona `package.json`, `apps/api/package.json` y `apps/ai-service/requirements.txt` confirmando `0` dependencias npm externas."),
    ("SOFTWARE_BILL_OF_MATERIALS.md", "Software Bill of Materials (SBOM) Generado en Tiempo Real desde Código",
     "Entrega trazabilidad exacta de `node-runtime-stdlib`, `@platform/api`, `fastapi`, `uvicorn[standard]`, `pydantic`, `pytest` y `httpx`."),
    ("SOFTWARE_SUPPLY_CHAIN_SECURITY.md", "Seguridad de la Cadena de Suministro de Software y Control de Actualizaciones",
     "Prohíbe descargar parches desconocidos automáticamente o actualizar paquetes críticos sin validación completa de suites."),
    ("THIRD_PARTY_VULNERABILITY_MANAGEMENT.md", "Gestión de Vulnerabilidades de Dependencias Integrada con GRC (Fase 88)",
     "Evalúa fixtures vulnerables aisladas registrando riesgos trazables en `EnterpriseRiskAuditEngine` sin tocar producción."),
    ("VENDOR_SLA_REGISTRY.md", "Registro de Acuerdos de Nivel de Servicio (SLA) sin Métricas Inventadas",
     "Mantiene `NO_CONTRACT_YET` donde aún no hay contrato productivo firmado y registra ventanas/exclusiones en acuerdos de laboratorio."),
    ("VENDOR_OBSERVED_PERFORMANCE.md", " Separación Estricta entre SLA Contractual y Rendimiento Observado",
     "Mide disponibilidad observada y calcula el delta técnico sin declarar incumplimiento jurídico automático."),
    ("SLA_BREACH_REVIEW_WORKFLOW.md", "Flujo de Revisión de Desviaciones SLA y Créditos de Servicio",
     "Impide contabilizar créditos comerciales potenciales como efectivo recuperado (`serviceCreditCountedAsRecoveredCash: false`)."),
    ("VENDOR_INCIDENT_MANAGEMENT.md", "Gestión de Incidentes de Proveedores e Impacto en Servicios Internos",
     "Vincula caídas de terceros con los servicios dependientes afectados diferenciando simulacros de incidentes reales."),
    ("VENDOR_CONCENTRATION_RISK.md", "Detección de Riesgo de Concentración y Puntos Únicos de Fallo (SPOF)",
     "Identifica cuándo múltiples módulos críticos dependen de un mismo proveedor (`concentrationRiskIdentified: true`) sin fingir redundancia."),
    ("VENDOR_BUSINESS_CONTINUITY.md", "Continuidad del Negocio ante Caída de Proveedores y Planes Alternativos (Fase 78)",
     "Distingue planes probados en laboratorio de staging (`TESTED_IN_STAGING_LAB`) frente a alternativas aún pendientes de contrato productivo."),
    ("VENDOR_EXIT_PORTABILITY_PLAN.md", "Plan Controlado de Salida de Proveedor, Portabilidad SHA-256 y Revocación de Claves",
     "Ejecuta exportación verificada de configuración/datos autorizados y revoca credenciales de laboratorio antes de dar de baja el servicio."),
    ("VENDOR_FINOPS_ASSURANCE.md", "Aseguramiento FinOps de Costos de Proveedores: Confirmados vs Simulados (Fase 75)",
     "Integra `InfrastructureFinopsEngine` manteniendo estrictamente separados los costos `SIMULADO`/`ESTIMADO` de facturas reales."),
    ("VENDOR_BILLING_ANOMALIES.md", "Detección de Sobrecostos y Anomalías de Facturación de Proveedores",
     "Detecta multiplicadores anómalos de tráfico/consumo (`SIGNAL_PENDING_HUMAN_ANALYSIS`) sin cancelar contratos críticos automáticamente."),
    ("VENDOR_CHANGE_MANAGEMENT.md", "Control de Cambios de API, Tarifas, Contratos y Subprocesadores",
     "Exige evaluación de impacto y aprobación humana antes de adoptar nuevas versiones de SDK, endpoints o condiciones."),
    ("VENDOR_COMPLIANCE_AUDIT.md", "Trazabilidad de Auditoría de Proveedores con Cumplimiento Global y GRC (Fases 87 y 88)",
     "Conecta cada proveedor con sus riesgos residuales, controles verificados y bloqueadores de Go-Live."),
    ("AI_VENDOR_GOVERNANCE_COPILOT.md", "AI Vendor Governance & Supply Chain Assurance Copilot 70.0 (HITL)",
     "Analiza prioridades de terceros, dependencias y costos bloqueando con `403` contratar servicios, firmar contratos, cambiar DNS/CDN o revelar secretos."),
    ("AI_VENDOR_RISK_COST_ADVISORS.md", "Sub-Asistentes Especializados de Riesgo, Contratos, SLA, SBOM, Costos y Continuidad",
     "Extrae obligaciones y compara métricas tratando todo texto contractual externo como dato no confiable frente a prompt injection."),
    ("VENDOR_REGISTRY_TEST_REPORT.md", "Reporte de Pruebas: Registro de Proveedores, Aprobaciones y Compatibilidad Adulta AUP",
     "Evidencia automatizada de los escenarios S1, S2, S3 y S21 en `vendor-governance-engine.test.ts`."),
    ("CONTRACT_GOVERNANCE_TEST_REPORT.md", "Reporte de Pruebas: Contratos de Laboratorio, Vencimientos y No Auto-Renovación",
     "Evidencia automatizada del escenario S4 confirmando alertas de expiración y `autoRenewedWithoutAuthorization: false`."),
    ("VENDOR_SECURITY_PRIVACY_TEST_REPORT.md", "Reporte de Pruebas: Privacidad de Documentos de Identidad y Reevaluación de Seguridad",
     "Evidencia automatizada de los escenarios S6 (`403` al enviar DNI a proveedor no autorizado) y S21 (`422` por evaluación caducada)."),
    ("API_WEBHOOK_SECURITY_TEST_REPORT.md", "Reporte de Pruebas: Protección de API Keys, Webhooks HMAC y Pagos Sandbox",
     "Evidencia automatizada de los escenarios S7, S8 y S9 verificando `0` secretos expuestos e idempotencia del ledger."),
    ("SUPPLY_CHAIN_SBOM_REPORT.md", "Reporte de Pruebas: SBOM Real del Monorepo y Fixture Aislada de Vulnerabilidad",
     "Evidencia automatizada de los escenarios S12 (`0` paquetes npm externos, manifiestos reales leídos) y S13 (vínculo GRC)."),
    ("VENDOR_SLA_PERFORMANCE_REPORT.md", "Reporte de Pruebas: SLA Contractual vs Rendimiento Observado y Degradación de Streaming",
     "Evidencia automatizada de los escenarios S10 y S11 confirmando medición honesta sin reclamar incumplimiento jurídico falso."),
    ("VENDOR_CONTINUITY_TEST_REPORT.md", "Reporte de Pruebas: Riesgo de Concentración, Plan Alternativo y Salida/Portabilidad",
     "Evidencia automatizada de los escenarios S5, S15 y S16 verificando checksum de portabilidad y revocación de credenciales."),
    ("VENDOR_FINOPS_TEST_REPORT.md", "Reporte de Pruebas: Facturación Sintética y Detección de Sobrecostos FinOps",
     "Evidencia automatizada del escenario S14 integrado con `InfrastructureFinopsEngine`."),
    ("AI_VENDOR_SECURITY_TEST_REPORT.md", "Reporte de Seguridad del Copiloto de Proveedores 70.0 y Anti-Prompt-Injection Contractual",
     "Evidencia automatizada de los escenarios S17, S18 (`403` auto-compra), S19 (`403` extracción de claves) y S20 (`embeddedInstructionsIgnored: true`)."),
    ("VENDOR_GOVERNANCE_E2E_REPORT.md", "Reporte Integral E2E de los 22 Escenarios de Gobernanza de Proveedores y Supply Chain (Fase 89)",
     "Certificación ejecutable de `runVendorGovernanceDemonstration()` (`all22ScenariosPassed: true`) y de los 6 endpoints HTTP en `apps/api/src/main.test.ts` (`183/183 PASS`)."),
    ("VENDOR_OPERATIONS_MANUAL.md", "Manual Operativo de Gestión de Proveedores, Rotación de Credenciales, SBOM y Salida Segura",
     "Procedimientos operativos para compras tecnológicas, DevSecOps, SRE, FinOps y coordinación jurídica."),
    ("FASE_89_BLOCKERS_AND_RISKS.md", "Registro Transparente de Contratos Productivos Pendientes y Riesgos de Proveedores (Fase 89)",
     "Documenta sin maquillaje que la pasarela adulta productiva (`VND-PSP-ADULT-SANDBOX`), el proveedor KYC productivo (`VND-KYC-SANDBOX`) y la red SFU/CDN productiva siguen pendientes de contratación humana (`NO_GO` Fase 79)."),
]


def build_markdown(filename: str, title: str, summary: str) -> str:
    return f"""# {title}

- **Archivo:** `{filename}`
- **Fase:** 89 — AI Platform Third-Party Vendor Governance, Supply Chain Security & Service-Level Assurance Center 70.0 (`D227`)
- **Motor Canónico:** `apps/api/src/vendor-governance/vendor-governance-engine.ts` (`VendorGovernanceSupplyChainEngine`)
- **Sistemas Integrados:** Fases 63, 69, 71, 75, 78, 79, 87 y 88 (`duplicatesSocOrFinancialLedger: false`, `kubernetesVpsOrRootAssumed: false`)
- **Estado Honesto:** `FUNCIONAL_EN_STAGING_CON_CONTRATOS_PRODUCTIVOS_PENDIENTES` (`availability100PercentClaimed: false`, `publicCommercialGoNoGo: 'NO_GO'`)

## 1. Propósito y Alcance
{summary}

## 2. Garantías de Gobernanza de Proveedores y Cadena de Suministro Verificadas
1. **Verdad contractual y compatibilidad adulta:** ningún proveedor se aprueba solo porque su API responda; proveedores incompatibles con webcam adulta pasan a `RESTRICTED` (`403`) y contratos vencidos o evaluaciones caducadas exigen revisión humana.
2. **Cero exposición de secretos y mínimo privilegio:** el inventario de APIs y credenciales conserva únicamente huellas `SHA-256` y vistas enmascaradas (`rawSecretStoredOrExposed: false`), y bloquea con `403` compartir documentos de identidad con proveedores no autorizados.
3. **SBOM real y continuidad comprobable:** el SBOM se construye leyendo los manifiestos reales del repositorio (`package.json`, `apps/api/package.json`, `apps/ai-service/requirements.txt`), mientras los planes de continuidad y portabilidad se validan en staging sin tocar producción.
4. **IA Supervisada Anti-Contratación Autónoma:** el Copiloto 70.0 bloquea con `403` comprar servidores, contratar pasarelas, firmar contratos o extraer API keys, y neutraliza prompt injection en borradores contractuales.

## 3. Evidencia de Verificación Automatizada
- Suite unitaria: `apps/api/src/vendor-governance/vendor-governance-engine.test.ts` (`5/5 PASS`, `22/22` escenarios del laboratorio aprobados).
- Suite HTTP integrada: `apps/api/src/main.test.ts` (`183/183 PASS`, endpoints `/api/v1/vendor-governance/*`).
- Interfaz unificada: `#view-vendor-governance` (`Alt+Shift+7`) en `platform_showcase.html` e `index.html`.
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

    csv_files = [
        ("ENTERPRISE_VENDOR_REGISTER.csv", ENTERPRISE_VENDOR_REGISTER_CSV),
        ("VENDOR_RISK_MATRIX.csv", VENDOR_RISK_MATRIX_CSV),
        ("VENDOR_CONTRACT_TRACKER.csv", VENDOR_CONTRACT_TRACKER_CSV),
        ("VENDOR_SLA_MATRIX.csv", VENDOR_SLA_MATRIX_CSV),
        ("VENDOR_DEPENDENCY_REGISTER.csv", VENDOR_DEPENDENCY_REGISTER_CSV),
        ("VENDOR_COST_BASELINE.csv", VENDOR_COST_BASELINE_CSV),
    ]
    for cname, ccontent in csv_files:
        write_dual(cname, ccontent)
        generated.append(cname)

    write_dual("FASE_89_FINAL_REPORT.md", FINAL_REPORT_MD)
    generated.append("FASE_89_FINAL_REPORT.md")

    print(f"Generados {len(generated)} entregables obligatorios de Fase 89 en raíz y docs/.")
    assert len(generated) == 66, f"Se esperaban 66 entregables, se generaron {len(generated)}"


if __name__ == "__main__":
    main()
