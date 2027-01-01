# Decisiones CI/CD — LiveLuxury Beta (PROMPT 38)

- **D324-CI-01:** Se conserva GitHub Actions (`.github/workflows/ci-release-pipeline.yml`) como plataforma CI/CD oficial por estar ya integrada y alineada con el repositorio.
- **D324-CI-02:** Se habilita ejecución en ramas `feat/**` y se añade guarda automática sobre `render.yaml` para impedir activación accidental de pagos reales o transmisiones públicas.
- **D324-CI-03:** No se crean tags definitivos ni se hace merge/push a `master`; el resultado oficial es **`APPROVED WITH OBSERVATIONS`** (remoto `BLOCKED` hasta push autorizado).
