# Especificación FASE 8.A — Salas y Pagos Frontend (Público, Privado y Billetera DEMO)

## 1. Alcance y Arquitectura de Pantallas
- `/rooms/[id]`: Sala de transmisión pública.
  - Reproductor de video WebRTC (LiveKit simulado).
  - Feed de chat accesible con filtro anti-spam y mensajes de sistema.
  - Panel lateral de propinas rápidas (`QuickTipPanel`) con paquetes predefinidos (10, 25, 50, 100 créditos TEST).
  - Botón de solicitud de privado con divulgación de tarifa por minuto.
- `/private/session/[id]`: Sala de show privado 1-a-1.
  - Conexión bidireccional y contador de minutos en tiempo real gobernado por servidor.
  - Alerta visible y auditiva cuando restan menos de 2 minutos de saldo.
  - Botón de terminación manual de privado (`Alt+Q` o clic).
- `/wallet`: Billetera virtual de créditos TEST.
  - Balance actual en créditos TEST y equivalencia orientativa.
  - Paquetes de recarga TEST (100, 500, 1000 créditos).
  - Historial de transacciones de doble entrada (recargas, propinas, minutos consumidos).

## 2. Contratos TypeScript y Tipos de Datos
- `PublicRoomState`: Estado de la sala pública (`STREAMING`, `OFFLINE`, `RESTRICTED`).
- `ChatMessage`: Mensaje con id, emisor, rol, texto, propina opcional y timestamp.
- `QuickTipOption`: Créditos, etiqueta y mensaje predeterminado.
- `PrivateSessionState`: Estado de show privado (`ACTIVE`, `LOW_BALANCE_WARNING`, `ENDED`).
- `WalletLedgerEntry`: Movimiento de billetera (`CREDIT`, `DEBIT`, tipo de operación y saldo resultante).

## 3. Accesibilidad y Ergonomía WCAG 2.2 AA
- Chat con contenedor `role="log"` y `aria-live="polite"`.
- Contador de privado anunciado periódicamente o en umbrales de bajo saldo (`role="timer"`, `aria-atomic="true"`).
- Paquetes de propina con etiquetas accesibles claras indicando el costo exacto.

## 4. Reglas de Negocio Inmutables
- Cero dinero real en recargas (100% créditos TEST).
- Cero grabación de video en privado ni público.
- Validación de saldo previo al ingreso de show privado (mínimo 1 minuto).
