# 02 — Auditoría del Flujo de Registro (`#modal-auth`)

- **Campos claros y mínimos:** Correo electrónico, contraseña (`minlength="10"`, letras y números), tipo de cuenta (`USER`, `MODEL`, `STUDIO` — nunca `ADMIN`/`SUPER_ADMIN`).
- **Aceptación explícita obligatoria:** Casillas `#auth-age-check`, `#auth-privacy-check` y `#auth-terms-check` **desmarcadas inicialmente**, validadas en `submitAuthForm(e)` y respaldadas por `LegalAcceptanceService` en backend.
- **Recuperación ante errores y olvido de contraseña:** Se añadió botón `¿Olvidaste tu contraseña?` (`triggerFriendlyPasswordRecovery()`) con mensaje anti-enumeración (`Si tu correo está registrado...`) y acceso directo al `Centro de Ayuda`.
