# 17. Evidencias y Pruebas Consolidadas

| Verificación | Resultado exacto observado | Fecha / Contexto |
| --- | --- | --- |
| Validación transversal de correcciones (9 archivos críticos) | `40/40 PASS` (`0` fallos, `2154.3305ms`) | PROMPT 29 |
| `npm test` (monorepo Node.js completo) | `1874/1874 PASS` en `157` suites (`0` fallos, `0` omitidas, `23318.0662ms`) | PROMPT 29 (corrida final) |
| `apps\ai-service\.venv\Scripts\python.exe -m unittest apps\ai-service\tests\test_api.py -v` | `5/5 OK` (`0.302s`) | PROMPT 29 (corrida final) |
| Paridad `index.html === platform_showcase.html` | `True` | Verificado (`Get-FileHash`) |
| Navegador real (`http://127.0.0.1:8084/platform_showcase.html`) | `0` errores JS, `0` overflow en 6 resoluciones, barrera 18+, modales legales y aislamiento VIP/Admin | D314 |
| Carga HTTP local (`bootstrap(0)`) | `2,476.6 req/s` (`25` concurrentes, `500` reqs, `p95=18.41ms`, `0` errores) | D314 |
