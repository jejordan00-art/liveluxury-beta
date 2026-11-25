# Reporte de Pruebas E2E — 3 Escenarios Obligatorios

1. **Escenario 1 (Estándar):** Espectador sintético -> FAQ RAG (IA identificada) -> Pregunta no documentada (admite incertidumbre) -> Ticket -> Enrutamiento -> Respuesta humana de prueba -> Cierre -> Encuesta CSAT voluntaria.
2. **Escenario 2 (Financiero Sandbox):** Reclamación pago sandbox -> IA bloqueada de alterar saldo -> Reembolso bloqueado sin confirmación de proveedor -> Confirmación sandbox `ccbill_sbx_ref_99812` -> Auditoría.
3. **Escenario 3 (Protección de Modelo):** Reporte confidencial `P0` -> Evidencia SHA-256 -> Estudio bloqueado (403) -> Agente general bloqueado (403) -> IA bloqueada de cerrar P0 -> Cierre controlado por especialista humano `TRUST_SAFETY_SPECIALIST`.
