# 04. Remediaciones P1

- **`SEC-01`, `FIN-01`, `OPS-01`:** Todos re-verificados en esta corrida (`40/40 PASS` en pruebas transversales), confirmando aislamiento de 6 roles, limpieza de `750 TEST` / `Probar Recarga Válida` (`Count: 0`), precisión entera y aislamiento de soporte/denuncias.
- **`PROD-03` (LiveKit SFU/`coturn`, SMTP productivo y KYC Sumsub/Veriff real):** **BLOCKED** por dependencia de infraestructura y contratos externos. En sandbox se verificó `livekit-sfu-service.test.ts` (`4/4`) y `kyc-orchestrator.test.ts` (`1/1`, 13 escenarios).
- **`REM-P1-02` (CI remoto Semgrep/Trivy/OWASP ZAP y PR a `master`):** Pendiente de ejecución remota en GitHub Actions tras autorización del propietario; prohibido hacer merge o push a `master` en esta fase.
