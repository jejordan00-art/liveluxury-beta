# 05. Remediaciones P2 y P3

1. **`A11Y-03` (`P3` / `LOW` -> `FIXED`):**
   - **Archivos:** `platform_showcase.html`, `index.html` (paridad binaria `True`).
   - **Cambio:** Añadido `aria-label` descriptivo a `#global-currency-selector`, `#theme-selector-desktop`, `#apt-time-select` y `#apt-duration-select`.
2. **`COMP-05` (`P3` / `MEDIUM` -> `FIXED` técnico / `BLOCKED` legal):**
   - **Archivos:** `platform_showcase.html`, `index.html` (`LEGAL_DOC_CONTENT.privacy`).
   - **Cambio:** Se actualizó el punto 4 del borrador de privacidad para declarar explícitamente `almacenamiento local funcional (preferencias visuales y verificación de entrada 18+)` junto con `Cookies HttpOnly de sesión estricta`, manteniendo el rótulo `[PENDIENTE DE CONFIRMACIÓN LEGAL]`.
3. **`OBS-FE-01` (`P2` / `MEDIUM` -> `ACCEPTED_RISK` para beta privada):**
   - **Motivo:** Dividir el HTML monolítico (~`3.14 MB`) implica una refactorización extensa no justificada en etapa de Release Candidate; se mantiene estable sin errores JS (`0` en navegador).
