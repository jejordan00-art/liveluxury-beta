# 04 — Ajustes Realizados en Frontend (`platform_showcase.html` e `index.html`)

1. **Limpieza comercial de `#view-wallet` y drawer móvil:**
   - Reemplazado `1,250 TEST` por `1,250 Tokens` y ocultado `#mobile-admin-faucet-btn` para usuarios no administradores.
   - Reemplazado `Billetera TEST & Faucet Gratuito` por `Mi Billetera y Créditos` y `Historial de Mis Movimientos`.
   - Agrupados Faucet, Simulador Segpay/CCBill y Campaña Quincena dentro de `#admin-only-wallet-tools` (oculto salvo `ADMIN`/`SUPER_ADMIN`).
2. **Navegación Legal y Pie de Página:**
   - Enlaces funcionales a **Política de Privacidad**, **Términos y Condiciones**, **Normas de la Comunidad**, **Centro de Ayuda** y **Contacto**, abriendo el modal accesible `#modal-legal-doc`.
3. **Registro con Aceptación Explícita:**
   - Añadidas casillas **desmarcadas por defecto** (`#auth-privacy-check` y `#auth-terms-check`) en `#modal-auth`, validadas en `submitAuthForm`.
4. **Paridad binaria:** `platform_showcase.html` sincronizado con `index.html` (`hash` idéntico).
