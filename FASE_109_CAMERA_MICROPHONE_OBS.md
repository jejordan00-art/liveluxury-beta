# FASE 109 — CAMERA, MICROPHONE & OBS INTEGRATION (90.0)

## 1. Vista Previa Local (Sin Emisión Pública)
- `startLocalPreview` / `updateLocalPreview`: usa dispositivos sintéticos o `navigator.mediaDevices.getUserMedia` en navegador, con `publishesPublicly: false`, `createsRoom: false`, `generatesTokens: false`.
- Al detener o desconectarse un dispositivo (`409 DEVICE_DISCONNECTED`), los tracks y sesiones se liberan inmediatamente.
- Permisos denegados (`DENIED`) retornan `422 DEVICE_PERMISSION_DENIED` sin iniciar captura.

## 2. OBS Studio & Claves Protegidas
- `issueOrRotateObsKey` / `getObsKeyMetadata`: almacena hash SHA-256 y previsualización enmascarada (`live_****_xxxx`), con `ingestAllowed: false` mientras `broadcast_enabled=false`.
- Acceso denegado (`403`) a `VIEWER`, `MODERATOR`, `STUDIO`, `ADMIN` ordinario y modelos ajenos.
