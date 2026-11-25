# Reporte de Pruebas de Seguridad de Soporte

- 14 pruebas unitarias en `apps/api/src/customer-support/customer-support-engine.test.ts` + 5 pruebas HTTP en `apps/api/src/main.test.ts`:
  - Prompt injection y phishing de credenciales neutralizados.
  - Aislamiento 403 de reporte confidencial de modelo frente a Estudio, Agencia y Agente General.
  - Bloqueo Nivel 5 para IA en KYC, saldos, reembolsos, retiros y cierre P0.
