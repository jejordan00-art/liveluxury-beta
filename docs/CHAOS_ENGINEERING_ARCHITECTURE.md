# Arquitectura del Laboratorio de Chaos Engineering Controlado

- Ejecución restringida exclusivamente a `STAGING` e `ISOLATED_LAB`.
- Toda solicitud dirigida a `PRODUCTION` retorna HTTP `403` (`CHAOS_PROD_FORBIDDEN`).
