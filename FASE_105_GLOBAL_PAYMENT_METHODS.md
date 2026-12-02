# FASE 105 — Métodos de Pago Internacionales y Evaluación Colombia

- **Países Sandbox:** `CO` (COP), `US` (USD), `ES` (EUR). Países no soportados (`ZZ`) rechazados con `HTTP 422 COUNTRY_NOT_SUPPORTED`; monedas inválidas (`XYZ`) rechazadas con `HTTP 422 CURRENCY_NOT_SUPPORTED`.
- **Evaluación Colombia:** Métodos locales como `PSE`, `Nequi` y `Daviplata` vía agregador figuran explícitamente como `PENDING_PROVIDER_CONFIRMATION` hasta confirmación comercial para modelo de negocio adulto; nunca se afirma aceptación directa sin verificación.
- **Bloqueo AUP Adulto:** `STRIPE-MAIN` rechazado con `HTTP 403 PROVIDER_PROHIBITED_ADULT_AUP`.
