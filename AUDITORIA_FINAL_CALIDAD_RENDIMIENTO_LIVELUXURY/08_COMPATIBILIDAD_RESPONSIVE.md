# 08. Compatibilidad y Responsive (6 Resoluciones)

Verificación ejecutada en navegador real sobre `http://127.0.0.1:8084/platform_showcase.html` (`#view-discover`):

| Resolución | `htmlW` | `innerWidth` | `hScrollShift` | Overflow horizontal | Estado |
| --- | --- | --- | --- | --- | --- |
| `1920 × 1080` | `1915` | `1920` | `0` | No (`false`) | `PASS` |
| `1366 × 768` | `1361` | `1366` | `0` | No (`false`) | `PASS` |
| `1024 × 768` | `1019` | `1024` | `0` | No (`false`) | `PASS` |
| `768 × 1024` | `763` | `768` | `0` | No (`false`) | `PASS` |
| `390 × 844` | `385` | `390` | `0` | No (`false`) | `PASS` |
| `360 × 800` | `355` | `360` | `0` | No (`false`) | `PASS` |

- **Estado:** `PASS` en las 6 resoluciones.
