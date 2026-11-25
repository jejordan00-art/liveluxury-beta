# Certificación de Roles, Permisos RBAC/ABAC y Multi-Tenant

- Verificados 10 roles (`VIEWER`, `CREATOR`, `STUDIO`, `AGENCY`, `SUPPORT_AGENT`, `FINANCE_SPECIALIST`, `TRUST_SAFETY_SPECIALIST`, `PRIVACY_DPO`, `ADMIN`, `AI_ASSISTANT`).
- Pruebas activas de anti-IDOR, aislamiento entre estudios (`Prueba 7`) y bloqueo `403` a estudios/agencias intentando leer reportes privados de modelos (`Prueba 8`).
