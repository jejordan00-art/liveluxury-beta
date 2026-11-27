# Arquitectura Canónica de Protección Financiera al Consumidor 67.0

- **Archivo:** `CONSUMER_PROTECTION_ARCHITECTURE.md`
- **Fase:** 86 — AI Platform Consumer Protection, Subscription Transparency & Payment Dispute Resolution Center 67.0 (`D224`)
- **Motor Canónico:** `apps/api/src/consumer-protection/consumer-protection-engine.ts` (`ConsumerProtectionDisputeEngine`)
- **Fuentes Financieras Reutilizadas:** `RevenueAssuranceEngine` (Fase 63), `CreatorFanCrmLoyaltyEngine` (Fase 85), `CreatorSuccessIntelligenceEngine` (Fase 83) y `ControlledGoLiveCenterEngine` (Fase 79)
- **Entorno Verificado:** `SANDBOX_STAGING_ONLY` (`realMoneyExecutedInTests: false`, `publicCommercialGoNoGo: 'NO_GO'`)

## 1. Propósito y Alcance
Flujo trazable de extremo a extremo: elegibilidad 18+ -> divulgación transparente -> confirmación explícita -> proveedor compatible -> webhook HMAC verificado -> ledger inmutable -> entrega de tokens/membresía -> comprobante -> soporte/conciliación/disputa.

## 2. Controles Obligatorios Verificados en Código
1. **Unicidad del Ledger y Servicios Canónicos:** `replacesCanonicalLedger: false`, `secondLedgerCreated: false`, `secondTokenEngineCreated: false` y `secondSubscriptionEngineCreated: false`.
2. **Claridad Precontractual y Anti-Dark-Patterns:** precio total, moneda e impuestos configurados visibles antes de pagar (`chargedOnPreview: false`), cancelación pre-pago con `$0` cargos y rechazo `422` de planes con cancelación oculta.
3. **Trazabilidad de Reembolsos, Contracargos y Ganancias:** ningún reembolso se declara `COMPLETED` sin confirmación del proveedor; los reembolsos crean asientos compensatorios sin borrar la compra original; los contracargos filtran datos íntimos/civiles sin asumir fraude automático; las ganancias ya liquidadas de modelos permanecen protegidas.
4. **IA Supervisada e Inmune a Manipulación:** el Copiloto 67.0 opera en solo lectura (`balancesMutated: false`), rechaza con `403` solicitudes de alterar saldos o borrar asientos, y neutraliza ataques de prompt injection en reclamaciones.

## 3. Evidencia de Verificación Automatizada
- Suite unitaria: `apps/api/src/consumer-protection/consumer-protection-engine.test.ts` (`5/5 PASS`, `22/22` escenarios del laboratorio aprobados).
- Suite HTTP integrada: `apps/api/src/main.test.ts` (`171/171 PASS`, endpoints `/api/v1/consumer-protection/*`).
- Interfaz unificada: `#view-consumer-protection` (`Alt+Shift+4`) en `platform_showcase.html` e `index.html`.
