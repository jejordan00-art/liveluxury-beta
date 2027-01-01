# 10. Pruebas de Concurrencia

- **Progresión probada en sonda corta (9 s):** `5` -> `15` -> `5` trabajadores concurrentes (`24,790` reqs, `0` errores, hasta `3,010.1 req/s`).
- **Capacidad máxima sostenida durante 72 h:** **No determinada (`NOT_EXECUTED`)**; prohibido extrapolar o inventar capacidad máxima sin medición con PostgreSQL y Redis reales.
