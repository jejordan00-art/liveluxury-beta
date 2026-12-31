# 09 — Accesibilidad (WCAG 2.2 AA)

- **Validaciones automatizadas en suite Node.js (`npm test`):**
  - Contraste WCAG 2.2 AA en modo oscuro y claro (`Fase 2.A`): texto primario (`>= 4.5:1` / `>= 7.0:1`), secundario (`>= 4.5:1`) e indicadores de foco (`>= 3.0:1`).
  - Componentes accesibles (`Fase 3.A/3.B/3.C`, `wallet-client.test.ts`): `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `role="status"`, `aria-live="polite"`, `aria-label` en botones de cierre y etiquetas `<label for="...">` en formularios de registro.
