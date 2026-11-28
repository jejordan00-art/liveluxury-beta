# Auditoría Real de Proveedores, Manifiestos e Integraciones del Repositorio (Fase 89)

- **Archivo:** `FASE_89_VENDOR_GOVERNANCE_AUDIT.md`
- **Fase:** 89 — AI Platform Third-Party Vendor Governance, Supply Chain Security & Service-Level Assurance Center 70.0 (`D227`)
- **Motor Canónico:** `apps/api/src/vendor-governance/vendor-governance-engine.ts` (`VendorGovernanceSupplyChainEngine`)
- **Sistemas Integrados:** Fases 63, 69, 71, 75, 78, 79, 87 y 88 (`duplicatesSocOrFinancialLedger: false`, `kubernetesVpsOrRootAssumed: false`)
- **Estado Honesto:** `FUNCIONAL_EN_STAGING_CON_CONTRATOS_PRODUCTIVOS_PENDIENTES` (`availability100PercentClaimed: false`, `publicCommercialGoNoGo: 'NO_GO'`)

## 1. Propósito y Alcance
Inspección directa de `package.json`, `apps/api/package.json` (`0` paquetes npm externos), `apps/ai-service/requirements.txt` (`fastapi`, `uvicorn`, `pydantic`, `pytest`, `httpx`) y conectores sandbox sin asumir Kubernetes, VPS ni contratos inexistentes.

## 2. Garantías de Gobernanza de Proveedores y Cadena de Suministro Verificadas
1. **Verdad contractual y compatibilidad adulta:** ningún proveedor se aprueba solo porque su API responda; proveedores incompatibles con webcam adulta pasan a `RESTRICTED` (`403`) y contratos vencidos o evaluaciones caducadas exigen revisión humana.
2. **Cero exposición de secretos y mínimo privilegio:** el inventario de APIs y credenciales conserva únicamente huellas `SHA-256` y vistas enmascaradas (`rawSecretStoredOrExposed: false`), y bloquea con `403` compartir documentos de identidad con proveedores no autorizados.
3. **SBOM real y continuidad comprobable:** el SBOM se construye leyendo los manifiestos reales del repositorio (`package.json`, `apps/api/package.json`, `apps/ai-service/requirements.txt`), mientras los planes de continuidad y portabilidad se validan en staging sin tocar producción.
4. **IA Supervisada Anti-Contratación Autónoma:** el Copiloto 70.0 bloquea con `403` comprar servidores, contratar pasarelas, firmar contratos o extraer API keys, y neutraliza prompt injection en borradores contractuales.

## 3. Evidencia de Verificación Automatizada
- Suite unitaria: `apps/api/src/vendor-governance/vendor-governance-engine.test.ts` (`5/5 PASS`, `22/22` escenarios del laboratorio aprobados).
- Suite HTTP integrada: `apps/api/src/main.test.ts` (`183/183 PASS`, endpoints `/api/v1/vendor-governance/*`).
- Interfaz unificada: `#view-vendor-governance` (`Alt+Shift+7`) en `platform_showcase.html` e `index.html`.
