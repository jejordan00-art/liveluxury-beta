# 05 — Panel Administrativo de Soporte

- **Capacidades cubiertas en backend (`SupportOperationsHub` + `EnterpriseSupportHelpdeskEngine`):**
  - Consulta de tickets, asignación de responsables (`assigneeId`), cambio de prioridad (`LOW..CRITICAL`), cambio de estado (`OPEN..CLOSED`), escalación (`ESCALATED`), respuestas y notas internas (`addInternalNote`).
  - **Privacidad de notas internas:** `sanitizeForActor` vacía `internalNotes` (`[]`) cuando el solicitante no pertenece a `MODERATOR`/`ADMIN`/`SUPER_ADMIN`.
