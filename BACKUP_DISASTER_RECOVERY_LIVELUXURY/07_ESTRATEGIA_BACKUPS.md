# 07. Estrategia de Backups (Propuesta + Regla 3-2-1)

- **Estado de cumplimiento 3-2-1 actual:** **NO CUMPLIDO en vivo** (no existen 3 copias en 2 medios + 1 copia externa porque `PROD-01` está sin aprovisionar).
- **Estrategia propuesta por criticidad:**
  - **PostgreSQL (CRITICAL):** Backup completo diario + WAL continuo (incrementales/PITR), retención propuesta 30 días operativos (sujeta a validación fiscal/legal `COMP-04`), cifrado AES-256/KMS y copia secundaria en región/proyecto separado.
  - **Object Storage (HIGH):** Versionado habilitado + retención con bloqueo contra borrado accidental.
  - **Código y Configs (CRITICAL):** Git (`master` protegido) + manifiestos sin secretos.
  - **Redis (MEDIUM/Efímero):** No requiere respaldo histórico financiero; reconstruible.
