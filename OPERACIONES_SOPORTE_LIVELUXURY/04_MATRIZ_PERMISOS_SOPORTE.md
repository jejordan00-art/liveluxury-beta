# 04 — Matriz de Permisos de Soporte (6 Roles)

| Rol | Crear Ticket | Ver Tickets Propios | Ver Tickets Ajenos | Notas Internas | Tickets Financieros | Métricas y Reclamaciones |
|---|---|---|---|---|---|---|
| `VIEWER` | Sí | Sí | `403` | Ocultas (`[]`) / `403` añadir | Solo propios | `403` |
| `MODEL` | Sí | Sí | `403` | Ocultas (`[]`) / `403` añadir | Solo propios | `403` |
| `STUDIO` | Sí | Propios y de su `studioId` | `403` otros estudios | Ocultas (`[]`) / `403` añadir | Solo propios | `403` |
| `MODERATOR` | Sí | Propios y operativos | Operativos autorizados | Sí | `403` (`FORBIDDEN_FINANCIAL_TICKET_FOR_MODERATOR`) | `403` |
| `ADMIN` | Sí | Todos | Sí | Sí | Sí | Sí (`200`) |
| `SUPER_ADMIN` | Sí | Todos | Sí | Sí | Sí + escalaciones críticas | Sí (`200`) |
