# Matriz de Decisión de Protocolos (`selectStreamingProtocol`)

- Sesiones privadas o interactivas (`<= 200` espectadores): `WEBRTC_SFU` sobre ruta autenticada (`privateRoutedToPublicCdn: false`).
- Audiencias masivas no interactivas: `HLS_CONVENTIONAL` con tokens firmados.
