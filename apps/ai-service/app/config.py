"""
apps/ai-service/app/config.py
Configuración de entorno y telemetría para el microservicio de IA - Fase 18.A
"""

import os
import time

API_KEY = os.getenv("AI_SERVICE_API_KEY", "test_internal_ai_secret_key_phase18")
SERVICE_VERSION = "1.0.0"
START_TIME = time.time()

# Estado global del interruptor de emergencia (Circuit Breaker administrativo)
circuit_breaker_active = False

# Métricas acumuladas en memoria
metrics_data = {
    "requests_total": 0,
    "errors_total": 0,
    "circuit_trips": 0,
}
