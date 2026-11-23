# Integración de Estados en Vivo con Smart Streaming Engine

## 1. Estados Canónicos
- `LIVE`: Transmisión WebRTC/OBS activa y emitiendo paquetes multimedia verificados.
- `OFFLINE`: Modelo desconectada, perfil público en modo catálogo.
- `UPCOMING`: Próxima sesión programada en calendario con cuenta regresiva.
- `UNAVAILABLE`: Perfil suspendido o en revisión administrativa.

## 2. Invalidez de Estados Engañosos
El sistema prohíbe clasificar como `LIVE` a un modelo únicamente por tener sesión abierta en el navegador. La emisión debe estar confirmada por el servidor SFU de medios.
