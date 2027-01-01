# 09. Protocolo de Soporte para Usuarios Piloto

- **Canal implementado:** `SupportOperationsHub` (`apps/api/src/support-helpdesk/support-operations-hub.ts`) con Centro de Ayuda de 12 categorías y tickets aislados por usuario/estudio, notas internas ocultas al usuario (`[]`) y adjuntos protegidos (`403`).
- **Categorías cubiertas:** Acceso y cuenta, recuperación, navegación, chat, streaming de prueba, perfil, billetera sandbox, denuncias (`OperationalSafetyService`), privacidad (DSR en `DataGovernanceEngine`) e incidentes de seguridad.
- **No se inventan correos ni dominios oficiales:** Cualquier canal SMTP externo sigue pendiente de alta (`PROD-03`) y confirmación legal (`COMP-01`).
