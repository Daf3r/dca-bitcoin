# 503 · Gráficos, de ocho tarjetas a seis

Segundo paso del lote 5 (el primero, el [Resumen](502-el-resumen-de-un-vistazo.md)). Incluye la idea 77, «cómo se forma tu promedio». Los cálculos y los datos no cambian.

## La pregunta: «¿Cómo va lo que compré?»
1. **El gráfico**, a todo lo ancho. En un solo renglón: el título, qué se mira (Precio, Valor, Costo, Sats) y cuánto tiempo. Debajo, la leyenda (cerrada de entrada en todos los tamaños), la escala logarítmica y «Todo de un vistazo».
2. **Cómo se formó tu promedio** (`#rep-ext`): las compras caen una por una y la línea del costo promedio sube o baja con cada una. Se toca «Ver cómo se forma» o se arrastra el dedo; arriba se lee qué hizo esa compra. A los lados, tu compra más baja y la más alta, con su comprobante; al pie, «Para estar en cero…».
3. **Lo que compra un dólar** (`#dolar`): los sats de hoy y de hace 30 días, y «Comparar dos meses», que ya dice el resultado antes de abrirse.
4. **Puertas iguales** (`#puertas`): Año por año, Simular aportes (desde el [522](522-el-menu-repartido.md)), La red y Observatorio, cada una con su foto y un dato. Todas menos la última se abren debajo, a todo lo ancho y una a la vez.

«Resultado» sale entre los dos y las puertas, y solo si hay ventas; desde el [515](515-resultado-es-un-lago.md) es un lago. En el teléfono es el mismo orden, en una columna, y el gráfico va sin tarjeta para usar todo el ancho.

El lote 15 añadió tres entre «Resultado» y las puertas: [los farolitos del lago](592-los-farolitos-del-lago.md), a todo lo ancho, y [el reloj del precio](591-el-reloj-del-precio.md) junto a [la luna del halving](590-la-luna-del-halving.md).

## A dónde se fue cada cosa
| Antes | Ahora |
|---|---|
| Regla «tu costo y el precio de hoy» bajo el gráfico | La línea punteada de «Cómo se formó tu promedio» y su cifra («BTC hoy · $77,598 (−6.0%)») |
| Regla entre tu mejor y tu peor precio | El mismo dibujo: cada compra es un punto a su altura |
| «Sats por dólar» y «Mercado del valle» | «Lo que compra un dólar» |
| Telescopio en los botones del gráfico | La puerta del Observatorio |

## Cómo está hecho
- `promedio.js` usa la cuenta de siempre (`lib.serieCostoPromedio`). Las líneas se pintan una vez y se destapan corriendo una ventana: solo `transform`, también con diez mil compras. Con una sola compra no hay dibujo, solo su ficha.
- **Nada se muda de columna**: el orden del documento es el que se ve y las columnas salen del ancho (`@container graf`). Se fueron `colocarRed`, `colocarAncha`, `data-ancha` y `data-red-lado`.
- **Las puertas** (`pestanas.js: abrirPuerta`) avisan con `libro:puerta`. La red y los pinos no se dibujan hasta abrirlas. Lo que lleva a la red (`?ir=red`, el Observatorio) abre su puerta.

## Pruebas
Una prueba que mire `#red` o `#rep-anios` abre antes `#pu-red` o `#pu-anios` (en `test_ui`, `abrirPuerta(p, 'pu-red')`).
