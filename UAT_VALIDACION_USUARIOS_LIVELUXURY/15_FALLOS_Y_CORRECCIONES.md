# 15. Fallos Encontrados y Correcciones Aplicadas en UAT

| ID | Severidad | Descripción del fallo | Causa raíz | Archivo | Corrección y re-prueba | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| `UAT-BUG-01` | `HIGH` | `GET /api/v1/legal/history` devolvía HTTP `500` en lugar de `401`/`200` | Uso de variable inexistente `parsedUrl.searchParams` en lugar de `url.searchParams` | `apps/api/src/main.ts` (línea 629) | Reemplazado por `url.searchParams.get('userId')`; re-probado en `uat-six-roles.test.ts` (`401` sin sesión) | `FIXED` |
| `UX-MOB-01` | `LOW` | En `360×800` autenticado, el botón avatar derecho del header se comprime a `9.16px` de ancho (sin overflow horizontal) | Ancho reducido de barra superior móvil con sesión iniciada | `platform_showcase.html` | Documentado como observación visual menor no bloqueante | `OPEN` |
