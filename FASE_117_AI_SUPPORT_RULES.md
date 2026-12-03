# FASE 117 — REGLAS DEL ASISTENTE IA DE SOPORTE 98.0

1. Se identifica explícitamente como asistente IA (`isAiAssistant: true`), nunca como agente humano.
2. Responde exclusivamente con artículos publicados de la Base de Conocimientos y política real (`broadcastEnabled=false`, máx `1920x1080`).
3. Rechaza con `HTTP 403` solicitudes de aprobar retiros, crear tokens, modificar saldos, activar transmisiones, desactivar moderación o superar `1080p`.
4. Permite escalamiento humano registrado en `ESCALATED` sin inventar agentes conectados (`fabricatedAgents: false`).
