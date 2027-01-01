# 09. Estado Real de las Seis Cuentas y Matriz RBAC

| Rol | Funciones permitidas (verificadas) | Restricciones / Bloqueos verificados (`403` / oculto) |
| --- | --- | --- |
| `VIEWER` | Landing 18+, catálogo, chat/sala autorizada, billetera propia, propinas sandbox, tickets propios, historial legal propio | Bloqueado en `handleFaucet`, `reconcileAll`, logs globales, `#admin-only-wallet-tools`, transacciones/tickets/denuncias ajenas (`403`) |
| `MODEL` | Creator Studio, perfil artístico, KYC, tokens publicación (si KYC `VERIFIED`), ganancias 80%, contratos agencia, tickets propios | Bloqueado en herramientas admin, conciliación (`403`), emisión sin KYC (`403`) y recursos de otras modelos (`403`) |
| `STUDIO` | Panel estudio, modelos vinculadas, tickets propios aislados por estudio | Bloqueado en tickets de otros estudios (`403`), transacciones ajenas (`403`) y conciliación/admin (`403`) |
| `MODERATOR` | Consola HITL, denuncias, bloqueos, sanciones proporcionales | Bloqueado en `reconcileAll` (`403`), `handleFaucet` (`403`) y configuración global |
| `ADMIN` | Revisión KYC, conciliación financiera, bitácora auditoría, gestión tickets internos, simulador VIP/faucet sandbox | Sujeto a auditoría inmutable (`403 IMMUTABLE_AUDIT_LOG` si intenta alterar historial) |
| `SUPER_ADMIN` | Control total de plataforma, vista de seguridad `Fase 133`, conciliación y gobierno global | Restringido en producción real por flags `REAL_PAYMENTS_ENABLED=false` y `BROADCAST_ENABLED=false` |
