# 13. Plan Maestro de Remediación (Priorizado)

| ID | Prioridad | Descripción | Dependencias | Archivos / Área | Criterio de aceptación | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| `REM-P0-01` | `P0` | Constituir entidad legal, domicilio, correo privacidad, DPO y aprobar textos `1.0.0-beta` + retención | Asesoría legal (`COMP-01..04`) | `LEGAL_DOC_CONTENT`, `legal-acceptance.ts` | Textos aprobados sin marcadores `[PENDIENTE]` | `BLOCKED` |
| `REM-P0-02` | `P0` | Aprovisionar Cloud SQL PG 16, Redis 7, Secret Manager y validar backups/restore en vivo | Acceso/presupuesto GCP (`PROD-01`) | `packages/database/*`, GCP | Migraciones `001`/`002` + prueba restore OK | `BLOCKED` |
| `REM-P0-03` | `P0` | Contratar y validar en vivo CCBill/Segpay (`PROD-02`) y Sumsub/Veriff (`PROD-03`) | `REM-P0-01`, `REM-P0-02` | `payments/*`, `compliance/*` | Webhooks reales firmados validados en staging | `BLOCKED` |
| `REM-P1-01` | `P1` | Desplegar LiveKit SFU + `coturn` y SMTP transaccional (SPF/DKIM/DMARC) | `PROD-03` | `streaming/*`, `notifications/*` | Video E2E controlado y entrega SMTP verificada | `BLOCKED` |
| `REM-P1-02` | `P1` | Ejecutar pipeline CI remoto (Semgrep, Trivy, OWASP ZAP) y PR hacia `master` | Push a remoto | `.github/workflows/ci-release-pipeline.yml` | 0 hallazgos CRITICAL/HIGH abiertos | `OPEN` |
| `REM-P2-01` | `P2` | Dividir HTML monolítico (`~3.14 MB`) por vistas/carga diferida (`OBS-FE-01`) | Ninguna | `platform_showcase.html`, `index.html` | Reducción de payload inicial manteniendo `npm test` | `OPEN` |
| `REM-P3-01` | `P3` | Añadir `aria-label` a los 4 `<select>` secundarios (`A11Y-03`) y declarar `localStorage` en privacidad (`COMP-05`) | `REM-P0-01` para texto final | `platform_showcase.html`, `index.html` | 100% controles etiquetados en DOM | `OPEN` |
