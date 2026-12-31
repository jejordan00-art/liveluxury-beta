# 02 — Auditoría del Diff (`master...feat/cleanup-privacy-legal-rbac`)

- **Resumen del diff:** `23` archivos modificados (`+694 / -116` líneas), sin cambios destructivos ni código duplicado.
- **Backend:**
  - `apps/api/src/ledger/ledger-controller.ts`: `handleFaucet()` restringido a `ADMIN`/`SUPER_ADMIN` (`403 FORBIDDEN_ROLE`); `creditFaucet()` y asientos internos conservados en `ledger-engine.ts`.
  - `apps/api/src/main.ts`: corregidos handlers de `/api/v1/ledger/faucet`, `/tip`, `/transactions`, montado `POST /api/wallet/faucet` con restricción admin y montados `/api/v1/legal/documents`, `/accept`, `/history`.
  - `apps/api/src/legal/legal-acceptance.ts` + `legal-acceptance.test.ts`: aceptación explícita, versionado e historial inmutable.
- **Frontend:**
  - `platform_showcase.html` e `index.html`: paridad binaria `True`; ocultamiento de herramientas `TEST`/Faucet/Simulador/Ledger tras `#admin-only-wallet-tools`, `#admin-only-ledger-badge` y `#mobile-admin-faucet-btn`; modal legal `#modal-legal-doc` y casillas desmarcadas en registro.
- **Pruebas y Docs:** `ledger-controller.test.ts`, `financial-audit.test.ts`, `wallet-client.test.ts`, `LIMPIEZA_PRIVACIDAD_LEGAL_LIVELUXURY/`, `PROJECT_STATE.md`, `DECISIONS.md`.
