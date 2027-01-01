# 04. UAT del Visitante

| ID | Objetivo | Pasos ejecutados | Resultado esperado | Resultado obtenido | Estado |
| --- | --- | --- | --- | --- | --- |
| `UAT-VIS-01` | Portada 18+ y `<h1>` | Abrir `#view-landing` en `http://127.0.0.1:8084/platform_showcase.html` | `<h1>` visible `"Acceso Exclusivo para Mayores de Edad (+18)"` | `<h1>` visible y legible | `PASS` |
| `UAT-VIS-02` | Bloqueo de barrera 18+ sin aceptación | Clic en `"Validar Mayoría de Edad e Ingresar"` sin marcar casilla | Bloqueo con alerta clara; permite ingreso solo tras marcar | Alerta `"Debe marcar la casilla..."` y entrada tras marcar | `PASS` |
| `UAT-VIS-03` | Documentos legales y Centro de Ayuda | Abrir enlaces de Privacidad, Términos y Centro de Ayuda en `#modal-legal-doc` | Modales visibles; Privacidad incluye `almacenamiento local funcional` | Confirmado en los 3 modales | `PASS` |
| `UAT-VIS-04` | Registro con casillas desmarcadas | Abrir `#modal-auth` -> `"Crear Cuenta"` | 3 casillas legales desmarcadas por defecto | `#auth-age-check`, `#auth-privacy-check`, `#auth-terms-check` en `false` | `PASS` |
