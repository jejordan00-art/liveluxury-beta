# 10 — Seguridad de Base de Datos

- **Privilegios mínimos (`002_least_privilege_rls.sql`):** rol `liveluxury_app` con `NOBYPASSRLS` y `FORCE ROW LEVEL SECURITY`.
- **TLS y red:** `DATABASE_SSL` y `sslRejectUnauthorized: true` en producción; en `docker-compose.yml`, Redis (`redis:7.4-alpine`) requiere `--requirepass` y no publica puertos externos (solo red interna `liveluxury_internal`).
- **Secretos:** cero credenciales reales en código, `.env.example` o `docker-compose.yml`.
- **Privacidad en pruebas:** exclusivamente datos sintéticos (`@synthetic.local`), cero datos personales reales y cero exposición de contraseñas en logs (`scryptSync` + salt 16B).
