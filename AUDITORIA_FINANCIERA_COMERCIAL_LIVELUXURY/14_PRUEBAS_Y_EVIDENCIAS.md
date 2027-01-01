# 14. Pruebas y Evidencias Ejecutadas

| Suite / Comando | Resultado | Observaciones |
| --- | --- | --- |
| `node --experimental-strip-types --test apps/api/src/ledger/commercial-financial-audit.test.ts` | `3/3` PASS (`194.5052ms`) | Precisión entera, RBAC 6 roles, webhooks Segpay (`rebill_declined` -> `PAST_DUE`), limpieza VIP |
| `npm test` | `1874/1874` PASS (`157` suites, `0` fallos, `0` omitidas, `26178.5013ms`) | Regresión completa tras la última edición |
| `apps\ai-service\.venv\Scripts\python.exe -m unittest apps\ai-service\tests\test_api.py -v` | `5/5` OK (`0.382s`) | Microservicio AI verificado |
| `Select-String` sobre `platform_showcase.html` | `Count: 0` | Sin ocurrencias de `750 TEST` ni `Probar Recarga Válida` |
