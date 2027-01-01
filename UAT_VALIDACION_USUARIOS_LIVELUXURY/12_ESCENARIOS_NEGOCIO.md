# 12. Simulación de Escenarios de Negocio (A–H)

| Escenario | Descripción | Evidencia | Estado |
| --- | --- | --- | --- |
| **A** | Nuevo usuario: registro, aceptación legal explícita, centro de ayuda 12 categorías | `POST /api/v1/auth/register -> 201` (navegador), `POST /api/v1/legal/accept -> 201`, `listHelpCenterArticles().length >= 12` | `PASS` |
| **B** | Modelo nuevo: login `MODEL` + sesión KYC Sumsub sandbox | `startVerificationSession -> 201` | `PASS` (Sandbox) |
| **C** | Estudio: creación de ticket aislado y bloqueo a estudio ajeno | `createTicket -> 201`, `getTicket(st2) -> 403` | `PASS` |
| **D** | Comunicación: bloqueo (`GLOBAL_BLOCK`), denuncia privada y aislamiento | `applyUserRestriction -> 201`, `submitReport -> 201`, `getReport(ajeno) -> 403` | `PASS` |
| **E** | Finanzas sandbox: recarga, faucet, propina `10` -> `8` modelo / `2` comisión | `initiateRecharge -> 201`, `handleTip -> 201`, saldos exactos `8` y `2` | `PASS` (Sandbox) |
| **F** | Retiro/Liquidación sandbox: consulta segura `SettlementSchedulingPayoutEngine` | `getOverview` operativo en centavos USD (`REAL_PAYMENTS_ENABLED=false`) | `PASS` (Sandbox) |
| **G** | Moderación: resolución de denuncia e inmutabilidad de auditoría | `moderateReport -> 200`, `deleteAuditEntry -> 403` | `PASS` |
| **H** | Administración: notas internas ocultas al usuario y revocación en logout | `internalNotes === []` para usuario, `logout -> /session 401` | `PASS` |
