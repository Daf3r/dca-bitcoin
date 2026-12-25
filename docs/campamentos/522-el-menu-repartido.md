# 522 · El menú de metas, repartido

Con las paradas en [la orilla](519-la-ida-y-la-vuelta.md), la ventana de metas ya no tiene que serlo todo. Cada función se fue al sitio donde se busca. No cambia ningún cálculo ni ningún dato.

## Dónde quedó cada cosa
| En el mapa de metas | Ahora |
|---|---|
| La foto del mapa y las tres paradas | Los lugares del paseo, con las flechas |
| Porcentaje y desde dónde | La brasa del camino y el aro bajo el saldo |
| Cuánto falta en sats | La cara del letrero |
| BTC, dólares y plazo | El reverso del letrero |
| Carta para esta meta | El buzón, y «Tus metas» para las etapas. Cada quien escribe la suya ([573](573-la-capsula-del-tiempo.md)) |
| Lugares ya visitados | En la orilla (se ve ese día) y en Historia, «Llegadas» |
| Ritmo y cómo se calcula | La próxima parada, en Resumen |
| Simular aportes | Gráficos, con su puerta |
| Llegadas, postal y película | Historia: el pliegue «Llegadas» y cada etapa de la línea del tiempo |
| Cumbres, banderas y lugares | «Tus metas» |
| Etapas lejanas | «Tus metas», debajo de las cumbres |
| Tu casa por dentro ([575](575-tu-casa-por-dentro.md)) | La puerta de la cabaña y «Tus metas», junto a las etapas |
| Equipo y guardarropa | Se abre tocando a «Tú» en la orilla |

**«Tus metas»** se abre desde el Resumen o tocando la bandera de la cima en la orilla (con esa cumbre ya elegida). «Ver cuánto falta», en una cumbre propia, la elige en las etapas de abajo. «Simular aportes» lleva a Gráficos con esa meta puesta.

## Cómo está hecho
- **`ruta.js`** es la ventana «Tus metas»: las cumbres (`cumbres.js`) y las etapas de la montaña. Las paradas ya no salen en su lista.
- **`aportes.js`** y **`llegada.js`** se piden al usarlos, con `estado.js: traer('nombre')`, que pone la misma versión que el módulo que llama.
- **La puerta** es la cuarta de `pestanas.js: PUERTAS`. Lleva la foto del lugar que sigue. Al cerrarla, el ensayo se borra entero; mientras está abierta, cada unidad recuerda lo suyo.
- **`libro:tramo`** sale cada vez que se repinta la próxima parada: con él se ponen al día la simulación y la postal, sin que `pintar.js` sepa de ellas.
- **`rumbo.js: explicarRitmo` y `plazoHablado`** dicen el ritmo con las mismas palabras en el Resumen, en «Tus metas» y en el letrero.
- **La postal** se abre con `data-postal` (los sats de la etapa o de la parada) y sus flechas recorren la lista de donde vino: lugares o etapas.
- Con la cotización sin actualizar, el reverso del letrero dice «Sin precio» en vez de dar uno viejo.

## Lo que muerde
- Si el libro no puede calcular paradas (por ejemplo, con una compra de fecha futura), no hay orilla y tampoco Equipo.
- `rumbo.js` lo usan la entrada y las visitas: no importa `lib.js`. Lo que necesite de ahí va en `ruta.js`.
- La puerta de «La red» aparece cuando responde el nodo y empuja lo de abajo: una prueba que mida posiciones en Gráficos la espera antes.
- «Simular aportes» también se abre desde la orilla (la bandera de la cumbre → «Tus metas»): ahí la orilla se cierra sola y se queda en Gráficos.
- Los cuatro datos de la simulación van de dos en dos mientras no quepa «Cada 14 días» entero.

## La app no terminaba de abrir con el 3D
Apareció al cerrar el lote y ya estaba en `main`: con el valle en 3D ocupando todo el procesador, 7 de cada 10 aperturas se quedaban con los esqueletos. La montaña se adelanta desde
`requestIdleCallback`, y lo que cede con `scheduler.yield()` desde ahí queda con prioridad de fondo: sin ratos libres no sigue nunca. Ahora el rato libre solo dice cuándo empezar y el dibujo
va en su propio turno (`saldo.js`). Con una tarjeta gráfica normal casi no se notaba. Lo revisa `tests/diecisiete_apertura.mjs`.

## Pruebas
- `node tests/paradas_del_valle.mjs`: metas, simulación, llegadas y postal, en tres tamaños y con las dos cuentas.
- `BLOQUE='campamentos 83 y 522' node tests/test_ui.mjs`: lo mismo con otro libro, sin precio y con la letra más grande.
- `node tests/vigias_de_cumbre.mjs`: el Equipo, desde la orilla.
