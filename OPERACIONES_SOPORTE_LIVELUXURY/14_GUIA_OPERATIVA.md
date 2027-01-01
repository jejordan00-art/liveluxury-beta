# 14 — Guía Operativa de Soporte

1. **Primer nivel (Autoservicio):** Dirigir a usuarios al Centro de Ayuda (12 categorías) desde el botón de ayuda y modal legal.
2. **Atención de tickets:** Clasificar por categoría y prioridad (`CRITICAL` <= 15 min objetivo operativo).
3. **Notas internas:** Registrar hallazgos internos exclusivamente vía `addInternalNote` (invisibles para el solicitante).
4. **Reclamaciones financieras:** Documentar `transactionId` y evidencia en `submitFinancialClaim` y esperar dictamen `ADMIN`/`SUPER_ADMIN`.
