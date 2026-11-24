# Traducción de Subtítulos en Tiempo Real

## 1. Fanning-Out de Subtítulos a Múltiples Idiomas
- Una vez generado el subtítulo original en español, el motor ejecuta una traducción concurrente (fanning-out) hacia los idiomas requeridos por los espectadores activos (e.g. inglés, portugués, francés).
- Se utiliza procesamiento paralelo sin bloqueos, entregando los subtítulos en los diferentes idiomas a sus respectivos destinatarios con menos de 100 ms de diferencia entre ellos.
