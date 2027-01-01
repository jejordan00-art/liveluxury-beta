# 15. Privacidad desde el Diseño

- **Controles aplicados:**
  - Minimización en KYC (hashes HMAC en lugar de almacenar fotos de DNI) y en pagos (sin `rawCardNumber`).
  - Casillas legales desmarcadas por defecto en `#modal-auth` (`explicitlyAccepted === true` obligatorio en backend).
  - Transparencia en `LEGAL_DOC_CONTENT.privacy` incluyendo `almacenamiento local funcional`.
  - Sanitización pública de identidad legal de creadoras (`sanitizeCreatorProfileForPublic`) y enmascaramiento de suscripciones (`sanitizeViewerProfile`).
- **Pendiente (`COMP-01..02`):** Entidad legal, DPO y aprobación jurídica de textos `1.0.0-beta`.
