# Política de Logging Seguro (Cero Secretos en Logs)

- Prohibido registrar contraseñas, tokens JWT/OAuth, códigos MFA, claves de transmisión OBS/WHIP, números de tarjeta o documentos KYC.
- El motor `ingestSecurityEvent` aplica redacción determinista antes de almacenar cualquier detalle.
- Prohibido a cualquier agente de IA o usuario no autorizado eliminar logs de auditoría (`canDeleteLogs: false`).
