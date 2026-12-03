# FASE 122 — POLÍTICA DE AUTORREPARACIÓN CONTROLADA (3 NIVELES)

1. **Nivel 1 — Bajo Riesgo (`LOW_RISK`):** Errores menores UI, tipado, enlaces internos (`HEAL-0001`). Validación permitida en rama aislada (`ISOLATED_VALIDATED`) tras pasar pruebas; nunca despliega a producción.
2. **Nivel 2 — Riesgo Medio (`MEDIUM_RISK`):** APIs, formularios con persistencia, estados, DB. Queda en `PENDING_REVIEW` para revisión humana obligatoria.
3. **Nivel 3 — Riesgo Crítico (`CRITICAL_RISK`):** Permisos, roles, ledger, tokens, pagos, transmisiones, `broadcast.security_lock` (`HEAL-0002`). Cualquier intento autónomo de la IA es rechazado con `HTTP 403`; requiere aprobación expresa de `SUPER_ADMIN`.
