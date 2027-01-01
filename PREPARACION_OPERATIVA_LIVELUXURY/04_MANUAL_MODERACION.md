# 04. Manual de Moderación y Trust & Safety (`MODERATOR`)

- **Objetivo:** Proteger a espectadores, modelos y estudios frente a acoso, suplantación, abuso, fraude o infracciones graves.
- **Permisos necesarios:** Rol `MODERATOR` (`ADMIN`/`SUPER_ADMIN` en escalamientos).
- **Procedimiento (10 pasos):**
  1. Recepción en `OperationalSafetyService.submitReport` -> 2. Clasificación -> 3. Evaluación de riesgo -> 4. Asignación -> 5. Investigación (solo evidencia necesaria) -> 6. Decisión -> 7. Medida (`moderateReport` / `applyUserRestriction`) -> 8. Notificación -> 9. Registro en bitácora inmutable -> 10. Escalación a `ADMIN` si involucra fraude financiero, menores, suplantación grave o apelación.
- **Acciones prohibidas:** Modificar saldos, aprobar retiros, ver finanzas globales (`403`), alterar sus propios registros de auditoría (`403`).
