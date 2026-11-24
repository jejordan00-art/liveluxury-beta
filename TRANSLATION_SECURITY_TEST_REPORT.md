# Reporte de Pruebas de Seguridad y Resistencia Adversaria

## 1. Pruebas de Intrusión y Fuzzing Ejecutadas
- **Ataques de Inyección de Prompts:** 100% bloqueados por el filtro previo y posterior de moderación.
- **Evasiones Ofuscadas (Leet speak, espacios intercalados):** Detectadas mediante normalización NFD y tokenización estricta.
- **Intentos de Cruce de Glosario (IDOR):** Comprobación de que una modelo no puede manipular glosarios de terceros.
