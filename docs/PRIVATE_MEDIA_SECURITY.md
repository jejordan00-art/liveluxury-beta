# Seguridad de Contenido y Medios Privados

- Registro de activos privados con hash SHA-256 y lista explícita `authorizedViewerIds`.
- Cualquier solicitud de un usuario que no sea propietario ni espectador autorizado es bloqueada (`PRIVATE_MEDIA_ACCESS_DENIED`) y registrada como evento `P1`.
