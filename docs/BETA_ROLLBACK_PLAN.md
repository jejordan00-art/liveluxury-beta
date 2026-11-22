# BETA ROLLBACK PLAN — FASE 48
## CONTROLLED BETA LAUNCH & REAL USER VALIDATION 29.0
### PROCEDIMIENTO DE CONTENCIÓN, ROLLBACK DE EMERGENCIA Y RESTAURACIÓN RÁPIDA

---

### 1. DISPARADORES DE ROLLBACK (ROLLBACK TRIGGERS)

El comité de incidentes declarará rollback inmediato si se presenta cualquiera de las siguientes condiciones:
1. **Brecha de Privacidad o Acceso de Menores (P0):** Falla en la validación de mayoría de edad 18+ o exposición de datos personales no anonimizados.
2. **Inestabilidad Crítica de Streaming (P1 continuo):** Más del 15% de las sesiones de video con estado `CRITICAL` (> 800 ms de latencia o > 5% de paquetes perdidos) durante más de 10 minutos.
3. **Corrupción Contable en Ledger:** Cualquier discrepancia aritmética entre débitos y créditos en el saldo de tokens.
4. **Fuga de Fondos Reales:** Detección de cualquier intento de llamada a endpoints de producción bancaria.

---

### 2. PROTOCOLO DE EJECUCIÓN DEL ROLLBACK (< 3 MINUTOS)

```mermaid
flowchart TD
    A[Disparador P0/P1 Detectado] --> B[Activar Kill-Switch en Feature Flags]
    B --> C[Cortar Conexiones WebRTC / Standby Neutro]
    C --> D[Drenar Conexiones de API]
    D --> E[Revertir Contenedores a Última Imagen Estable Tagged N-1]
    E --> F[Restaurar Snapshot de Base de Datos si hubo corrupción]
    F --> G[Verificación de Integridad y Notificación a Usuarios Piloto]
```

#### Paso 1: Aislamiento Inmediato (T + 0 min)
- Desactivar banderas `webrtc_streaming` y `private_shows` mediante endpoint de emergencia.
- La interfaz mostrará automáticamente la pantalla de mantenimiento seguro con mensaje informativo neutral.

#### Paso 2: Conmutación de Versión (T + 1 min)
- Reversión del tráfico en el proxy reverso a la versión previa validada (Blue/Green o Tag `release-fase-47`).
- Migraciones de base de datos son retrocompatibles (backward-compatible) y no destruyen esquemas existentes.

#### Paso 3: Auditoría y Descongelamiento (T + 3 min)
- Ejecución automatizada de la suite de pruebas (`npm test`) en el entorno revertido.
- Reapertura gradual comenzando por la Cohorte A (Interna).
