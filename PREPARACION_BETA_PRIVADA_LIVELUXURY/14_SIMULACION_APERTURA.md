# 14. Simulación de Apertura Controlada (`private-beta-opening-sim.test.ts`)

Ejecutada contra servidor HTTP local real (`bootstrap(0)`, `PRIVATE_BETA_INVITE_ONLY=true`, `ENFORCE_STRICT_SESSION_AUTH=true`):

| Paso simulado | Resultado observado | Estado |
| --- | --- | --- |
| 1. Emisión/listado/revocación de invitación por anónimo/VIEWER | `401` / `403` | `PASS` |
| 2. Creación de invitación por `ADMIN` (`cohort-c`) | `201` (`status: PENDING`) | `PASS` |
| 3. Registro abierto sin código de invitación | `403 INVITE_CODE_REQUIRED` | `PASS` |
| 4. Intento con otro correo o escalación a `ADMIN` | `403` | `PASS` |
| 5. Registro válido con código único + cookie `HttpOnly` | `201` | `PASS` |
| 6. Reutilización de código ya canjeado | `403` | `PASS` |
| 7. Validación de sesión (`200`) y bloqueo admin (`403`) | `200` / `403` | `PASS` |
| 8. Revocación de invitación por `ADMIN` y bloqueo posterior | `200` en revoke; `403` al usar | `PASS` |
| 9. Revocación de participante y `kycVerified: false` en `MODEL` | `REVOKED` y `kycVerified === false` | `PASS` |

- **Resultado total:** **`29/29 PASS`** (`controlled-beta-engine.test.ts` + `private-beta-opening-sim.test.ts` + `auth-http-security.test.ts`, `2596.6968ms`).
