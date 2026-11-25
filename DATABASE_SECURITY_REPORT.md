# Reporte de Seguridad de Bases de Datos

- Claves de streaming almacenadas únicamente como hash SHA-256 (`keyHashSha256`), nunca en texto plano persistente.
- Separación lógica por tenant (`studioId`) y auditoría inmutable de transacciones financieras en el ledger.
