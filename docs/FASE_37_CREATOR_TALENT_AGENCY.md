# Fase 37 — Creator Talent & Agency Management 18.0
## Agencias Profesionales, Representantes, Gestión de Talentos y Contratos Inteligentes

### 1. Visión y Propósito
El sistema **Creator Talent & Agency Management 18.0** es el entorno de gobernanza y operaciones que permite a agencias de representación artística y managers profesionales coordinar el desarrollo de carrera, proyectos, colaboraciones y agendas de creadores adultos verificados.

Su principio rector inmutable es la **preservación absoluta de la autonomía de la modelo**:
- La agencia **nunca** se apropia ni controla la cuenta personal, contraseñas o credenciales de la modelo.
- La modelo conserva siempre la potestad exclusiva de iniciar sus transmisiones, activar o desactivar su cámara y micrófono, y conceder o revocar permisos.
- La vinculación es estrictamente voluntaria, transparente y reversible mediante un proceso de desvinculación formal garantizado (*Offboarding & Exit Center*).

### 2. Matriz de Entidades y Roles
- **Agencia Verificada**: Organización legalmente constituida (con NIT/RUT o equivalente internacional verificado mediante Identity Shield 7.0) dedicada a la representación, relaciones públicas y desarrollo comercial de talentos.
- **Representante / Booker**: Agente individual asignado por la agencia para coordinar agenda, proyectos y asistencia técnica.
- **Modelo Representada (Talento)**: Creadora o creador adulto independiente que ha aceptado voluntariamente un contrato de representación delegando facultades administrativas limitadas y específicas.
- **Trust & Safety / Admin**: Supervisa el cumplimiento de las políticas anti-coacción y atiende disputas contractuales con mediación humana (HITL).

### 3. Aislamiento Multi-Tenant y Privacidad de Datos
1. Las agencias operan en espacios de datos estrictamente aislados (`agencyId`). Ninguna agencia puede visualizar fichas, contratos o calendarios de otra agencia.
2. Los datos sensibles (documentos de identidad, historial médico, ubicación residencial precisa, contraseñas o registros biométricos) **nunca** se exponen a los representantes.
3. Las comunicaciones privadas personales (mensajes directos, whispers con espectadores) son inaccesibles para la agencia.
