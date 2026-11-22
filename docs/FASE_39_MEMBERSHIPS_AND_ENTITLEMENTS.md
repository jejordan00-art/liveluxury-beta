# FASE 39: MEMBRESÍAS, DERECHOS DE ACCESO (ENTITLEMENTS) Y CICLO DE VIDA
## ESPECIFICACIÓN TÉCNICA DEL MOTOR DE SUSCRIPCIONES Y VERIFICACIÓN EN BACKEND

### 1. MODELO DE NIVELES DE MEMBRESÍA (TIERS)
Cada modelo puede habilitar y personalizar sus niveles de suscripción dentro de los rangos autorizados:
- **`FOLLOWER` (Nivel Base - 0 Tokens):** Acceso al perfil público, seguimiento de transmisiones, chat público estándar y notificaciones voluntarias.
- **`SUPPORTER` (Nivel 1 - 100 Tokens/mes):** Insignia de simpatizante en el chat, acceso a publicaciones exclusivas en el feed de la comunidad y descuentos en el menú de propinas.
- **`VIP` (Nivel 2 - 250 Tokens/mes):** Insignia VIP dorada, acceso a galerías y teasers de alta resolución en la bóveda, prioridad de respuesta en mensajes directos (Whispers) y acceso a 1 transmisión grupal VIP mensual.
- **`PREMIUM` (Nivel 3 - 500 Tokens/mes):** Insignia corona diamante, acceso a todos los eventos y transmisiones grupales VIP en vivo, votación en encuestas estratégicas de la modelo, y archivo exclusivo de retransmisiones autorizadas.

### 2. MOTOR DE DERECHOS DE ACCESO (ENTITLEMENT SYSTEM)
La autorización no se basa en banderas del frontend sino en comprobaciones atómicas en backend:
```typescript
interface EntitlementCheck {
  viewerId: string;
  creatorId: string;
  requiredTier: MembershipTier;
  targetResource: 'LIVE_VIP_STREAM' | 'VAULT_GALLERY' | 'COMMUNITY_FEED' | 'EXCLUSIVE_SURVEY';
}
```
Reglas de validación:
1. Comprobar que el espectador tenga la mayoría de edad (18+) y residencia válida (Colombia / Sandbox).
2. Comprobar existencia de suscripción activa con `status === 'ACTIVE'`.
3. Comprobar que la fecha actual sea estrictamente menor a `expiresAt` (ISO 8601 UTC).
4. Comprobar jerarquía de niveles: `PREMIUM >= VIP >= SUPPORTER >= FOLLOWER`.
5. Si la suscripción fue cancelada por el usuario, el acceso se mantiene garantizado hasta `expiresAt` (periodo de gracia prepagado).
6. Si ocurre un contracargo o reembolso fraudulento, el estado pasa a `REVOKED` y el derecho se anula de inmediato.

### 3. CICLO DE VIDA Y PREVENCIÓN DE COBROS DUPLICADOS (IDEMPOTENCIA)
- **Activación:** Se genera una clave de idempotencia única: `SHA256(viewerId + creatorId + tierId + cycleTimestamp)`. Si se reintenta la misma petición dentro de la ventana de 5 minutos, se retorna la suscripción existente sin debitar tokens adicionales.
- **Renovación Automática:** Si `autoRenew === true`, al cumplirse los 30 días se debita el balance del espectador en el ledger existente. Si el saldo es insuficiente, se envía una notificación privada y se concede un periodo de gracia técnico de 48 horas antes de marcar la suscripción como `EXPIRED`.
- **Cancelación Inmediata y Transparente:** La modelo o el espectador pueden desactivar la renovación automática en 1 solo clic. No existen laberintos de cancelación, cuestionarios obligatorios para cancelar ni penalizaciones ocultas.
