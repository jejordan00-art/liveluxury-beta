# 11. Auditoría de Proveedores y Terceros

| Categoría | Proveedor / Módulo | Función | Datos compartidos | Estado técnico | Estado contractual / Aprobación |
| --- | --- | --- | --- | --- | --- |
| KYC / Edad | Sumsub / Veriff (`SumsubKycAdapter`, `KycOrchestrator`) | Verificación documental 18+ y prueba de vida | ID de aplicante, país, estado KYC (sandbox) | `PASS` (Sandbox) | `BLOCKED` (`PROD-03`: sin contrato/llaves reales) |
| Pagos | CCBill / Segpay (`CCBillGatewayAdapter`, `SegpayGatewayAdapter`) | Recargas, suscripciones, webhooks HMAC | `intentId`, monto USD en centavos, estado (sin tarjeta cruda) | `PASS` (Sandbox) | `BLOCKED` (`PROD-02`: sin underwriting comercial) |
| Infraestructura / DB | Google Cloud Run, Cloud SQL PG 16, Redis 7 | Cómputo, persistencia RLS, sesiones | Datos de cuenta, ledger, sesiones | Configurado en repo (`render.yaml`, `002_least_privilege_rls.sql`) | `BLOCKED` (`PROD-01`: sin provisión en vivo) |
| Streaming | LiveKit SFU / `coturn` | Señalización y media WebRTC (`BROADCAST_ENABLED=false`) | Tokens de sala HMAC, flujos media | Deshabilitado en beta (`false`) | `BLOCKED` (`PROD-03`: sin infraestructura dedicada) |
| Correo electrónico | `TransactionalEmailService` (`NoopSandboxEmailAdapter`) / Amazon SES o Postmark (candidatos) | Correos transaccionales y cola con backoff | Correo de usuario, plantilla por rol | `PASS` (`NoopSandbox`) | `BLOCKED` (`PROD-03`: sin proveedor SMTP ni DNS SPF/DKIM/DMARC) |
| Analítica / Publicidad | Ninguno activo en producción | N/A | Ninguno | `NOT_APPLICABLE` | No contratar sin aviso y consentimiento |
| Moderación / Soporte | `OperationalSafetyService`, `SupportOperationsHub`, `AiService` (Python) | Moderación HITL, tickets, clasificación textual | Textos de chat/tickets sanitizados | `PASS` (Sandbox) | Interno / HITL obligatorio |
