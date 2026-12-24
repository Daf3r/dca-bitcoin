# 505 · Movimientos: ¿qué anoté y dónde está?

La cuarta pestaña del orden nuevo ([502](502-el-resumen-de-un-vistazo.md), [503](503-como-va-lo-que-compre.md), [504](504-lo-que-hemos-vivido.md)). Siguen siendo tres
tarjetas; cambia lo que cuenta cada una y en qué orden. Dentro va la idea 84, «Cada wallet tiene su casa». Los cálculos y los datos no se tocaron.

## El orden
- **En el monitor** (desde 1400 px), la lista a la derecha y, a su lado, las casitas y debajo la bodega, que se queda pegada mientras la lista baja.
- **En lo demás**, una columna: la lista, las casitas y la bodega. En el código van en ese mismo orden, que es también el del tabulador.
- Hasta que hay un traslado, las casitas son un renglón: «¿Ya sacaste sats del exchange?».

## La lista
- **A la vista, el buscador y tres filtros**: Todo, Compras y Traslados. «Más» abre los otros tipos (Ventas, Extra, Con TXID), las fechas, la etiqueta y el orden.
- Cerrado, «Más» dice qué hay puesto dentro: «Más: ventas», «Más: 2». Un filtro de los de fuera no lo repite: ya se ve en su botón.
- Los tipos de dentro y de fuera son un solo selector (`#l-ctl button[data-f]`): solo hay uno elegido.
- El pie reúne «Ver 25 más» y «El baúl de lo anulado» en un renglón.

## Las casitas
- La foto (`foto-casitas-dia`, `-tarde` y `-noche.webp`) es la escena de `valle3d/casitas.json`, con los modelos de `valle3d/fuente/casitas.js`: la casita de la familia
  con su cofre y la tienda del exchange, las dos abiertas por delante. Va por la hora, como las demás fotos.
- **El cartero** (`foto-correo.webp`, tomas en `valle3d/correo.json`) es una tira de nueve cuadros: ocho del paso y uno quieto. Descansa junto a la casita que recibió el
  último traslado. Al anotar otro, sale de la otra con el saquito en cuanto la tarjeta está a la vista. Entre dos wallets de la familia no viaja.
- Con «Ninguno» no camina. Al volver a abrir la app no repite el viaje.
- La dona se fue: cada parte lleva una barra con lo que dice su porcentaje. Con ella se fue `anillo.js`, que ya no usaba nadie.
- «Anotar un traslado» se queda a la vista para el admin también después del primero.

## Lo que muerde
- El sitio del cartero va en porcentajes de su propio ancho (`--a` a dónde llega, `--de` de dónde sale): si cambia la foto, se miden otra vez.
- El sombreador de lámparas del valle parte la escena en x = 4, y ese corte caía dentro de la tienda. Por eso la foto fija sus lámparas después de cada cuadro
  (`reparto.firmes` en `postales.mjs`).
- De 640 a 1399 px la foto se recorta por arriba (`aspect-ratio: 1440 / 584`), y el cartero lleva otro `bottom`.
- Prueba: `tests/casitas_sats.mjs`. La lista, en `test_ui` (63·307 y 505), `bodega.mjs`, `franja_ano.mjs` y `tercera_meses.mjs`.
- «Todo junto» coloca «Anotar compra» delante de la primera tarjeta de la columna (`pestanas.js: colocarAnotar`): si cambia cuál es la primera, cambia ahí.

## Al cerrar el lote
- Los barridos encontraron tres cosas de los pasos anteriores, ya arregladas: el botón del recibo medía 44 px; en el teléfono, con seis años o más, los cerros de Historia
  bajaban de 48 px (ahora la sierra se desliza de lado); y su nombre accesible no coincidía con lo que se ve.
- Lighthouse móvil, aquí y con la misma máquina: 70 de mediana en `main` y 70 en esta rama. La entrada, 91 y 91.
