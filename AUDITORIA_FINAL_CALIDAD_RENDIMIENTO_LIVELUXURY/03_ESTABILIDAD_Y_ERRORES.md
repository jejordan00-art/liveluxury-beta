# 03. Estabilidad y Errores

## Verificación en Navegador Real (`http://127.0.0.1:8084/platform_showcase.html`)
- **Errores de consola JS:** `0`
- **Excepciones no controladas (`pageerror`):** `0`
- **Nota observada:** Una respuesta HTTP `401 Unauthorized` esperada en `GET /api/v1/auth/session` en estado visitante no autenticado.
- **Controles probados:** Barrera 18+ (alerta al omitir casilla, ingreso tras marcar), apertura/cierre de `#modal-legal-doc` (`privacy` y `terms`), apertura de `#modal-auth` y pestaña `Crear Cuenta`, visibilidad de `#view-wallet` sin exposición de `#admin-only-wallet-tools`.
- **Estado:** `PASS`.
