# 15. Release Candidate (Beta Privada Controlada en Sandbox)

- **Identificador de versión candidata:** `RC-145-BETA-SANDBOX-1` (basada en `RC-145-FINAL-CLOSURE` y documentos `1.0.0-beta`)
- **Rama y commit de referencia:** `feat/cleanup-privacy-legal-rbac` (reproducible desde el commit generado al cierre de PROMPT 30; **sin tag definitivo de release ni publicación comercial**)
- **Variables de entorno obligatorias:**
  - `ENFORCE_STRICT_SESSION_AUTH=true`
  - `PAYMENT_MODE=sandbox`
  - `REAL_PAYMENTS_ENABLED=false`
  - `BROADCAST_ENABLED=false`
- **Instrucciones de ejecución local/staging:**
  - Backend + UI: `node --experimental-strip-types apps/api/src/main.ts` (o contenedor Docker con `render.yaml`)
  - Pruebas Node.js: `npm test`
  - Pruebas Python AI: `apps\ai-service\.venv\Scripts\python.exe -m unittest apps\ai-service\tests\test_api.py -v`
- **Habilitado:** Registro con casillas explícitas, login cookie `HttpOnly`, 6 roles RBAC, billetera/propinas/suscripciones sandbox, soporte 12 categorías, Trust & Safety HITL, barrera 18+ y modales legales `1.0.0-beta`.
- **Deshabilitado:** Pagos reales, retiros reales, reembolsos reales, streaming WebRTC público, KYC productivo y correo SMTP real.
- **Limitaciones y riesgos residuales:** Sin persistencia Cloud SQL/Redis en vivo (`PROD-01`), sin validación jurídica final (`COMP-01..04`) y HTML monolítico (`OBS-FE-01`).
