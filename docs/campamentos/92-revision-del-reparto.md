# 92 · Revisión del reparto

[Expedición](../expedicion.md) · [Observatorio](85-observatorio.md)

## Cuándo aparece

Después de una venta o una corrección pueden quedar traslados que no caben en el saldo. En Resumen, debajo de la rueda, **Revisar el reparto** indica en qué billetera sucede y permite abrir sus movimientos. Se compara el neto de los movimientos con lo que se muestra. También se señalan los netos negativos, aunque dos diferencias se compensen entre sí. Si todas las cifras coinciden, el aviso desaparece.

Por ejemplo, con 1.656.704 sats anotados en una sola billetera y una venta de 100.000 sats desde el exchange sin traslado de vuelta, quedan 1.556.704 sats en el libro. La rueda se limita a ese saldo y el detalle conserva los 1.656.704 sats que suman sus movimientos. Quien solo lee también ve la diferencia y conserva sus permisos de lectura.

En Gráficos → Observatorio → Informe se toman el saldo y los movimientos hasta el último día del período elegido. El texto incluye esa fecha para distinguirlo del reparto de hoy. Los avisos se calculan con los datos del libro. No consultan billeteras externas, cambian movimientos ni crean asientos para cuadrar cifras.

## Verificación

- Los netos se acumulan en una pasada antes del reparto en el orden de siempre. En `tests/test_lib.mjs` pasaron 1.784 comprobaciones, entre ellas comisiones entre billeteras, dos diferencias opuestas, saldos en cero, tres fechas y la igualdad del CSV.
- En Chromium pasaron 35 comprobaciones de `(70) detalle de cada wallet:`, 16 de `campamento 92:` y 21 de `campamento 85:`. Se probaron una venta en el servidor de prueba, Enter y Escape, foco al volver y tras redibujar, lectura y administración y retirada del aviso cuando el reparto vuelve a cuadrar.
- En 320, 390 y 1440 px se comprobaron los dos temas y letra máxima en 320. En los tres tamaños la tarjeta cabía y axe no detectó infracciones. Los datos y las imágenes de las pruebas son ficticios.
