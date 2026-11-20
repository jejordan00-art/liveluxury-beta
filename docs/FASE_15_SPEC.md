# FASE 15: Especificación de Sesiones Privadas por Minuto TEST

## 1. Objetivos del Módulo
- Gestionar el ciclo de vida completo de shows privados exclusivos (1 a 1) entre un espectador y una modelo.
- Implementar cobro por minuto gobernado de manera autoritativa por el servidor (Server-Authoritative Billing), impidiendo manipulaciones de tiempo o saldo desde el cliente.
- Asegurar aislamiento estricto de la sala WebRTC y corte inmediato automático en caso de agotamiento de saldo.

## 2. Máquina de Estados de Sesión Privada
- `REQUESTED`: Solicitud enviada por el espectador. Requiere validación de saldo mínimo (al menos 1 minuto a la tarifa fijada por la modelo).
- `ACCEPTED`: Aceptación explícita por la modelo titular.
- `DECLINED`: Rechazo por la modelo o expiración de tiempo de respuesta (timeout de 30 segundos).
- `IN_PROGRESS`: Ambos participantes conectados en la sala privada exclusiva. El reloj del servidor inicia el conteo activo.
- `PAUSED`: Pausa voluntaria de privacidad o reconexión de red (el cobro se congela durante la pausa).
- `COMPLETED`: Finalización voluntaria por parte de la modelo o del espectador.
- `TERMINATED_INSUFFICIENT_FUNDS`: Terminación forzada y desconexión inmediata por el servidor al no disponer de saldo para el siguiente minuto.

## 3. Invariantes de Seguridad y Negocio
- **Autoridad Exclusiva del Servidor**: El cómputo del tiempo transcurrido y la deducción de créditos TEST se efectúa exclusivamente en el backend.
- **Integración con Ledger de Doble Entrada**: Cada minuto transcurrido liquida un asiento contable balanceado ($\sum \text{Débitos} = \sum \text{Créditos}$) con reparto 80% modelo / 20% plataforma.
- **Sala Aislada (1 a 1)**: La sala privada solo emite tokens para el espectador y la modelo de la sesión. Ningún tercero puede unirse o suscribirse.
- **Invariante de No Grabación (`record: false`)**: Todo token efímero emitido para la sala privada prohíbe terminantemente la grabación de medios.
- **100% Créditos TEST**: Sin dinero fiduciario ni procesadores externos antes de Fase 22.

## 4. Criterios de Aceptación
- Motor puro con ciclo de vida, ticks de cobro por minuto, detección de saldo insuficiente y corte automático.
- Pruebas unitarias completas que verifiquen transición de estados, cobro exacto y desconexión por fondos insuficientes.
