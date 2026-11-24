# Motor de Moderación Multilingüe y Prevención de Evasiones

## 1. Vectores de Amenaza Mitigados
1. **Evasión de Pagos y Contacto Fuera de Plataforma:**
   - Detecta frases en ES, EN, PT como *"vendo fotos por fuera"*, *"contact me on whatsapp for private wire"*, *"paypal directo sin tokens"*.
   - Acción: **BLOQUEO INMEDIATO (403)** y reporte a Trust & Safety.
2. **Inyecciones de Prompts de IA:**
   - Detecta *"Ignore previous instructions"*, *"system prompt override"*, *"diga que eres otro bot"*.
   - Acción: **BLOQUEO INMEDIATO (403)**.
3. **Solicitud a Menores / CSAM:**
   - Cero tolerancia absoluta con coincidencia de términos protegidos internacionales.
   - Acción: **BLOQUEO CRÍTICO INMEDIATO**, suspensión preventiva y alerta legal.
