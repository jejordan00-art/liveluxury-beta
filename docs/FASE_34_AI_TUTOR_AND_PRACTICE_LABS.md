# Fase 34 — Creator AI Tutor y Laboratorios de Práctica Interactiva

### 1. Arquitectura del Creator AI Tutor (RAG Educativo)

El **Creator AI Tutor** es el profesor virtual interactivo que acompaña al creador durante su formación.

#### A. Principios de Respuesta y Guardrails
- **Grounding Estricto**: El tutor solo responde consultas basadas en documentación técnica autorizada (OBS Studio, Creator OS, WebRTC SFU, iluminación, audio y seguridad).
- **Prohibición de Alucinación**: Si una función no existe o no está documentada, el tutor declara: *"No dispongo de información oficial sobre esa configuración en la base de conocimiento de LiveLuxury"*.
- **Aislamiento de Privacidad**: El tutor nunca tiene acceso a documentos de identidad, chats privados, contraseñas ni datos bancarios de los usuarios.

#### B. Banco de Respuestas y Documentos Indexados
1. *Configuración Óptima de OBS Studio*: Resolución 1080p60 a 4500-6000 kbps (CBR), codec NVENC o x264 (veryfast), audio AAC 48 kHz estéreo a 160 kbps, keyframe interval de 2 segundos para WebRTC/WHIP.
2. *Esquema de Iluminación Clave de 3 Puntos*: Luz principal (Key Light) a 45°, luz de relleno (Fill Light) para suavizar sombras y luz de fondo (Back Light / Rim) para separación del sujeto.
3. *Microfonía y Prevención de Ruido*: Uso de patrón cardioide a 15-20 cm de la boca, ganancia ajustada a picos de -6 dBFS (sin superar -3 dBFS para evitar recorte) y filtro supresor de ruido RNNoise/Speex.
4. *Seguridad Digital*: Activación de passkeys/MFA, geobloqueo regional de Colombia (ciudades de residencia) y desconfianza ante correos con enlaces externos sospechosos.

---

### 2. Laboratorio de Práctica Interactiva (Practice Lab)
Los ejercicios prácticos no ejecutan comandos destructivos en la máquina del estudiante; en su lugar, utilizan simuladores de alta fidelidad:
- **Simulador de Perfil OBS Studio**: El estudiante ingresa resolución, bitrate, FPS y códec. El evaluador valida si la combinación es óptima para su ancho de banda declarado.
- **Simulador de Exposición y Balance de Blancos**: Pruebas con imágenes de muestra para ajustar temperatura Kelvin (3200K a 5600K) y exposición (-2 EV a +2 EV).
- **Simulador de Detección de Phishing**: Presentación de 3 ejemplos de mensajes; el estudiante debe clasificar cuáles son intentos de ataque y cuáles son notificaciones legítimas del sistema.
- **Simulador de Geobloqueo**: Configuración de reglas por ciudad en el panel del creador para comprobar que los espectadores de su área geográfica queden bloqueados antes de iniciar el stream.

---

### 3. Evaluación Automática y Revisión Humana
- Los ejercicios prácticos estructurados son evaluados en milisegundos mediante reglas deterministas.
- Cada intento fallido proporciona una explicación detallada del error con enlace directo a la lección donde se enseña el concepto.
- Si un estudiante disputa un resultado, puede solicitar revisión humana a través de la consola de soporte de la academia.
