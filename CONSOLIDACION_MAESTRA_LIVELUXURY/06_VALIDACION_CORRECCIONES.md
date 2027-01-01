# 06. Validación Real de Correcciones

Re-ejecución transversal ejecutada durante PROMPT 29 (`node --experimental-strip-types --test` sobre 9 archivos críticos):

| Categoría validada | Archivo de prueba | Resultado medido | Estado |
| --- | --- | --- | --- |
| Autenticación, cookie `HttpOnly`, logout, strictAuth, SEO | `apps/api/src/auth/auth-http-security.test.ts` | `8/8` PASS (`965.3061ms`) | `VERIFIED` |
| Finanzas sandbox, precisión entera, Segpay webhooks, RBAC 6 roles | `apps/api/src/ledger/commercial-financial-audit.test.ts` | `3/3` PASS (`34.5025ms`) | `VERIFIED` |
| Aceptación legal explícita, versiones y BOLA/IDOR | `apps/api/src/legal/legal-acceptance.test.ts` | `1/1` PASS (`7.8358ms`) | `VERIFIED` |
| Privacidad, DSR (Ley 1581/GDPR), `TombstoneMarker`, IA firewall | `apps/api/src/data-governance/data-governance-engine.test.ts` | `15/15` PASS (`11.9015ms`) | `VERIFIED` |
| KYC Sumsub/Veriff sandbox, 18+ y webhooks | `apps/api/src/compliance/kyc-orchestrator.test.ts` | `1/1` PASS (`9.3258ms`) | `VERIFIED` |
| Trust & Safety, denuncias, bloqueos y limpieza widget VIP | `apps/api/src/trust-safety/operational-safety-service.test.ts` | `2/2` PASS (`21.7298ms`) | `VERIFIED` |
| Soporte, notas internas, multi-estudio y reclamaciones sandbox | `apps/api/src/support-helpdesk/support-operations-hub.test.ts` | `1/1` (15 escenarios) PASS (`8.6963ms`) | `VERIFIED` |
| Streaming LiveKit SFU, `coturn` efímero y permisos 6 roles | `apps/api/src/streaming/livekit-sfu-service.test.ts` | `4/4` PASS (`14.7287ms`) | `VERIFIED` |
| Infraestructura DB RLS `NOBYPASSRLS` y Redis adapter | `packages/database/database-infra.test.ts` | `4/4` PASS (`9.3629ms`) | `VERIFIED` |

- **Total de esta corrida transversal:** **`40/40 PASS` (`0` fallos, `2154.3305ms`)**.
