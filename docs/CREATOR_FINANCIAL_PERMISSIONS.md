# Matriz de Permisos Financieros de Creadoras, Estudios y Agencias

- **Creadora (titular):** Acceso completo a sus ingresos, comisiones, gastos voluntarios, objetivos y simuladores.
- **Estudio vinculado:** Vista limitada únicamente a las operaciones vinculadas a su `studioId`; jamás accede a gastos personales ni finanzas de otros estudios.
- **Terceros / Otro modelo / Estudio no autorizado:** Rechazado en backend con HTTP `403` (`CREATOR_FINANCE_ACCESS_DENIED`).
