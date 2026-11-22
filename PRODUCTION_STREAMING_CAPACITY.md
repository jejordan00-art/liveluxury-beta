# PRODUCTION STREAMING CAPACITY & ADMISSION CONTROL
## PRODUCTION OPERATIONS & COMMERCIAL LAUNCH MANAGEMENT 30.0
### PLANIFICACIÓN DE CAPACIDAD AUDIOVISUAL, MODELOS Y ESPECTADORES CONCURRENTES

---

### 1. LÍMITES DE CAPACIDAD COMPROBADOS (BASELINE 1 Gbit/s DEDICADO)

- **Ancho de Banda Asignado:** 1,000 Mbps simétricos no medidos en nodo dedicado Hetzner AX52.
- **Consumo Promedio por Espectador (1080p60 WebRTC):** 4,120 kbps (video) + 64 kbps (audio Opus) = ~4.18 Mbps.
- **Consumo con ABR Adaptativo (Mezcla de perfiles):**
  - 1080p60: 4,180 kbps (60% de espectadores en fibra/cable)
  - 720p30: 2,100 kbps (30% de espectadores en móviles 4G)
  - 480p30 / Solo Audio: 850 kbps (10% de espectadores en redes degradadas)
  - **Bitrate Ponderado Medio:** ~3.22 Mbps por espectador conectado.

### 2. MATRIZ DE ADMISIÓN CONTROLADA

| Nivel de Concurrencia | Espectadores Activos | Salas Simultáneas | Tráfico Estimado | Utilización de Red | Estado de Admisión |
|---|---|---|---|---|---|
| **Régimen Nominal (MVP)** | 100 - 250 | 5 - 10 | 320 - 805 Mbps | 32% - 80% | ✅ ADMISIÓN LIBRE |
| **Límite Comprobado** | 300 | 15 | 966 Mbps | 96.6% | ⚠️ CAPACIDAD MÁXIMA NODO |
| **Umbral de Sobrecarga** | > 350 | > 20 | > 1,120 Mbps | > 100% (Saturación) | ⛔ ADMISIÓN BLOQUEADA |

### 3. MECANISMO DE CONTROL DE ADMISIÓN

La función `checkCapacityAdmission(viewers, rooms)` del motor `ProductionOperationsEngine` rechaza de forma preventiva nuevas salas o conexiones si se superan los límites del nodo actual, impidiendo caídas en cascada y protegiendo las transmisiones ya en curso.
