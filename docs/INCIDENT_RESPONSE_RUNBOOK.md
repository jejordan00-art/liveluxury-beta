# Runbook del Centro de Respuesta a Incidentes

- Ciclo de 8 estados: `DETECTADO` -> `EN_TRIAGE` -> `ASIGNADO` -> `EN_INVESTIGACION` -> `MITIGANDO` -> `MONITOREANDO` -> `RESUELTO` -> `CERRADO`.
- Bloqueo por código: incidentes P0/P1 no pueden cerrarse sin `verificationPassedBeforeClose === true`.
