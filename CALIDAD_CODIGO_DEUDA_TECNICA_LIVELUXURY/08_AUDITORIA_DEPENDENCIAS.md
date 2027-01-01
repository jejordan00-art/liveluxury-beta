# 08. Auditoría de Dependencias

- **Node.js (`package.json` y `apps/api/package.json`):** **Cero dependencias externas npm declaradas**; el backend y las pruebas operan exclusivamente con módulos nativos de Node.js (`node:http`, `node:crypto`, `node:test`, `node:assert`, `--experimental-strip-types`).
- **`package-lock.json`:** Ausente (`False` en raíz); `npm audit` no se ejecuta por ausencia de lockfile/dependencias npm.
- **Python (`apps/ai-service/requirements.txt`):** `fastapi>=0.110.0`, `uvicorn[standard]>=0.28.0`, `pydantic>=2.6.0`, `pytest>=8.0.0`, `httpx>=0.27.0` (rangos abiertos `>=` sin lockfile fijado; recomendación: generar `requirements.lock` con hashes para producción).
