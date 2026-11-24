# Validación del Motor de Formatos Locales (Intl / CLDR)

- Utiliza `Intl.NumberFormat` y `Intl.DateTimeFormat` nativos de Node.js/ICU.
- **Colombia (`es-CO` / `America/Bogota`):** Moneda visual COP sin decimales, hora local COT preservando timestamp UTC original.
- **Estados Unidos (`en-US` / `America/New_York`):** USD con punto decimal y separador de miles coma.
- **Brasil (`pt-BR` / `America/Sao_Paulo`):** BRL (`R$`) con coma decimal.
- **Alemania (`de-DE` / `Europe/Berlin`) y España (`es-ES` / `Europe/Madrid`):** EUR respetando convenciones locales distintas.
