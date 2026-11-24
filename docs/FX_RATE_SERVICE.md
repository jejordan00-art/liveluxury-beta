# Servicio de Tasas de Cambio (FX Rate Service)

- Cada cotización registra par (`USD/COP`, `USD/BRL`, `USD/EUR`), fuente (`ECB_TRM_SANDBOX_FEED`, `BCB_SANDBOX_FEED`), timestamp, vigencia y margen.
- Bandera explícita `isGuaranteedSettlement: false`: las tasas de visualización no se presentan como tasas garantizadas de liquidación.
