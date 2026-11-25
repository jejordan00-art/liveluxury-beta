# Playbooks Operativos de Respuesta a Incidentes

1. **Playbook ATO:** Correlacionar -> Alertar -> Revisión humana -> Restablecimiento de sesión/MFA (nunca auto-ban permanente).
2. **Playbook Stream Key Comprometida:** Revocar hash SHA-256 -> Rechazar ingesta (`403`) -> Emitir nueva clave.
3. **Playbook Fuga de Secreto:** Detectar -> Enmascarar -> Rotar credencial -> Auditar accesos.
4. **Playbook Prompt Injection IA:** Bloquear (`403`) -> Registrar evento `P0` -> Notificar al equipo de seguridad.
