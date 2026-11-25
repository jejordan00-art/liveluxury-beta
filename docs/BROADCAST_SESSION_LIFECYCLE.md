# Ciclo de Vida de Sesiones de Transmisión

- Estados validados en backend: `OFFLINE`, `CONFIGURANDO`, `PREVISUALIZANDO`, `LISTO`, `INICIANDO`, `EN_VIVO`, `DEGRADADO`, `RECONECTANDO`, `FINALIZANDO`, `FINALIZADO`, `ERROR`.
- Jamás marca `EN_VIVO` por abrir vista previa local.
