"""
apps/ai-service/app/main.py
Microservicio FastAPI auxiliar para tareas de Inteligencia Artificial - Fase 18.A
"""

import time
from fastapi import Depends, FastAPI, Header, HTTPException, status
from . import config
from .schemas import (
    CircuitBreakerRequest,
    HealthResponse,
    MetricsResponse,
    TextInspectRequest,
    TextInspectResponse,
)

app = FastAPI(
    title="Adult Streaming Platform - AI Auxiliary Microservice",
    description="Microservicio interno de IA para moderación asistida, traducción y analítica agregada",
    version=config.SERVICE_VERSION,
)


def verify_internal_key(x_internal_ai_key: str = Header(None)) -> str:
    """Valida la autenticación de servicio a servicio interna con NestJS."""
    if not x_internal_ai_key or x_internal_ai_key != config.API_KEY:
        config.metrics_data["errors_total"] += 1
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Autenticación interna requerida: clave inválida o ausente.",
        )
    return x_internal_ai_key


@app.get("/health", response_model=HealthResponse)
def get_health() -> HealthResponse:
    """Diagnóstico de salud del servicio (accesible para sondas de orquestación)."""
    uptime = time.time() - config.START_TIME
    status_label = "degraded" if config.circuit_breaker_active else "healthy"

    return HealthResponse(
        status=status_label,
        version=config.SERVICE_VERSION,
        circuit_breaker_open=config.circuit_breaker_active,
        uptime_seconds=round(uptime, 2),
    )


@app.get("/metrics", response_model=MetricsResponse, dependencies=[Depends(verify_internal_key)])
def get_metrics() -> MetricsResponse:
    """Métricas operativas del microservicio protegidas por clave interna."""
    uptime = time.time() - config.START_TIME
    return MetricsResponse(
        requests_total=config.metrics_data["requests_total"],
        errors_total=config.metrics_data["errors_total"],
        circuit_trips=config.metrics_data["circuit_trips"],
        uptime_seconds=round(uptime, 2),
    )


@app.post("/admin/circuit-breaker", dependencies=[Depends(verify_internal_key)])
def toggle_circuit_breaker(payload: CircuitBreakerRequest):
    """Interruptor de emergencia administrativo para pausar o restaurar la IA."""
    config.circuit_breaker_active = payload.trip
    if payload.trip:
        config.metrics_data["circuit_trips"] += 1
    return {
        "success": True,
        "circuit_breaker_open": config.circuit_breaker_active,
        "message": "Circuito abierto por emergencia" if payload.trip else "Circuito restaurado",
    }


@app.post("/api/v1/inspect/text", response_model=TextInspectResponse, dependencies=[Depends(verify_internal_key)])
def inspect_text(payload: TextInspectRequest) -> TextInspectResponse:
    """Inspección preliminar asistida de texto no confiable (chat, perfiles o soporte)."""
    config.metrics_data["requests_total"] += 1
    t0 = time.time()

    if config.circuit_breaker_active:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Servicio de IA actualmente deshabilitado por interruptor de emergencia.",
        )

    clean_text = payload.text.lower()
    flagged = False
    categories = []
    suggested_action = "ALLOW"
    reason = None

    # Reglas heurísticas base asistidas por IA preliminar
    critical_terms = ["menor", "underage", "child", "infantil", "doxx", "tarjeta", "cvv", "whatsapp", "telegram"]
    for term in critical_terms:
        if term in clean_text:
            flagged = True
            categories.append(f"policy_violation_{term}")
            if term in ["menor", "underage", "child", "infantil"]:
                suggested_action = "BLOCK"
                reason = "Detección crítica de seguridad infantil o término prohibido."
                break
            else:
                suggested_action = "FLAG"
                reason = "Intercambio de contacto o dato financiero sospechoso detectado."

    processing_time = round((time.time() - t0) * 1000, 2)

    return TextInspectResponse(
        flagged=flagged,
        categories=categories,
        confidence=0.95 if flagged else 0.99,
        suggested_action=suggested_action,
        reason=reason or "Contenido preliminarmente analizado sin infracciones evidentes.",
        processing_time_ms=processing_time,
    )
