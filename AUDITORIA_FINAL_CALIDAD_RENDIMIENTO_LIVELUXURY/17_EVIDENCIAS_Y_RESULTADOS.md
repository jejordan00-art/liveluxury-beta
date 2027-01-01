# 17. Evidencias y Resultados Medidos

- **Navegador real (`http://127.0.0.1:8084/platform_showcase.html`):**
  - `0` errores de consola JS, `0` excepciones no controladas.
  - `0` overflow horizontal (`hScrollShift = 0`) en `1920x1080`, `1366x768`, `1024x768`, `768x1024`, `390x844` y `360x800`.
  - Barrera 18+, `#modal-legal-doc` (`privacy`/`terms`), 3 casillas desmarcadas en `#modal-auth` y ocultamiento de `#admin-only-wallet-tools` verificados (`PASS`).
  - `4/4` imágenes visibles en `#view-discover` con `alt`; `36/36` y `86/86` botones etiquetados.
- **Carga HTTP local (`bootstrap(0)`):** hasta `2,476.6 req/s` (`25` concurrentes, `500` reqs, `0` errores, `p95=18.41ms`, `RSS=131.4 MB`).
- **Paridad HTML (`index.html === platform_showcase.html`):** `True` (`3,297,054` bytes cada uno antes de añadir atributos `aria-label`).
- **Herramientas CLI no instaladas:** `lighthouse`, `axe`, `playwright` globales -> `NOT_AVAILABLE`.
