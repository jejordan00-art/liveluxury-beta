# 07. Gestión de Incidentes y Escalamiento

- **Flujo (`ControlledBetaLaunchEngine`):** Identificación -> Registro (`recordIncident`) -> Clasificación (`P0`–`P3`) -> Contención (`revokeToken`, `revokeInvitation`, flags en `false`) -> Investigación -> Recuperación (`DRP`) -> Validación -> Cierre y Post-Mortem.
- **Matriz de escalamiento y tiempos objetivo propuestos (no contractuales):**
  - `P0` (fuga datos, fallo 18+, inconsistencia ledger, caída total): Escalamiento inmediato a `SUPER_ADMIN` / Responsable Técnico (objetivo propuesto: <= 15 min).
  - `P1` (fallo auth/chat/degradación crítica): `ADMIN` / SRE (objetivo propuesto: <= 1 h).
  - `P2` / `P3` (errores menores UX/soporte): Soporte / Moderación (objetivo propuesto: <= 4 h / 24 h).
