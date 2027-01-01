# 12 — Matriz de Riesgos Críticos y Bloqueadores

| ID | Riesgo / Bloqueador | Severidad | Estado | Impacto en Apertura Beta Real | Evidencia |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **PROD-01** | Ausencia de PostgreSQL 16 (Cloud SQL) y Redis 7 vivos; estado actual en memoria y `DR_NOT_READY` | **CRÍTICO** | `BLOCKED` | Pérdida de datos/billeteras/tickets al reiniciar; sin `pg_dump`/restore ni escalado multi-instancia | `BACKUP_DISASTER_RECOVERY_LIVELUXURY/`, `ESCALABILIDAD_RENDIMIENTO_LIVELUXURY/` |
| **PROD-03** | Sin SMTP real (`SPF`/`DKIM`/`DMARC`), sin KYC vivo (Sumsub/Veriff) y sin LiveKit SFU/`coturn` vivos (`BROADCAST_ENABLED=false`) | **CRÍTICO** | `BLOCKED` | Usuarios externos reales no reciben correos de verificación/recuperación, no completan KYC real ni transmiten video real | `SMTP_EMAIL_LIVELUXURY/`, `KYC_COMPLIANCE_LIVELUXURY/`, `LIVEKIT_WEBRTC_LIVELUXURY/` |
| **COMP-01..04** | Sin entidad legal/fiscal confirmada, sin revisión jurídica de textos `1.0.0-beta`, sin DPO/Agente DMCA ni política de retención aprobada | **CRÍTICO** | `BLOCKED` | Exposición legal/regulatoria ante acceso de participantes externos reales | `AUDITORIA_CUMPLIMIENTO_LIVELUXURY/` |
| **PROD-02** | Sin contratos ni credenciales reales CCBill / Segpay (`REAL_PAYMENTS_ENABLED=false`) | **ALTO** | `BLOCKED` | Impide monetización real (aceptable únicamente en sandbox sin dinero real) | `PAYMENT_GATEWAYS_LIVELUXURY/` |
| **SOAK-72H** | Prueba continua de 72 horas no ejecutada (`NOT_EXECUTED`); solo sonda corta 9s+3s | **ALTO** | `NOT_EXECUTED` | Sin evidencia de estabilidad prolongada (fugas de memoria/conexiones a 72h) | `SOAK_TEST_72H_LIVELUXURY/` |
| **CI-REMOTO** | Escaneos Semgrep, Trivy, Docker build y OWASP ZAP no ejecutados en GitHub Actions remoto | **MEDIO** | `BLOCKED` | Falta validación en runner limpio tras último commit (`63dc3de`) | `CICD_AUTOMATIZACION_LIVELUXURY/` |
| **DEBT-01..03** | Monolito `main.ts` (`13,921` líneas), `platform_showcase.html` (`~3.14 MB`, `51,838` líneas), sin `eslint`/`tsc` globales | **BAJO/MEDIO** | `OPEN` | Mantenibilidad y peso inicial de carga (`OBS-FE-01`), no rompe funcionalidad | `CALIDAD_CODIGO_DEUDA_TECNICA_LIVELUXURY/` |
