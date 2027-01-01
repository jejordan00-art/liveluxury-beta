# 06. Arquitectura Frontend

- **Estado actual:** `platform_showcase.html` e `index.html` (`51,838` líneas cada uno, paridad binaria `True`) integran HTML, Tailwind/estilos y lógica JS de cliente en un solo documento.
- **Controles verificados:** Sin herramientas administrativas/simulación expuestas en vistas públicas (`Count: 0` para `750 TEST` / `Probar Recarga Válida`), `0` errores JS en navegador real, `0` overflow horizontal en 6 resoluciones y `A11Y-01/02/03` corregidos.
- **Deuda técnica (`DEBT-02`):** Mezcla presentación, estado local UI y llamadas `fetch` en un único archivo grande; se recomienda extracción gradual a `apps/web/` post-beta.
