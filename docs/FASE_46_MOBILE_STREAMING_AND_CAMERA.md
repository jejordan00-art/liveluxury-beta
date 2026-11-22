# FASE 46 — MOBILE STREAMING & CAMERA CAPTURE ENGINE
## TRANSMISIÓN DESDE EL CELULAR, CONTROL DE CÁMARA/AUDIO, DIAGNÓSTICO TÉCNICO Y OBS REMOTE

### 1. Mobile Creator Broadcast Studio
El estudio de transmisión móvil permite a las modelos verificadas con KYC (18+ obligatorio) iniciar emisiones en vivo directamente desde su iPhone o teléfono Android sin necesidad de un equipo de escritorio.

```
[ Modelo Adulta Verificada ]
            |
            v
[ Pre-Flight Diagnostic ]
   - Permiso Cámara (Frontal / Trasera)
   - Permiso Micrófono & Nivel de Entrada
   - Medición de Ancho de Banda Móvil (ABR)
            |
            v
[ Captura getUserMedia ] (HTTPS Context)
   - Constraints: { video: { facingMode: 'user', width: 1280, height: 720 }, audio: true }
   - Switch Cámara en Caliente sin desconectar la sala
            |
            v
[ Orquestador WebRTC / WHIP Móvil ]
   - Transmisión en vivo de ultra baja latencia (< 800ms)
   - Adaptación de resolución dinámica ante fluctuaciones de red móvil (4G/5G/WiFi)
            |
            v
[ Manejo de Interrupciones del SO ]
   - Llamada entrante o cambio de app: Pausa cortés y silenciado automático
   - Al cerrar o finalizar: Liberación inmediata de MediaStreamTracks (hardware apagado)
```

### 2. Diagnóstico Técnico de Cámara y Micrófono
El módulo implementa un checklist pre-vuelo:
- Verificación de contexto seguro (`window.isSecureContext === true`).
- Detección de dispositivos disponibles (`navigator.mediaDevices.enumerateDevices()`).
- Prueba de captura con feedback visual (vúmetro de decibelios para micrófono y video preview en tiempo real).
- Manejo estructurado de errores (`NotAllowedError`, `NotFoundError`, `NotReadableError`, `OverconstrainedError`).

### 3. OBS Mobile Remote Panel
Para aquellas modelos que transmiten desde una estación de producción OBS Studio en PC (Fase 18 y Fase 25) pero desean interactuar o gestionar la transmisión desde su smartphone:
- Conexión cifrada a `ObsControlAndOverlaysEngine` mediante tokens de sesión efímeros.
- Cambio táctil de escenas (`Escena Principal`, `Cámara de Detalle`, `Pausa / BRB`, `Privado`).
- Monitoreo en tiempo real de bitrate, fotogramas perdidos (dropped frames) y tiempo transcurrido de show.
- Botón de pánico móvil de emergencia sincronizado con el PC (Alt+P / corte de señal inmediato).
