# BETA SCOPE AND FEATURE FLAGS — FASE 48
## CONTROLLED BETA LAUNCH & REAL USER VALIDATION 29.0
### MATRIZ DE ALCANCE FUNCIONAL Y CONTROL GRANULAR DE CARACTERÍSTICAS

---

### 1. PRINCIPIO DE SEGURIDAD Y AISLAMIENTO

La Beta Controlada 29.0 opera bajo el principio de **privilegio mínimo y contención de riesgo**. Ninguna funcionalidad experimental o con impacto financiero real se activa de forma indiscriminada. El núcleo de pagos con dinero real permanece estricto y bloqueado a nivel de código (`HARD_LOCKED: false`), permitiendo únicamente tokens de prueba en sandbox vinculados al dólar estadounidense ($ USD).

---

### 2. MATRIZ DE FUNCIONALIDADES (FEATURE FLAGS POR COHORTE)

| Módulo / Feature Flag | Cohorte A (Interna) | Cohorte B (Modelos) | Cohorte C (Espectadores) | Cohorte D (Estudios) | Cohorte E (Ampliación) | Estado por Defecto |
|---|---|---|---|---|---|---|
| `webrtc_streaming` | ✅ Activo | ✅ Activo | ✅ Activo | ✅ Activo | ✅ Activo | **HABILITADO** |
| `realtime_chat` | ✅ Activo | ✅ Activo | ✅ Activo | ✅ Activo | ✅ Activo | **HABILITADO** |
| `sandbox_tokens` | ✅ Activo | ✅ Activo | ✅ Activo | ✅ Activo | ✅ Activo | **HABILITADO** |
| `private_shows` | ✅ Activo | ✅ Activo | ✅ Activo | ✅ Activo | ⏳ Sujeto a QoE | **HABILITADO** |
| `ai_moderation` | ✅ Activo | ✅ Activo | ✅ Activo | ✅ Activo | ✅ Activo | **HABILITADO** |
| `pwa_mobile` | ✅ Activo | ✅ Activo | ✅ Activo | ✅ Activo | ✅ Activo | **HABILITADO** |
| `creator_studio_os` | ✅ Activo | ✅ Activo | ❌ No aplica | ✅ Activo | ✅ Activo | **HABILITADO** |
| `panic_button_alt_x` | ✅ Activo | ✅ Activo | ❌ No aplica | ✅ Activo | ✅ Activo | **HABILITADO** |
| `real_money_payments` | ⛔ BLOQUEADO | ⛔ BLOQUEADO | ⛔ BLOQUEADO | ⛔ BLOQUEADO | ⛔ BLOQUEADO | **BLOQUEADO (D185)** |
| `ai_copilot_broadcasting` | ✅ Activo | 🟡 Opcional | ❌ No aplica | 🟡 Opcional | ⏳ Fase posterior | **CONDICIONAL** |
| `multi_camera_whip` | ✅ Activo | 🟡 Test Lab | ❌ No aplica | 🟡 Test Lab | ⏳ Fase posterior | **CONDICIONAL** |
| `geo_blocking_advanced` | ✅ Activo | ✅ Activo | ✅ Activo | ✅ Activo | ✅ Activo | **HABILITADO** |

---

### 3. MECANISMO DE ROLLOUT Y KILL-SWITCH

1. **Activación Dinámica en Tiempo Real:** Las banderas pueden conmutarse por API (`POST /api/v1/controlled-beta/feature-flags/update`) sin necesidad de reiniciar procesos ni desplegar nuevo código.
2. **Hard-Lock Inviolable:** Intentar activar `real_money_payments` sin aprobación formal arroja un error `403 Forbidden` (`FORBIDDEN_FLAG_CHANGE: real_money_payments cannot be enabled in controlled beta phase without explicit regulatory & merchant approval`).
3. **Emergency Circuit Breaker:** Si el sistema detecta incidentes P0 de seguridad o degradación masiva de red, el kill-switch apaga instantáneamente `private_shows` y fuerza degradación controlada de video a 720p30 (transcodificación de emergencia).

---

### 4. GOBERNANZA DE ACCESO Y EXPIRACIÓN

- Toda cuenta en la beta requiere un token de invitación válido (`BETA-XXXXXXXX`).
- Cada invitación tiene una validez máxima de 7 días naturales y expira tras su redención.
- Los participantes firman electrónicamente los términos de confidencialidad, mayoría de edad 18+ y acuerdo de pruebas piloto.
