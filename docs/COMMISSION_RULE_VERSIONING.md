# Versionado de Reglas Comerciales de Comisión

- Cada regla guarda `ruleId`, `version`, `effectiveFromUtc`, `effectiveToUtc` y porcentajes. Las operaciones históricas se auditan siempre contra la versión vigente en su fecha, nunca recalculadas retroactivamente.
