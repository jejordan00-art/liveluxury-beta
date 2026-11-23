# Arquitectura del Sistema de Búsqueda Inteligente 35.0

## 1. Visión General de Componentes
El motor `CreatorDiscoveryEngine` implementa una arquitectura en capas desacoplada:
1. **Canonical Creator Index:** Documentos inmutables de campos exclusivamente públicos.
2. **Eligibility Gatekeeper:** Filtro estricto que valida mayoría de edad 18+ (USC § 2257), KYC aprobado, cuenta activa y moderación limpia.
3. **Query Pipeline:** Normalización (Unicode NFD, minúsculas, desacentuación, tokenización), corrección Levenshtein y tolerancia a fallos.
4. **Ranking & Scoring Engine:** Cálculo multi-factor auditable con impulso a creadoras emergentes (+20 pts).
5. **Ethical Recommendation Engine:** Recomendaciones basadas en contenido y preferencias explícitas bajo consentimiento del usuario.
6. **Reactive Cache & Invalidation:** Caché en memoria con TTL de 30s y purga instantánea ante eventos de streaming o moderación.
