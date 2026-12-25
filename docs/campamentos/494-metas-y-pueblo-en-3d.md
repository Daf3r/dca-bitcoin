# 494 · Metas y «El pueblo», en fotos del valle en 3D

Las cumbres, el mapa de metas y las cuatro vistas de «El pueblo» dejan el dibujo plano. Son fotos del valle en 3D, así que se ven igual con el 3D apagado y en
cualquier aparato. No cambia ningún cálculo, ningún dato ni ninguna función.

## Cumbres
- Una foto por lugar (mirador, lago, pinar, estación), por meta (tuya o de la familia) y por etapa de la obra. Los osos están dentro. La sexta es la fiesta.
- **La bandera va aparte** (`foto-cumbre-banderas.webp`): la cámara es la misma en todas, así que cae siempre en el mismo sitio y la elegida se ve al momento.
- Bajo la barra están las cinco etapas, para ver de un vistazo cuáles faltan.
- `cumbres.mjs` hace las tomas y `fotos.py` las pasa a la app.

## Ruta y Llegadas
Desde el [522](522-el-menu-repartido.md), la ruta son las «Etapas de la montaña» de «Tus metas», y las llegadas están en Historia.
- El panorama ya era una foto. Lo que quedaba dibujado (la brújula del título, la marca de «aquí vas» y el letrero de la parada) también lo es ya.
- La marca se coloca con `left` y `top` en porcentaje (`ruta.js`), sobre las medidas de la foto.

## El pueblo
Cada vista es **un fondo y capas**, todas con la misma cámara (`arte-paseo.js: calle`). El fondo tiene cuatro luces: día, tarde, noche y lluvia. Cada capa trae tres en
el mismo archivo, una debajo de otra (con lluvia usa la de día), y el CSS mueve la foto según `#pu-paisaje[data-luz]`, que pone `paseo.js: alumbrar`.

- **Plaza**: el reloj da la hora de verdad, el trencito trae lo de la época y las luces de la iglesia y de la plaza se encienden por separado: es otra foto entera
  con todo encendido, partida en dos con `clip-path`. La fiesta del día cuelga del tablón, con su foto. Con lluvia, la abuela y los tres se juntan bajo el alero.
  En diciembre está el mismo árbol del valle, con su estrella.
- **Mercado y escuela**: quien trabaja a esa hora, el horno, el reparto en bicicleta y las aspas del molino, que giran.
- **Mi casa**: 4 pinturas, 3 tejados, 2 patios y 2 mascotas son 11 opciones y 9 capas, no 48 fotos. Las casitas de la loma llegan con los meses del libro; el patio
  también crece (`pu-crece-N`).
- **La luna** es una foto recortada con la fase de hoy: el recorte sale del mismo trazo de siempre (`.astro`).
- **Desde 1000 px**, el diálogo va en dos columnas: la escena grande a la izquierda y, al lado, lo que se cuenta y lo que se elige. En el teléfono la foto llega a los
  bordes y la cámara y el cielo comparten renglón, para ver la casa mientras se pinta.

## Rehacer una foto
```bash
cd valle3d
node pueblo.mjs tomas plaza:abrazo casa:gato > lista.json   # sin nombres, todas
node postales.mjs lista.json <carpeta>
python capas.py lista.json <carpeta>                        # Pillow y numpy
```
`capas.py` guarda los `.webp` e imprime la regla de `styles.css` con el sitio de cada capa: si cambia de tamaño, hay que pegarla. `node pueblo.mjs muestra plaza noche
musica,camisita` junta varias capas en una sola foto, para mirarla antes. Lo modelado para esto está en `valle3d/fuente/calles.js` y `cumbres.js`, que no entran en la app.

## Lo que muerde
- **De derecha a izquierda.** La luz viene de la derecha. La capa de quien está más a la derecha va antes en el HTML; si no, su sombra pinta de verde o de piedra a
  quien tiene al lado.
- **Una capa que ilumina no vale para otra pintura.** Los faroles y la guirnalda de la casa van solos, con un resplandor redondo que hace `capas.py` (`con_halo`).
- Las piezas de la casa que se cambian (pared, tejado) se fotografían **sin** la de siempre (`sin:` en `pueblo.mjs`); si no, asoma por los bordes.
- `borra` (`postales.mjs`) quita de la foto algo fundido con el suelo, como la banca que le tapaba las patas a un osito.
- `styles.css` lleva las posiciones en porcentaje: si se mueve la cámara de una vista, se rehacen todas sus capas.

## Qué se quitó, y por qué
Una foto no se mueve por partes. Se quedan las que cuentan algo: el agua, el tren que llega, el pan, los que saludan, las aspas, el humo, las pompas, la guitarra y la
lluvia. Ya no están las golondrinas, las nubes que pasan, la copa que se mece, la campana que se balancea ni la pupusa que gira.

## Se queda dibujado
- Los iconos de los botones y las estrellas de la temporada, que son datos del cielo.
- **«Explorar el valle», «Guardarropa de temporada» y «Un día en familia»** abren `d-lente` (`lente.js`): un panorama entero con su
  fauna, sus interiores y cualquier fecha. Es otra pantalla y necesita su propio campamento.

Pruebas: `BLOQUE='campamento 79:'` y `'campamento 83:'` de `test_ui`, `novena_metas`, `catorce_paseo`, `duodecima_plaza`, `undecima_plaza`, `travesia_estacion`,
`vida_plaza`, `cielo_pueblo`, `segunda_valle` y `fiestas_red`.
