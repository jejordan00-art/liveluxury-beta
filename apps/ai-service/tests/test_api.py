"""
apps/ai-service/tests/test_api.py
Pruebas unitarias para el microservicio FastAPI de IA - Fase 18.A
"""

import os
import sys
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from starlette.testclient import TestClient
from app.main import app
from app import config


class TestAiService(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        config.circuit_breaker_active = False

    def test_health_public(self):
        res = self.client.get("/health")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["status"], "healthy")
        self.assertEqual(data["circuit_breaker_open"], False)
        self.assertIn("uptime_seconds", data)

    def test_auth_rejection(self):
        # Sin cabecera
        res = self.client.get("/metrics")
        self.assertEqual(res.status_code, 401)

        # Clave incorrecta
        res2 = self.client.get("/metrics", headers={"x-internal-ai-key": "invalid_key"})
        self.assertEqual(res2.status_code, 401)

    def test_auth_success_and_metrics(self):
        headers = {"x-internal-ai-key": config.API_KEY}
        res = self.client.get("/metrics", headers=headers)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("requests_total", data)
        self.assertIn("errors_total", data)

    def test_inspect_text_clean_and_flagged(self):
        headers = {"x-internal-ai-key": config.API_KEY}

        # Texto limpio
        res = self.client.post("/api/v1/inspect/text", headers=headers, json={"text": "Hola a todos en la transmisión"})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["suggested_action"], "ALLOW")
        self.assertEqual(res.json()["flagged"], False)

        # Contacto externo sospechoso
        res_flag = self.client.post("/api/v1/inspect/text", headers=headers, json={"text": "Escríbeme al whatsapp privado"})
        self.assertEqual(res_flag.status_code, 200)
        self.assertEqual(res_flag.json()["suggested_action"], "FLAG")
        self.assertEqual(res_flag.json()["flagged"], True)

        # Término prohibido crítico
        res_crit = self.client.post("/api/v1/inspect/text", headers=headers, json={"text": "contenido infantil prohibido"})
        self.assertEqual(res_crit.status_code, 200)
        self.assertEqual(res_crit.json()["suggested_action"], "BLOCK")
        self.assertEqual(res_crit.json()["flagged"], True)

    def test_circuit_breaker_toggle(self):
        headers = {"x-internal-ai-key": config.API_KEY}

        # Activar circuit breaker
        res = self.client.post("/admin/circuit-breaker", headers=headers, json={"trip": True})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["circuit_breaker_open"], True)

        # Health debe reportar degradación
        res_health = self.client.get("/health")
        self.assertEqual(res_health.json()["status"], "degraded")

        # Peticiones de inspección deben responder 503
        res_inspect = self.client.post("/api/v1/inspect/text", headers=headers, json={"text": "test"})
        self.assertEqual(res_inspect.status_code, 503)

        # Resetear circuit breaker
        res_reset = self.client.post("/admin/circuit-breaker", headers=headers, json={"trip": False})
        self.assertEqual(res_reset.status_code, 200)
        self.assertEqual(res_reset.json()["circuit_breaker_open"], False)


if __name__ == "__main__":
    unittest.main()
