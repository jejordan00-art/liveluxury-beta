# 03 — Onboarding Diferenciado por Rol (6 Roles)

| Rol | Recorrido Inicial | Restricción Obligatoria |
|---|---|---|
| `VIEWER` | Landing 18+ -> Registro -> Exploración de salas -> Billetera propia -> Centro de Ayuda | Sin acceso a herramientas TEST, Faucet ni paneles administrativos (`403`) |
| `MODEL` | Registro -> Verificación KYC 18+ (`SumsubKycAdapter`) -> Creator Studio -> Perfil, salas y ganancias | No transmite ni monetiza sin KYC `APPROVED` + 18+ |
| `STUDIO` | Registro -> KYB institucional -> `#view-agency` -> Gestión de modelos vinculados | Aislamiento estricto: no consulta datos de otros estudios |
| `MODERATOR` | Login -> `#view-moderation` -> Reportes, incidencias y auditoría autorizada | Sin acceso a Faucet ni conciliación financiera global (`403`) |
| `ADMIN` | Login -> `#tool-container` / `#admin-only-wallet-tools` -> Gestión operativa y soporte | Acciones registradas en auditoría |
| `SUPER_ADMIN` | Login -> Gobernanza crítica, permisos y auditoría global | Todo cambio de permisos/versiones auditado |
