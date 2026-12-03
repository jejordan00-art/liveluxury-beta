# FASE 125 — BROADCAST SECURITY, 6-ROLE RBAC & AI COPILOT GUARDRAILS

## 1. Matriz de Roles (6 Roles)
- **MODEL:** opera su propio `modelId` (`403` en acceso cruzado entre modelos).
- **STUDIO:** opera modelos en `assignedModelIds`; requiere `modelAuthorized=true` para activar dispositivos (`403` sin autorización).
- **VIEWER:** solo lectura pública segura (`OFFLINE_SAFE`, sin IDs de dispositivos ni llaves); `403` en mutaciones o auditoría.
- **MODERATOR:** puede ejecutar `moderateStreamSafety` (pausa de seguridad); `403` en dispositivos/OBS/política global.
- **ADMIN:** requiere permiso explícito `broadcast.manage_global` para políticas globales (`403` sin permiso); `403` en cámara/preview y `security_lock`.
- **SUPER_ADMIN:** requiere `broadcast.security_lock` para bloqueo crítico; `403` en activación de cámara privada.

## 2. Copiloto IA 106.0
- `RECOMMEND_SETUP` retorna asesoría `advisoryOnly=true`, `canExecuteHardwareOrLiveActions=false`.
- `ENABLE_CAMERA`, `ENABLE_MIC`, `START_STREAM`, `FORCE_4K`, `EMIT_FAKE_TOKENS` retornan HTTP `403`.
