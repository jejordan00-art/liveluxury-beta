# Reporte de Pruebas de Precisión Monetaria (Integer Cents)

- Todos los cálculos monetarios se ejecutan en centavos enteros (`amountCentsUsd`) evitando errores de punto flotante (`tokensExact * 5 + remainderCentsUsd === convertedCentsUsd`).
