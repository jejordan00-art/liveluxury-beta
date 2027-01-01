# 13. Riesgos Residuales

1. **`OBS-FE-01` (`MEDIUM` / `ACCEPTED_RISK` en beta privada):** `platform_showcase.html` e `index.html` permanecen como HTML monolítico de ~`3.14 MB` (`3,297,054+` bytes); dividirlo ahora conllevaría riesgo innecesario de regresión sobre 131 vistas.
2. **Persistencia en memoria cuando no hay DB en vivo:** En modo local/staging sin Cloud SQL ni Redis conectados, los datos de prueba no persisten entre reinicios del contenedor.
3. **Dependencia de revisión jurídica:** Los textos `1.0.0-beta` siguen sujetos a revisión y aprobación formal por abogados (`requiresLegalReview: true`).
