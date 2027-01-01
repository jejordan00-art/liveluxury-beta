# 04. Rendimiento del Frontend

- **Tamaño medido:** `platform_showcase.html` e `index.html` = `3,297,054+` bytes (~`3.14 MB`).
- **Caché estática:** `main.ts` utiliza `staticFileCache` en memoria (`Map`) con `mtimeMs` para servir archivos sin re-lectura repetida de disco.
- **Cuello de botella potencial (`OBS-FE-01`):** Al crecer el catálogo y usuarios, servir `~3.14 MB` de HTML monolítico por primera visita incrementa tiempo de transferencia y parseo móvil; se mantiene como `ACCEPTED_RISK` para beta cerrada y se recomienda modularización post-beta.
