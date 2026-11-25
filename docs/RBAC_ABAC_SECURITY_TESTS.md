# Pruebas de Seguridad RBAC / ABAC

- Validadas en suite automatizada (`security-ops-engine.test.ts` y `main.test.ts`):
  - Aislamiento estricto entre estudios (`enforceTenantAccess`).
  - Acceso a archivos privados denegado a espectadores no autorizados (`PRIVATE_MEDIA_ACCESS_DENIED`).
  - Rechazo HTTP 403 en intentos de escalamiento de privilegios vía IA.
