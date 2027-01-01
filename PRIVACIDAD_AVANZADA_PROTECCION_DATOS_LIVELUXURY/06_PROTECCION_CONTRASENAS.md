# 06. Protección de Contraseñas (`apps/api/src/auth/password.ts`)

- **Algoritmo:** `scryptSync` (`node:crypto`, longitud de clave `64` bytes) con salt aleatoria de `16` bytes (`randomBytes(16).toString('base64url')`), formato `scrypt$<salt>$<hash>`.
- **Comparación y anti-enumeración:** `timingSafeEqual` en tiempo constante; `verifyPassword` ejecuta `scryptSync` incluso cuando el usuario no existe (`dummy-salt-for-timing`) para evitar fugas por tiempo de respuesta.
- **Política de fortaleza y fuerza bruta:** `isStrongPassword` exige `>= 10` caracteres con letras y dígitos; `auth-controller.test.ts` verifica bloqueo temporal tras `5` intentos fallidos y auditoría sin secretos.
- **Estado:** `PASS` (`0` contraseñas en texto plano en código ni logs).
