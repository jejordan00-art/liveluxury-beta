# 13 — Riesgos y Bloqueadores Abiertos

## Bloqueadores Críticos (Impiden Producción Comercial)
1. **PROD-01 (Pagos Reales):** Sin pasarela comercial contratada ni webhooks firmados en vivo; `REAL_PAYMENTS_ENABLED=false` debe mantenerse bloqueado.
2. **PROD-02 (Streaming SFU 1080p):** Sin servidor SFU/TURN dedicado en la nube; `BROADCAST_ENABLED=false` debe mantenerse bloqueado en producción comercial.
3. **PROD-03 (KYC Productivo):** Sin proveedor biométrico/documental contratado para cumplimiento 18+ y 2257.

## Bloqueadores Altos (Infraestructura)
4. **PostgreSQL + Redis Administrados:** Faltan instancias Cloud SQL y Memorystore en VPC privada para sustituir almacenamiento efímero/local.
5. **SMTP y GCP en Vivo:** Falta validación IAM/Secret Manager en GCP y dominio SMTP con SPF/DKIM/DMARC.

## Riesgo Mitigado en esta Iteración
- **Brecha detectada y cerrada:** `LedgerController.handleGetTransactions` permitía consultar historial sin `isAgeVerified=true`; corregido con retorno `403 AGE_VERIFICATION_REQUIRED` y validado por prueba unitaria.
