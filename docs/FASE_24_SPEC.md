# FASE 24: Especificación de Piloto Controlado y Expansión Gradual

## 1. Objetivos del Módulo
- Proveer un motor de orquestación de despliegue controlado (*Canary Rollout*) y habilitación progresiva de características (`PilotRolloutEngine`).
- Implementar cohortes de acceso anticipado (*Allowlist / Early Access*) para modelos con verificación KYC aprobada y espectadores adultos en Colombia (`CO`).
- Establecer compuertas de salud operativas (*Health Gates*) que supervisen en tiempo real tasas de error, deserciones de transmisión, escalamientos a soporte y latencia.
- Disponer de un mecanismo de **reversión automática de emergencia (*Auto-Rollback*)** que desactive características experimentales de forma inmediata ante cualquier degradación o transgresión crítica de seguridad.

## 2. Invariantes de Negocio, Territorio y Cumplimiento
- **Restricción Territorial Inviolable (Colombia CO)**:
  - Durante toda la fase de piloto, el acceso a transmisiones y salas está circunscrito de forma estricta a usuarios ubicados en Colombia (`CO`). Todo intento de participación internacional es denegado con código `TERRITORIAL_RESTRICTION_ACTIVE`.
- **Exclusión Absoluta de Menores de Edad**:
  - Ningún usuario puede ingresar al piloto sin haber superado previamente la verificación estricta de mayoría de edad (`isAgeVerified = true`).
- **Verificación KYC Obligatoria para Emisión**:
  - Únicamente las modelos con verificación de identidad y consentimiento aprobados (`KYC_VERIFIED`) pueden ser asignadas a las cohortes de emisión del piloto (`ALPHA_CREATORS`).
- **Compuertas de Salud (*Health Gates*) y Auto-Rollback**:
  - Si la tasa de errores de la plataforma supera el 2.0% o la tasa de desconexión anómala de streams supera el 10%, el sistema conmuta automáticamente a estado `EMERGENCY_ROLLBACK`, pausando la admisión de nuevos usuarios y revocando accesos a funciones en fase de prueba.

## 3. Cohortes de Despliegue
- `ALPHA_CREATORS`: Creadoras pioneras con verificación KYC completa para validar el flujo completo de emisión y privados por minuto.
- `BETA_TESTERS`: Espectadores mayores de edad invitados formalmente para validar chat, recargas TEST en Sandbox y fluidez WebRTC.
- `GENERAL_PILOT`: Apertura gradual por porcentaje de tráfico (10%, 25%, 50%, 100%) dentro de Colombia.
- `PUBLIC_LAUNCH`: Fase final de disponibilidad general una vez cerradas todas las compuertas de seguridad y cumplimiento.

## 4. Criterios de Aceptación
- Motor `PilotRolloutEngine` con gestión de banderas de funcionalidad (*Feature Flags*), evaluación de elegibilidad y compuertas de salud.
- Pruebas unitarias completas con 100% de éxito en Node.js.
