# Manual de Operaciones del Hub Multilingüe para DevOps

## 1. Procedimientos Estándar de Operación (SOP)
- **Rotación de Claves de Proveedores:** Procedimiento de actualización sin tiempo de inactividad mediante variables de entorno y reinicio suave de procesos.
- **Monitoreo de Circuit Breakers:** Alertas automáticas en Prometheus / Grafana si la tasa de error del proveedor supera el 2%.
- **Depuración de Caché:** Comando administrativo seguro para purgar entradas de caché de un término modificado en el glosario.
