# 08. Objetivos RPO y RTO (Propuestos vs Aprobados)

*(Nota: No existen tiempos de recuperación medidos en Cloud SQL/Redis en vivo; todos los valores siguientes son **objetivos propuestos** pendientes de aprobación y medición en staging real)*

| Componente | RPO propuesto | RTO propuesto | Estado de aprobación / medición |
| --- | --- | --- | --- |
| PostgreSQL (Wallet, Ledger, Usuarios) | `<= 5 min` (con WAL PITR) | `<= 30 min` | Propuesto (`NEEDS_APPROVAL` / `BLOCKED` medición live) |
| Autenticación / Sesiones (Redis) | Reconstruible (re-login) | `<= 10 min` | Propuesto (`NEEDS_APPROVAL`) |
| Contenido / Multimedia / Soporte | `<= 24 h` (versionado) | `<= 60 min` | Propuesto (`NEEDS_APPROVAL`) |
| Backend Node.js / Python AI (Cloud Run) | `0` (código en Git/imagen) | `<= 15 min` | Propuesto (`NEEDS_APPROVAL`) |
