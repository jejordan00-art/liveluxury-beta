# 02. Hallazgos Priorizados (P0–P3)

| ID | Prioridad | Severidad | Estado inicial | Estado actual | Observación |
| --- | --- | --- | --- | --- | --- |
| `SEC-02` | `P0` | `CRITICAL` | `VERIFIED` | `VERIFIED` | Preservado sin cambios (`auth-http-security.test.ts` `8/8`) |
| `PROD-01` | `P0` | `CRITICAL` | `BLOCKED` | `BLOCKED` | Sin acceso GCP / Cloud SQL / Redis 7 en vivo |
| `PROD-02` | `P0` | `CRITICAL` | `BLOCKED` | `BLOCKED` | Sin contratos/credenciales CCBill/Segpay |
| `COMP-01..04` | `P0` | `CRITICAL` | `BLOCKED` | `BLOCKED` | Entidad legal y revisión jurídica formal pendientes |
| `SEC-01` | `P1` | `HIGH` | `VERIFIED` | `VERIFIED` | Widget VIP y Faucet restringidos (`Count: 0` en UI pública) |
| `FIN-01` | `P1` | `HIGH` | `VERIFIED` | `VERIFIED` | Sandbox íntegro (`commercial-financial-audit.test.ts` `3/3`) |
| `OPS-01` | `P1` | `HIGH` | `VERIFIED` | `VERIFIED` | Soporte y Trust & Safety verificados (`15/15` + `2/2`) |
| `PROD-03` | `P1` | `HIGH` | `BLOCKED` | `BLOCKED` | LiveKit SFU/`coturn`, SMTP y Sumsub/Veriff real pendientes |
| `OBS-FE-01` | `P2` | `MEDIUM` | `OPEN` | `ACCEPTED_RISK` (Beta cerrada) | HTML monolítico `~3.14 MB`; refactorización masiva no justificada en RC |
| `A11Y-01/02` | `P2` | `MEDIUM` | `FIXED` | `FIXED` | `<h1>` en `#view-landing` y `aria-label` en 4 selectores previos |
| `A11Y-03` | `P3` | `LOW` | `OPEN` | `FIXED` | Añadido `aria-label` a los 4 `<select>` restantes de cabecera/sala |
| `COMP-05` | `P3` | `MEDIUM` | `OPEN` | `FIXED` (técnico) / `BLOCKED` (legal) | Aviso de `localStorage` funcional añadido a borrador `privacy` (`requiresLegalReview: true`) |
