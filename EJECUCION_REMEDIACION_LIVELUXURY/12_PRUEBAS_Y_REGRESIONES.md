# 12. Pruebas y Regresiones

| Suite / Verificación | Resultado observado | Observaciones |
| --- | --- | --- |
| Pruebas focalizadas transversales (9 archivos: auth, ledger, trust-safety, support, legal, data-governance, kyc, streaming, database) | `40/40 PASS` (`0` fallos, `3054.2582ms`) | Ejecutada tras editar `platform_showcase.html`/`index.html` |
| Paridad HTML (`index.html === platform_showcase.html`) | `True` | Verificada con `Get-FileHash` |
| `npm test` (suite global Node.js) | `1874/1874 PASS` en `157` suites (`0` fallos, `0` omitidas, `26041.1007ms`) | Regresión completa posterior a los últimos cambios |
| `apps\ai-service\.venv\Scripts\python.exe -m unittest apps\ai-service\tests\test_api.py -v` | `5/5 OK` (`0.485s`) | Microservicio Python AI |
| Servicios externos en vivo (GCP/Cloud SQL/Redis/CCBill/Segpay/Sumsub/LiveKit/SMTP) | `BLOCKED` | Sin credenciales ni aprovisionamiento externo |
