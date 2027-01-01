# 15 — Checklist de Apertura de Beta Privada Controlada

| # | Requisito Esencial | Estado Actual | Criterio de Desbloqueo |
| :--- | :--- | :--- | :--- |
| 1 | Suite Node.js (`npm test`) sin fallos ni omitidas | `PASS` (`1883/1883` en `157` suites) | Cumplido |
| 2 | Microservicio Python AI (`unittest`) | `PASS` (`5/5` en `0.326s`) | Cumplido |
| 3 | Paridad `index.html === platform_showcase.html` | `PASS` (`True`) | Cumplido |
| 4 | Banderas seguras en `render.yaml` (`strictAuth=true`, `sandbox`, `realPayments=false`, `broadcast=false`) | `PASS` | Cumplido |
| 5 | RBAC 6 roles, aislamiento multi-estudio y modo invite-only (`PRIVATE_BETA_INVITE_ONLY=true`) | `PASS` (en código/sandbox) | Cumplido en código |
| 6 | PostgreSQL 16 + Redis 7 conectados y backup/restore verificado (`PROD-01`) | `BLOCKED` | Conectar Cloud SQL/Redis y probar restore real |
| 7 | SMTP real con `SPF`/`DKIM`/`DMARC` (`PROD-03`) | `BLOCKED` | Configurar proveedor SMTP y Secret Manager |
| 8 | KYC vivo (Sumsub/Veriff) y LiveKit SFU/`coturn` si se habilita video/creadores (`PROD-03`) | `BLOCKED` | Desplegar SFU/coturn y conectar webhook KYC |
| 9 | Entidad legal, DPO/DMCA y aprobación jurídica de textos (`COMP-01..04`) | `BLOCKED` | Firma legal formal |
| 10 | Soak Test 72h en staging (`SOAK-72H`) y CI remoto GitHub Actions (`CI-REMOTO`) | `NOT_EXECUTED` / `BLOCKED` | Ejecutar soak 72h y workflow remoto |
| 11 | Equipo operativo asignado (Moderación, Soporte, Incidentes) | `BLOCKED` | Asignar responsables y turnos |
