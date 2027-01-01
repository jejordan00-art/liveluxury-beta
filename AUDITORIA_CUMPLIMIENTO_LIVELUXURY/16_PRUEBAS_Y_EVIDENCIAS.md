# 16. Pruebas y Evidencias Ejecutadas

| Prueba / Verificación | Alcance | Resultado | Estado |
| --- | --- | --- | --- |
| `node --experimental-strip-types --test` (8 suites focalizadas: `legal-acceptance`, `data-governance-engine`, `kyc-orchestrator`, `compliance-controller`, `creator-content-protection-engine`, `operational-safety-service`, `support-operations-hub`, `auth-http-security`) | Documentos legales, consentimientos, DSR, barrera de edad, KYC sandbox, DMCA/USC 2257, denuncias/bloqueos, soporte, HTTP strict auth, `/robots.txt`, `/sitemap.xml` | `49/49` PASS (`2354.6993ms`) | `PASS` |
| `(Get-FileHash index.html).Hash -eq (Get-FileHash platform_showcase.html).Hash` | Paridad exacta entre `index.html` y `platform_showcase.html` (modales legales, barrera 18+, formularios) | `True` | `PASS` |
| `npm test` (regresión completa) | Todo el monorepo Node.js | `1874/1874` PASS (`157` suites, `0` fallos, `0` omitidas, `25845.6814ms`) | `PASS` |
| `apps\ai-service\.venv\Scripts\python.exe -m unittest apps\ai-service\tests\test_api.py -v` | Microservicio Python AI | `5/5` OK (`0.405s`) | `PASS` |
| Proveedores externos reales (Sumsub/Veriff, CCBill/Segpay, Cloud SQL/Redis en vivo, SMTP productivo) | Integración en entorno productivo | Sin credenciales ni aprovisionamiento | `BLOCKED` |
