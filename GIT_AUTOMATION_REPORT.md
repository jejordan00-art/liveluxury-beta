# Git Branch & Pull Request Automation Report 32.0

- **Rama Base:** `master` (protegida contra push directo de agentes).
- **Nomenclatura de Ramas de Mantenimiento:** `fix/ai-maintenance-[id]` o `chore/dep-update-[pkg]`.
- **Procedimiento de Reversión (Rollback):** `git checkout master && git branch -D [branch]` permitiendo descartar cambios en menos de 30 segundos si la revisión humana los rechaza.
