# 13 — Correcciones Realizadas (PROMPT 24)

1. **Corrección del widget VIP (`platform_showcase.html` e `index.html`):**
   - Reemplazado `750 TEST` por `750 Tokens` en `#vip-info-last-tokens` y `applyVipReloadTier`.
   - Ocultado el bloque `Probar Recarga Válida y Cambio Automático de Color` y `⏱️ Simular Vencimiento 30d` dentro de `#admin-only-vip-simulator` (`class="hidden"`), visible únicamente para `ADMIN`/`SUPER_ADMIN` en `syncAuthSessionUI`.
   - Conservada la vista comercial legítima de `Mi estado VIP` y el control de privacidad de insignia VIP.
2. **Servicio de Seguridad Operativa (`apps/api/src/trust-safety/operational-safety-service.ts`):**
   - Implementados reportes privados, bloqueos/silencios en backend, detección de anomalías sin sesgo por IP y bitácora administrativa inmutable.
