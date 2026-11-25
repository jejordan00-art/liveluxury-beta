# Control de Calidad y Seguridad RAG

- El motor RAG filtra estrictamente `status === 'PUBLICADO'`, excluyendo borradores (`kb_draft_999`) y documentos obsoletos.
- Cuando no existe evidencia suficiente, `admittedUncertainty: true` y sugiere crear ticket + transferencia humana sin inventar pasos.
