# 03. Cuentas Sintéticas Utilizadas (6 Roles)

*(Sin exponer contraseñas en texto plano en informes; todas pertenecen exclusivamente a fixtures sintéticos de laboratorio)*

| ID Prueba | Identificador sintético | Rol | Estado | Alcance UAT |
| --- | --- | --- | --- | --- |
| `UAT-ACC-01` | `viewer@demo.com` + registro sintético web | `VIEWER` | Activa (Sandbox) | Registro, login, exploración, chat/reportes, billetera sandbox, soporte |
| `UAT-ACC-02` | `model@demo.com` / `m_uat` | `MODEL` | Activa (Sandbox) | Login, KYC Sumsub sandbox, recepción de propinas 80/20, panel |
| `UAT-ACC-03` | `studio@demo.com` / `st1_uat`, `st2_uat` | `STUDIO` | Activa (Sandbox) | Login, tickets multi-estudio aislados (`studio_a` vs `studio_b`) |
| `UAT-ACC-04` | `moderator@demo.com` / `mod_uat` | `MODERATOR` | Activa (Sandbox) | Login, moderación de denuncias, restricción sobre finanzas (`403`) |
| `UAT-ACC-05` | `admin@demo.com` / `adm_uat` | `ADMIN` | Activa (Sandbox) | Login, `macro-overview`, notas internas, faucet sandbox, bloqueo en `SUPER_ADMIN` |
| `UAT-ACC-06` | `superadmin@demo.com` / `sup_uat` | `SUPER_ADMIN` | Activa (Sandbox) | Login, vista de seguridad `Fase 133`, auditoría global |
