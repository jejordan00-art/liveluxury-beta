"""
apps/ai-service/app/schemas.py
Esquemas Pydantic v2 para peticiones y respuestas del microservicio de IA - Fase 18.A
"""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: Literal["healthy", "degraded", "down"]
    version: str
    circuit_breaker_open: bool
    uptime_seconds: float


class MetricsResponse(BaseModel):
    requests_total: int
    errors_total: int
    circuit_trips: int
    uptime_seconds: float


class CircuitBreakerRequest(BaseModel):
    trip: bool = Field(..., description="True para abrir el circuito de emergencia, False para resetear")


class TextInspectRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000, description="Texto no confiable a inspeccionar")
    context: Optional[Literal["chat", "profile", "support"]] = "chat"
    user_id: Optional[str] = None


class TextInspectResponse(BaseModel):
    flagged: bool
    categories: List[str]
    confidence: float
    suggested_action: Literal["ALLOW", "FLAG", "BLOCK"]
    reason: Optional[str] = None
    processing_time_ms: float
