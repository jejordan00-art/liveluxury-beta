# FASE 46 — CREATOR OS MOBILE & NOTIFICATIONS
## ADAPTACIÓN DE CREATOR OS A PANTALLAS TÁCTILES, NOTIFICACIONES WEB PUSH Y RESILIENCIA OFFLINE

### 1. Creator OS Mobile: Navegación Basada en Pantallas Táctiles
En el entorno de escritorio (Fase 29), Creator OS utiliza un paradigma multi-ventana con paneles flotantes arrastrables. En pantallas móviles, este enfoque resulta caótico y propenso a errores táctiles.

**Transformación Mobile-First**:
- Sustitución de ventanas superpuestas por **Navegación Táctil por Pistas (Bottom Sheets / Full-screen Views)**.
- Menú de navegación inferior persistente (Bottom Navigation Bar) adaptado al pulgar con 5 accesos esenciales:
  1. `🏠 Inicio / Dashboard` (KPIs, ganancias del día, estado de sala).
  2. `📹 Transmisión` (Estudio móvil o control remoto OBS).
  3. `💬 Mensajes` (Chat en vivo, Whispers de fans y moderación).
  4. `💼 Finanzas` (Billetera de creadora, comisiones, retiros 4-ojos).
  5. `⚙️ Ajustes` (Privacidad, notificaciones, diagnóstico de cámara).
- Touch targets mínimos garantizados de 48x48 píxeles cumpliendo WCAG 2.2 AA (Criterio 2.5.5).

### 2. Motor de Notificaciones Web Push Discretas
La privacidad de los usuarios y creadores en pantallas bloqueadas de celulares es un requerimiento innegociable de seguridad:

```
[ Evento en Plataforma ] (Propina recibida / Show privado solicitado / Mensaje VIP)
            |
            v
[ Discreet Push Formatter ]
   - ¿Modo Discreto Activo? (Por defecto: SÍ)
   - Título neutro: "LiveLuxury Notificación"
   - Cuerpo neutro: "Tienes 1 actualización pendiente en tu panel de creadora."
   - Metadatos sensibles filtrados: Cero montos en dinero, cero nombres íntimos, cero textos explícitos
            |
            v
[ Web Push Delivery ]
   - Soporte para iOS 16.4+ (PWA en pantalla de inicio)
   - Soporte para Chrome en Android
   - Cifrado de carga útil conforme a RFC 8291 (VAPID / Web Push Encryption)
```

### 3. Resiliencia de Red y Aplicación Shell Offline
- **Application Shell Architecture**: La estructura visual, paleta Midnight Violet, iconografía y textos de navegación se cargan al instante incluso sin conexión.
- **Detección Reactiva de Estado de Red**: Eventos `online` y `offline` con banner no intrusivo en la parte superior.
- **Cola de Peticiones Seguras (Safe Offline Queue)**: Las acciones informativas se posponen para reintento automático. Las acciones financieras críticas (compras, propinas, transferencias) **NUNCA** se reintentan silenciosamente para evitar cobros dobles o duplicidades contables.
