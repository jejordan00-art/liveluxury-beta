# 16. Hallazgos Pendientes

| ID | Severidad | Descripción | Estado |
| --- | --- | --- | --- |
| `PROD-01` | CRITICAL | Cloud SQL PostgreSQL 16, Redis 7 y backups/restore en vivo sin aprovisionar ni auditar directamente | `BLOCKED` |
| `PROD-02` | CRITICAL | Contratos comerciales, merchant IDs y credenciales productivas de CCBill/Segpay pendientes | `BLOCKED` |
| `PROD-03` | HIGH | LiveKit SFU / `coturn` productivo, SMTP transaccional (SPF/DKIM/DMARC) y KYC Sumsub/Veriff productivo pendientes | `BLOCKED` |
| `COMP-01..02` | CRITICAL | Entidad legal, domicilio, DPO y revisión jurídica formal de textos `1.0.0-beta` pendientes | `NEEDS_LEGAL_REVIEW` |
| `OBS-FE-01` | MEDIUM | Documento HTML monolítico de ~`3.14 MB` (`platform_showcase.html`/`index.html`) | `OPEN` |
| `A11Y-03` | LOW | Selectores secundarios de cabecera/sala (`#global-currency-selector`, `#theme-selector-desktop`, `#apt-time-select`, `#apt-duration-select`) sin `aria-label` | `OPEN` |
