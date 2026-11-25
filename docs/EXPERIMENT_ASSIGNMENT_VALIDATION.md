# Validación de Asignación Determinista A/B

- `assignVariant(experimentId, pseudonymousActorId)` utiliza `SHA-256(experimentId:actorId)[0] % 2`, garantizando reproducibilidad y cero contaminación entre variantes A y B.
