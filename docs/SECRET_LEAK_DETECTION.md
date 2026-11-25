# Motor de Detección de Fuga de Secretos (`scanTextForSecretLeaks`)

- Escanea contenido en busca de claves AWS, GitHub PAT, `sk_live_` y cabeceras PEM de claves privadas.
- **Garantía de no exposición:** Todos los hallazgos devuelven `rawValueExposed: false` y un `maskedMatch` truncado, evitando que el propio escáner filtre el secreto en reportes o logs.
