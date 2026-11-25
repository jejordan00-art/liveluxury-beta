# Monitoreo de Salud de Transmisión (Escenario 7)

- `recordStreamHealthSample()` detecta degradación (`bitrate < 1500` o `fps < 24` o `dropped > 5%`) y cambia estado a `DEGRADADO` con alerta verificable.
