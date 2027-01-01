# 04. Complejidad y Deuda Técnica

| ID | Severidad | Descripción | Ubicación | Estado |
| --- | --- | --- | --- | --- |
| `DEBT-01` | `HIGH` | Enrutador HTTP/WS monolítico de `13,921` líneas con lógica mezclada y tiendas en memoria | `apps/api/src/main.ts` | `OPEN` (diferido post-beta para no arriesgar RC) |
| `DEBT-02` | `MEDIUM` | Frontend monolítico de `51,838` líneas duplicado entre `platform_showcase.html` e `index.html` (`OBS-FE-01`) | `platform_showcase.html`, `index.html` | `ACCEPTED_RISK` (paridad binaria `True`) |
| `DEBT-03` | `MEDIUM` | Ausencia de `eslint`, `prettier`, `tsc` en CI local y `package-lock.json` en raíz; rangos `>=` en Python `requirements.txt` | `package.json`, `apps/ai-service/requirements.txt` | `OPEN` |
| `DEBT-04` | `LOW` | Solapamiento histórico entre motores de fases consecutivas (ej. `controlled-beta` vs `external-beta-128`) | `apps/api/src/` | `OPEN` (documentado sin romper pruebas) |
