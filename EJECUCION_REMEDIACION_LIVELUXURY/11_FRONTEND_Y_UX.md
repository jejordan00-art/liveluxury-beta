# 11. Frontend y UX

- **Archivos modificados:** `platform_showcase.html`, `index.html` (paridad binaria `True` verificada vía `Get-FileHash`).
- **Correcciones aplicadas:**
  - `A11Y-03`: Añadido `aria-label` a `#global-currency-selector`, `#theme-selector-desktop`, `#apt-time-select` y `#apt-duration-select`.
  - `COMP-05`: Añadida mención explícita al almacenamiento local funcional en `LEGAL_DOC_CONTENT.privacy`.
- **Verificación del widget VIP:** `Select-String` confirma `Count: 0` para `750 TEST` y `Probar Recarga Válida` en UI pública; `#admin-only-wallet-tools` y `#admin-only-vip-simulator` permanecen restringidos a `ADMIN`/`SUPER_ADMIN`.
