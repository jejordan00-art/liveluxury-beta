# Especificación FASE 4.A — Portada Neutra, Age Gate y Autenticación DEMO

## 1. Requisitos de Pantallas de Acceso y Portada

### A. Portada Neutra (`/`)
- **Estética**: Diseño corporativo premium, original y amigable con paleta semántica oscura/clara.
- **Seguridad**: Prohibido precargar o exhibir fotografías, miniaturas explícitas o transmisiones en vivo antes de la verificación de edad.
- **Contenido**:
  - Encabezado con logotipo, selector de tema (claro/oscuro) y enlaces de soporte/legal.
  - Sección hero con propuesta de valor clara para Espectadores y Creadores.
  - Llamada a la acción principal (`CTA`): "Verificar Edad y Entrar" (`/age-check`).
  - Pie de página institucional con advertencia de cumplimiento de la Ley 679/2001 y políticas de privacidad.

### B. Age Gate Screen (`/age-check`)
- **Aviso Legal**: Declaración jurada de mayoría de edad (18+) y advertencia explícita de contenido para adultos.
- **Acciones Disponibles**:
  1. `Confirmar Mayoría (18+)`: Establece el token de verificación de edad y permite continuar a `/discover` o `/auth/login`.
  2. `Rechazar / Menor de Edad`: Redirección externa inmediata y bloqueo de sesión en el navegador.

### C. Autenticación DEMO (`/auth/login`, `/auth/signup`)
- **Etiquetado DEMO**: Distintivo visual visible indicando "Modo Demostración / Datos de Prueba".
- **Perfiles Preconfigurados de Acceso Rápido**:
  - `Espectador Demo`: Usuario adulto verificado con 500 créditos TEST precargados.
  - `Modelo Demo`: Creador con KYC aprobado y sala de transmisión configurada.
  - `Admin Demo`: Rol supervisor con acceso a auditoría.
- **Validación Accesible**: Mensajes de error en tiempo real vinculados mediante `aria-describedby` y `aria-invalid`.

## 2. Criterios de Aceptación de FASE 4.A
- [x] Reglas de portada neutra sin medios explícitos consagradas en especificación.
- [x] Flujo de verificación de edad conforme a la legislación colombiana formalizado.
- [x] Contratos y validadores de formularios de autenticación DEMO definidos con TypeScript.
