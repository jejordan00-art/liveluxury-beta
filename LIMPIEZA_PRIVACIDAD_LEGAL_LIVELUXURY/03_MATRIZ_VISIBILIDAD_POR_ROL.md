# 03 — Matriz de Visibilidad y Permisos por Rol (6 Roles)

| Rol | Billetera Normal | Faucet / Simulador Sandbox / Ledger Global | Documentos Legales | Historial Legal Ajeno |
|---|---|---|---|---|
| `VIEWER` | Sí (propia) | Bloqueado (`hidden` en UI + `403` backend) | Lectura + aceptación explícita | Bloqueado (`403`) |
| `MODEL` | Sí (propia) | Bloqueado (`hidden` en UI + `403` backend) | Lectura + aceptación explícita | Bloqueado (`403`) |
| `STUDIO` | Sí (propia) | Bloqueado (`hidden` en UI + `403` backend) | Lectura + aceptación explícita | Bloqueado (`403`) |
| `MODERATOR` | Sí (propia) | Bloqueado (`hidden` en UI + `403` backend) | Lectura + aceptación explícita | Bloqueado (`403`) |
| `ADMIN` | Sí | Permitido (staging auditado) | Lectura + actualización versión | Permitido (`200`) |
| `SUPER_ADMIN` | Sí | Permitido (staging auditado) | Lectura + actualización versión | Permitido (`200`) |
