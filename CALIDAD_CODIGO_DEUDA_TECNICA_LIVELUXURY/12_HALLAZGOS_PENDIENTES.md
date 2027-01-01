# 12. Hallazgos Pendientes de Calidad y Deuda Técnica

1. **`DEBT-01` (`HIGH` / `OPEN`):** Dividir `apps/api/src/main.ts` (`13,921` líneas) en enrutadores modulares por dominio tras la fase beta.
2. **`DEBT-02` (`MEDIUM` / `ACCEPTED_RISK`):** Modularizar `platform_showcase.html` / `index.html` (`51,838` líneas) hacia `apps/web/` post-beta.
3. **`DEBT-03` (`MEDIUM` / `OPEN`):** Configurar `eslint`, `prettier`, `tsc --noEmit` en CI y fijar versiones exactas en `apps/ai-service/requirements.txt` (y `package-lock.json` si se añaden dependencias npm).
4. **`DEBT-04` (`LOW` / `OPEN`):** Consolidar motores históricos superpuestos en `apps/api/src/` sin romper compatibilidad.
