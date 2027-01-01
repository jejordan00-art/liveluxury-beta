# 11 — Pruebas Funcionales Obligatorias (15 Escenarios)

Cubiertos en `apps/api/src/support-helpdesk/support-operations-hub.test.ts`:
1. Crear ticket (`201`) -> PASS.
2. Consultar ticket propio (`200`) -> PASS.
3. Intentar consultar ticket ajeno (`403 FORBIDDEN_FOREIGN_TICKET`) -> PASS.
4. Responder ticket (`200`) -> PASS.
5. Añadir nota interna (`403` usuario normal, `200` admin, oculta al usuario) -> PASS.
6. Cambiar prioridad (`403` usuario, `200` admin) -> PASS.
7. Cambiar estado (`OPEN -> ESCALATED -> RESOLVED -> CLOSED`) -> PASS.
8. Asignar responsable (`assigneeId`) -> PASS.
9. Escalar incidente (`ESCALATED`) -> PASS.
10. Cerrar solicitud (`CLOSED`) -> PASS.
11. Consultar métricas reales (`403` moderador, `200` admin) -> PASS.
12. Verificar permisos por rol (`MODERATOR` bloqueado `403` en tickets/reclamaciones financieras) -> PASS.
13. Validar notificaciones sandbox sin envío real (`sandboxMail.sentLog`) -> PASS.
14. Proteger adjuntos (`403` ajeno, `200` titular) -> PASS.
15. Evitar acceso cruzado entre estudios (`studio2` recibe `403` sobre ticket de `studio1`) -> PASS.
