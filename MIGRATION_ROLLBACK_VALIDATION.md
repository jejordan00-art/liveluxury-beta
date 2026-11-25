# Validación de Migraciones y Rollback

- Procedimiento de aplicación y restauración validado en aislamiento con verificación de integridad SHA-256 (`Prueba 10` del Master Acceptance Lab).
- Migraciones con riesgo de pérdida de datos se tratan mediante restauración desde snapshot verificado y nunca se declaran reversibles falsamente.
