# Esquema del Índice Canónico de Búsqueda de Creadores

## 1. Campos Públicos Indexados
- `creatorId`: Identificador público único del creador.
- `stageName`: Nombre artístico público.
- `avatarUrl`: URL de imagen pública autorizada.
- `publicBio`: Descripción biográfica pública.
- `declaredLanguages`: Códigos ISO de idiomas declarados (`es`, `en`, `pt`, etc.).
- `approvedTags`: Etiquetas públicas pertenecientes a la taxonomía gobernada.
- `category`: Categoría autorizada (`chicas`, `parejas`, `chicos`, `trans`).
- `country`: País público de emisión.
- `liveStatus`: Estado en tiempo real (`LIVE`, `OFFLINE`, `UPCOMING`, `UNAVAILABLE`).
- `viewerCount`: Audiencia real autenticada (filtrada de bots).
- `hardwareFeatures`: Capacidades técnicas (`hasLovense`, `has4K`, `hasWebRTC`).
- `schedules`: Lista de transmisiones programadas públicas.
- `isNewCreator`: Booleano que indica verificación reciente (< 14 días).

## 2. Campos Estrictamente Prohibidos (Zero-PII)
- NO nombres legales reales.
- NO documentos de identidad o números de pasaporte.
- NO vectores biométricos faciales.
- NO cuentas bancarias o saldo de billeteras.
- NO dirección física residencial.
- NO historiales de chats o mensajes privados.
