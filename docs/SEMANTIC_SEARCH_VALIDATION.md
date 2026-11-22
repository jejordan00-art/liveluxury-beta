# Semantic Code Search Validation Report 32.0

## 1. Consultas Clave Validadas
El motor de búsqueda semántica responde consultas en lenguaje natural vinculándolas a archivos, funciones y líneas reales del repositorio:

| Pregunta del Ingeniero | Archivo Localizado | Función | Líneas | Estado |
|---|---|---|---|---|
| ¿Dónde se valida la edad de un modelo? | `apps/api/src/compliance/compliance-engine.ts` | `verifyAgeConsent` | L45-L98 | OPERATIVO |
| ¿Qué servicio controla el inicio de transmisión? | `apps/api/src/streaming/streaming-engine.ts` | `startStreamSession` | L62-L130 | OPERATIVO |
| ¿Dónde se calculan las comisiones de modelos? | `apps/api/src/ledger/ledger-engine.ts` | `executeTransaction` | L85-L160 | OPERATIVO |
| ¿Dónde se gestionan los webhooks de pagos? | `apps/api/src/global-payments/global-payments-engine.ts` | `handleWebhook` | L180-L240 | OPERATIVO |
| ¿Qué módulo controla los permisos de agencias? | `apps/api/src/agency-talent/agency-talent-engine.ts` | `manageContractAgreement` | L75-L140 | OPERATIVO |
| ¿Qué componentes renderizan el chat de sala? | `platform_showcase.html` / `index.html` | `sendChatMessageUI` | L3420-L3490 | OPERATIVO |
| ¿Dónde se almacenan los archivos privados PPV? | `apps/api/src/media/media-vault-engine.ts` | `encryptMediaAsset` | L50-L115 | OPERATIVO |
