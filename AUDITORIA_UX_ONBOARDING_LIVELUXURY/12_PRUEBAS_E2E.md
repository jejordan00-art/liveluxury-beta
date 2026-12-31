# 12 — Pruebas E2E en Navegador Real (`http://127.0.0.1:8084/platform_showcase.html`)

Ejecutadas mediante subagente `browser` (`f50eb743-c756-4d33-889d-0b92e13c5d73`) contra el servidor local en vivo:

| Prueba E2E | Resultado Real | Detalle Observado |
|---|---|---|
| 1. Portada `#landing` (+18 y guía 3 pasos) | **PASS** | `Acceso Exclusivo para Mayores de Edad (+18)`, 3 tarjetas (`1. Explora en vivo`, `2. Elige tu cuenta`, `3. Ayuda y control`) y botones `Iniciar Sesión` / `Crear Cuenta` visibles; `0` errores JS |
| 2. Modal de Registro y Recuperación | **PASS** | Casillas `#auth-age-check`, `#auth-privacy-check` y `#auth-terms-check` desmarcadas (`false`) por defecto; enlace `¿Olvidaste tu contraseña?` muestra mensaje anti-enumeración; `Centro de Ayuda` abre `#modal-legal-doc` |
| 3. Enlaces Legales en Footer | **PASS** | `Política de Privacidad` y `Términos y Condiciones` abren `#modal-legal-doc` con contenido real y cierran correctamente |
| 4. Billetera `#view-wallet` sin rol Admin | **PASS (con observación)** | `#admin-only-wallet-tools` oculto (`isVisible === false`), `0` botones de Faucet ni simulación Segpay visibles. Observación menor: el widget cliente de vista previa VIP (`750 TEST` / `Probar Recarga Válida` / `Simular Vencimiento 30d`) sigue visible en `#view-wallet` |
| 5. Responsive 6 Resoluciones (`#landing`, `#home`, `#wallet`) | **PASS** | `1920x1080`, `1366x768`, `1024x768`, `768x1024`, `390x844`, `360x800`: **0 desbordamiento horizontal** y **0 errores JS** |
