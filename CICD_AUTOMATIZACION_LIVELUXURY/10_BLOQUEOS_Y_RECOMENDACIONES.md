# 10. Bloqueos y Recomendaciones

## Bloqueos Externos (`BLOCKED`)
1. **Ejecución remota de GitHub Actions:** Requiere `git push origin feat/cleanup-privacy-legal-rbac` (cuando el propietario autorice) para validar en `ubuntu-latest` los pasos de Semgrep, Trivy FS/Image, Docker build y `actions/upload-artifact@v4`.
2. **Branch Protection en GitHub:** Configurar protección de `master` exigiendo `ci-verify` en verde y revisión humana (`BLOCKED` sin acceso API/UI a GitHub Settings).
3. **DAST (`dast-staging-zap`):** Requiere `workflow_dispatch` con URL de staging activa.

## Recomendaciones
- Fijar versiones exactas en `apps/ai-service/requirements.txt` (lockfile con hashes) antes de producción.
- Evaluar incorporación de ESLint y `tsc --noEmit` tras el cierre de la beta (`DEBT-03`).
- Dictamen de esta fase: **`APPROVED WITH OBSERVATIONS`** (pipeline fortalecido y pruebas locales `1882/1882` + `5/5` aprobadas; corrida remota en GitHub Actions pendiente).
