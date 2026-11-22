# FASE 43: PRIVACY ENGINEERING, GESTIÓN DE DERECHOS (DSR) Y CICLO DE VIDA DE DATOS

### 1. Centro de Solicitudes de Titulares de Datos (DSR Center)
Conforme a la Ley Estatutaria 1581 de 2012 de Colombia y estándares internacionales (GDPR / CCPA), la plataforma implementa flujos verificables para el ejercicio de derechos de privacidad:

```mermaid
flowchart TD
    A["Solicitud DSR (Usuario Autenticado)"] --> B["Verificación Proporcionada de Identidad"]
    B --> C["Análisis de Excepciones Legales (Ledger / 2257 / Fraude)"]
    C --> D{"¿Aplica Excepción Obligatoria?"}
    D -- "Sí: Bloqueo Justificado" --> E["Registro de Excepción Auditada y Respuesta Formal"]
    D -- "No: Procedente" --> F["Orquestador de Tareas de Privacidad"]
    F --> G["Ejecución de Borrado/Exportación en Servicios Activos"]
    G --> H["Generación de Token de Supresión para Backups"]
    H --> I["Emisión de Certificado Criptográfico de Cumplimiento"]
```

#### Tipos de Solicitud Soportados:
1. **Acceso y Consulta**: Generación de archivo estructurado JSON/CSV con datos del titular.
2. **Rectificación**: Actualización de información inexacta o desactualizada.
3. **Supresión / Cancelación (Derecho al Olvido)**: Eliminación segura de perfiles, cookies y contenidos no sujetos a mandato de custodia.
4. **Portabilidad**: Exportación de datos de perfil, historial de propinas recibidas y portafolio en formatos abiertos estándar.
5. **Revocación de Consentimiento**: Desactivación inmediata de finalidades opcionales (marketing, sugerencias IA, visibilidad en directorios externos).

---

### 2. Motor de Retención y Borrado Seguro (Secure Deletion Engine)
- **Eliminación Criptográfica y Lógica**: Borrado inmediato en base de datos PostgreSQL mediante transacciones ACID (`DELETE` o sanitización `UPDATE ... SET email = 'deleted_user_' || id`), purga de claves en Redis y revocación de tokens temporales de almacenamiento de objetos.
- **Coordinación de Respaldos (Tombstone Deletion Token)**: Los backups inmutables en almacenamiento frío conservan registros históricos por ventanas de 30 días. Para evitar que una restauración sobreescriba una solicitud de borrado, se mantiene una tabla inmutable de **Marcadores de Supresión (Tombstones)** que reaplica automáticamente el borrado tras cualquier restauración de base de datos.
- **Excepciones Legales Inviolables**: Los registros financieros del Ledger (doble entrada) y los consentimientos de modelos (USC 2257 / Ley 679) quedan archivados con estado `CONSERVADO_POR_OBLIGACION_LEGAL` con acceso bloqueado a operaciones comerciales ordinarias.
