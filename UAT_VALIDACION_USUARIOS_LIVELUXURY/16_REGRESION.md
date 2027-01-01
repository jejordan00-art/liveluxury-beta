# 16. Regresión Post-Corrección UAT

Tras corregir `UAT-BUG-01` en `apps/api/src/main.ts` y añadir `apps/api/src/uat/uat-six-roles.test.ts`:
- `apps/api/src/uat/uat-six-roles.test.ts`: **`4/4 PASS`** (`2641.1114ms`).
- `npm test` (regresión completa Node.js): **`1878/1878 PASS`** en **`157` suites** (`0` fallos, `0` omitidas, `35584.0506ms`).
- `apps\ai-service\.venv\Scripts\python.exe -m unittest apps\ai-service\tests\test_api.py -v`: **`5/5 OK`** (`0.677s`).
