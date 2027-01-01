# 06. Versionamiento y Release Management

- **Esquema:** Semantic Versioning (`MAJOR.MINOR.PATCH`) + sufijos pre-release para candidatos beta (`RC-145-BETA-SANDBOX-1` / `1.0.0-beta`).
- **Convención de ramas y commits:**
  - `master`: rama protegida (sin push directo ni merge automático).
  - `feat/*`, `fix/*`, `chore/*`: ramas de trabajo con commits convencionales (`feat(...)`, `fix(...)`, `test(...)`, `docs(...)`, `chore(...)`).
- **Aprobación de Release Candidate:** Requiere `ci-verify` en verde (`0` fallos, `0` skipped), paridad HTML `True`, flags sandbox intactos, `PROJECT_STATE.md`/`DECISIONS.md` actualizados y aprobación explícita antes de crear tag o merge a `master`.
