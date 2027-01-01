# 03. Auditoría de Términos y Condiciones

## Evidencia Técnica y Documental
- **Backend:** `apps/api/src/legal/legal-acceptance.ts` (`LegalAcceptanceService`) publica la versión `1.0.0-beta` de `TERMS_AND_CONDITIONS` con `requiresLegalReview: true`, exige `explicitlyAccepted === true`, rechaza versiones obsoletas (`409 STALE_DOCUMENT_VERSION`) y guarda historial inmutable por usuario con aislamiento BOLA/IDOR (`403 FORBIDDEN_FOREIGN_LEGAL_HISTORY`).
- **Frontend:** `platform_showcase.html` e `index.html` (paridad binaria `True`) exponen `#modal-legal-doc` (`openLegalDocumentModal('terms')`) desde navegación, pie de página y casillas desmarcadas en el formulario de registro.

## Cobertura de Cláusulas en el Borrador `1.0.0-beta`
- **Incluidos en resumen preliminar:** Edad 18+, roles (`VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`), tokens/pagos/liquidaciones/comisiones/suscripciones/reembolsos, conducta, propiedad intelectual y suspensión.
- **Pendientes de redacción jurídica completa y vinculante:** Limitaciones de responsabilidad detalladas, resolución de controversias, arbitraje y jurisdicción aplicable (marcados literalmente como `[PENDIENTE DE REVISIÓN JURÍDICA]`).

- **Estado:** `NEEDS_LEGAL_REVIEW` (mecanismo técnico `PASS`; texto jurídico preliminar no aprobado).
