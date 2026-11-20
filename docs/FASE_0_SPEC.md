# Especificación FASE 0.A — Alcance, MVP, Roles y Criterios de Aceptación

## 1. Alcance del MVP
- **Mercado Core**: Colombia como sede principal y jurisdicción base. Países externos bloqueados por defecto hasta validación legal/fiscal.
- **Modalidades**: 
  1. Público gratuito (visualización abierta para usuarios verificados en edad + chat/propinas con créditos TEST).
  2. Privado 1-a-1 por minuto (tarifa explícita en créditos TEST, aceptación requerida del modelo, reloj y cobro en backend).
- **Entorno inicial**: 100% simulado/sandbox (tokens demo, sin pasarelas de pago reales, sin IA externa activa).

## 2. Definición de Roles y Permisos (RBAC)
1. **ANONYMOUS**: Acceso exclusivo a landing neutra y pantalla de verificación de edad (`AgeGateScreen`). Sin acceso a streaming ni perfiles.
2. **VIEWER (Espectador)**: Mayor de 18 años verificado, visualización de directos públicos, compra de créditos TEST, propinas, solicitud de privados, favoritos.
3. **MODEL (Creadora/Modelo)**: Mayor de 18 años con verificación de identidad (KYC) y consentimiento 2257/equivalente aprobado. Acceso a Studio, control de emisión, fijación de tarifas de privado, historial de ingresos y bloqueo de usuarios.
4. **MODERATOR / ADMIN**: Auditoría de transmisiones en vivo, revisión de reportes, bloqueo de cuentas/salas, control de países autorizados y conciliación de ledger.

## 3. Matriz de Estados Principales
- **UserAgeVerification**: `PENDING`, `VERIFIED_ADULT`, `REJECTED`, `GEO_BLOCKED`.
- **ModelKYC**: `NOT_SUBMITTED`, `SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `SUSPENDED`.
- **StreamRoom**: `OFFLINE`, `PREPARING`, `LIVE_PUBLIC`, `LIVE_PRIVATE`, `PAUSED`, `TERMINATED`.
- **PrivateSession**: `REQUESTED`, `ACCEPTED`, `ACTIVE_BILLED`, `COMPLETED`, `CANCELLED`, `DISPUTED`.
- **LedgerTransaction**: `PENDING_RESERVE`, `COMMITTED`, `ROLLBACK`, `REFUNDED`.

## 4. Dependencias Técnicas Clave (Fase 1 en adelante)
- **Frontend**: Next.js (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons, Radix UI.
- **Backend Core**: NestJS, TypeScript, Prisma ORM, PostgreSQL 16, Redis 7 (gestión de sesiones/presencia).
- **Media Engine**: LiveKit WebRTC (SFU self-hosted / cloud evaluado).
- **Auxiliar IA (Fase 18+)**: Python 3.11+, FastAPI (solo inferencia y moderación textual asíncrona, sin atribución financiera).

## 5. Criterios de Aceptación de FASE 0.A
- [x] MVP y límites funcionales delimitados estrictamente.
- [x] Roles y jerarquía RBAC definidos en el servidor.
- [x] Estados finitos para usuarios, salas, privados y transacciones documentados.
- [x] Reglas de seguridad (edad, geo-bloqueo, ledger demo) consagradas sin dependencias instaladas.
