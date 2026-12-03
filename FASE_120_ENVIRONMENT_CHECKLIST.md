# FASE 120 — CHECKLIST DE ENTORNOS Y SECRETOS

- [x] `development`, `testing`, `staging` separados de `production`.
- [x] Cero secretos reales expuestos en `platform_showcase.html` ni en logs.
- [x] `realMoneyEnabled = false` (Regla 7).
- [x] `broadcastEnabled = false` y `resolutionSelectionEnabled = false` al cierre.
- [ ] `package-lock.json` pendiente de generación (`VULN-118-001`).
- [ ] Dominio, certificados HTTPS productivos y credenciales KYC/PSP aprobadas pendientes de autorización comercial.
