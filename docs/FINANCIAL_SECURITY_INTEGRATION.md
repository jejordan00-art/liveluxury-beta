# Integración de Seguridad Financiera (Fase 63 + Fase 64)

- Integración directa con `RevenueAssuranceEngine`.
- Escenario 4 demuestra que un webhook financiero con firma HMAC falsificada (`bad_signature_64`) es rechazado sin acreditar tokens ni alterar el ledger.
- Dinero real y países comerciales permanecen bloqueados (Regla 7).
