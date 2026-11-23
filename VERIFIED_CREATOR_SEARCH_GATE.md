# Gatekeeper de Elegibilidad de Creadores (18+ USC § 2257)

## 1. Condiciones Mandatorias de Elegibilidad
Todo creador debe superar sin excepción:
1. `isAgeVerified === true`: Mayoría de edad acreditada con inspección 18 U.S.C. § 2257 y Ley 679/2001.
2. `identityStatus === 'VERIFIED'`: Documentación y liveness biométrico aprobados por Sumsub/Veriff.
3. `accountStatus === 'ACTIVE'`: Cuenta no suspendida temporal ni definitivamente.
4. `moderationStatus === 'CLEAR'`: Cero sanciones graves activas.

Si cualquiera de estas 4 condiciones falla, el creador queda excluido por el backend tanto de los índices de búsqueda como de las recomendaciones.
