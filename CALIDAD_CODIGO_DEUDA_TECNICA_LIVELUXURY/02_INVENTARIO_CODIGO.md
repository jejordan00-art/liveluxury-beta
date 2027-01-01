# 02. Inventario del Código

- **Aplicaciones (`apps/`):** `api`, `ai-service`, `web`.
- **Paquetes (`packages/`):** `database`, `shared`, `ui-components`, `ui-tokens`.
- **Módulos backend (`apps/api/src/`):** `144` subdirectorios funcionales (auth, ledger, payments, compliance, legal, data-governance, trust-safety, support-helpdesk, controlled-beta, streaming, business-continuity, disaster-recovery, etc.).
- **Volumen medido:** `502` archivos `.ts` (`235` archivos `.test.ts`), `apps/api/src/main.ts` (`13,921` líneas), `platform_showcase.html` / `index.html` (`51,838` líneas, ~`3.14 MB` cada uno).
- **Archivos con mayor concentración de responsabilidades:** `apps/api/src/main.ts` (enrutador HTTP/WS + múltiples handlers inline) y `platform_showcase.html` (131 vistas + CSS + JS inline).
