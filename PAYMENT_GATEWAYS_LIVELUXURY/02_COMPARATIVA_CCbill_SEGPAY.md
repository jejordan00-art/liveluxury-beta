# 02 — Comparativa Técnica y Comercial: CCBill vs Segpay

> **Nota:** Las tarifas exactas, reservas porcentuales y plazos de aprobación dependen del underwriting oficial tras revisión legal y KYC/KYB del comercio; no se inventan cifras contractuales.

| Criterio | CCBill | Segpay |
|---|---|---|
| Especialización contenido adulto | Alta (procesador histórico del sector) | Alta (procesador especializado en alto riesgo/webcam) |
| Integración técnica | FlexForms / Dynamic Pricing / Webhooks (`NewSaleSuccess`, `RenewalSuccess`, `Chargeback`) | Hosted PayPage (`SRS`) / Postbacks HMAC (`approved`, `rebill_*`, `chargeback`) |
| Autenticación de webhooks | Digest MD5 / Salt + IP allowlist según flujo | Firma HMAC / Secret + parámetros firmados |
| Pagos recurrentes y tokenización | Soportado | Soportado |
| Contracargos y reservas | Sujeto a underwriting y reserva rolling | Sujeto a underwriting y reserva rolling |
| Recomendación de evaluación | Evaluar ambos en paralelo; **Segpay** como primario por su flujo moderno de postbacks HMAC y **CCBill** como respaldo redundante |

- **Estado:** Ningún proveedor ha sido contratado ni se han aceptado términos comerciales.
