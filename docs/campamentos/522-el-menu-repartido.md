# 522 · El menú de metas, repartido

Con las paradas en [la orilla](519-la-ida-y-la-vuelta.md), la ventana de metas ya no tiene que serlo todo. Cada función se fue al sitio donde se busca. No cambia ningún cálculo ni ningún dato.

## Dónde quedó cada cosa
| En el mapa de metas | Ahora |
|---|---|
| La foto del mapa y las tres paradas | Los lugares del paseo, con las flechas |
| Porcentaje y desde dónde | La brasa del camino y el aro bajo el saldo |
| Cuánto falta en sats | La cara del letrero |
| BTC, dólares y plazo | El reverso del letrero |
| Carta para esta meta | El buzón; solo quien administra |
| Lugares ya visitados | En la orilla (se ve ese día) y en Historia, «Llegadas» |
| Ritmo y cómo se calcula | La próxima parada, en Resumen |
| Simular aportes | Gráficos, con su puerta |
| Llegadas, postal y película | Historia: el pliegue «Llegadas» y cada etapa de la línea del tiempo |
| Cumbres, banderas y lugares | «Tus metas» |
| Etapas lejanas | «Tus metas», debajo de las cumbres |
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

## Pruebas
- `node tests/paradas_del_valle.mjs`: metas, simulación, llegadas y postal, en tres tamaños y con las dos cuentas.
- `BLOQUE='campamentos 83 y 522' node tests/test_ui.mjs`: lo mismo con otro libro, sin precio y con la letra más grande.
- `node tests/vigias_de_cumbre.mjs`: el Equipo, desde la orilla.
