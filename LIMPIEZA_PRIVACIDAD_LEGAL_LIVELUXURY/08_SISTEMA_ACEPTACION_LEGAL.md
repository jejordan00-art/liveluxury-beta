# 08 — Sistema de Aceptación Legal y Versionado

Implementado en `apps/api/src/legal/legal-acceptance.ts` y montado en `apps/api/src/main.ts`:
- **Endpoints:**
  - `GET /api/v1/legal/documents`: consulta de versiones vigentes (`PRIVACY_POLICY`, `TERMS_AND_CONDITIONS`, `COMMUNITY_GUIDELINES`).
  - `POST /api/v1/legal/accept`: registra aceptación explícita (`explicitlyAccepted === true` obligatorio; `400 EXPLICIT_ACCEPTANCE_REQUIRED` si es falso) con `userId`, `documentType`, `version`, `acceptedAt` y `evidence` (`channel`, `userAgent`).
  - `GET /api/v1/legal/history`: consulta de historial propio (`403 FORBIDDEN_FOREIGN_LEGAL_HISTORY` para terceros; `200` para `ADMIN`/`SUPER_ADMIN`).
- **Inmutabilidad y Re-aceptación:** `rejectHistoryMutation()` retorna `403 IMMUTABLE_LEGAL_HISTORY`; al actualizar versión (`bumpDocumentVersion`, exclusivo `ADMIN`/`SUPER_ADMIN`), `hasAcceptedAllCurrent()` exige nueva aceptación.
- **Frontend:** Casillas desmarcadas por defecto (`#auth-privacy-check`, `#auth-terms-check`) en `#modal-auth` durante el registro.
