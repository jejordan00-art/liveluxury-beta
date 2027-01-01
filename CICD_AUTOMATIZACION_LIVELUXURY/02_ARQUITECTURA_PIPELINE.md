# 02. Arquitectura del Pipeline CI/CD (`.github/workflows/ci-release-pipeline.yml`)

## Disparadores
- `pull_request` hacia `master`, `main`.
- `push` hacia `master`, `main`, `feat/**`.
- `workflow_dispatch` (DAST OWASP ZAP opcional sobre `staging_url` y puerta manual `production-gate`).

## Etapas Reales (`ci-verify` -> `dast-staging-zap` / `production-gate`)
1. **Checkout y Setup (Node 22 + Python 3.12):** Prepara entorno reproducible.
2. **Paridad HTML (`cmp -s platform_showcase.html index.html`):** Falla si divergen.
3. **Guarda de Banderas (`render.yaml`):** Verifica presencia de `ENFORCE_STRICT_SESSION_AUTH`, `value: "sandbox"` y `value: "false"`.
4. **Pruebas Node.js (`npm test`):** `0` fallos y `0` omitidas.
5. **Dependencias y Pruebas Python AI:** `pip install -r apps/ai-service/requirements.txt` + `python -m unittest discover -s apps/ai-service/tests`.
6. **Seguridad SAST/SCA/Imagen:** Semgrep (`p/security-audit`), Trivy FS (`vuln,config,secret`), Docker build + Trivy Image (`CRITICAL,HIGH`, `exit-code: 1`).
7. **Artefacto Inmutable:** `git archive` + `.sha256` y subida de checksum con `actions/upload-artifact@v4` (`retention-days: 14`).
8. **Puerta Manual (`production-gate`):** Requiere `environment: production` y aprobación humana explícita.
