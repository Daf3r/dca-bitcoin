# 660 · Lo que comparten los mapas

El primer paso del lote 21, «El mundo remendado». Nada cambia a la vista: el valle de siempre y el reino salen iguales. Sirve para que el mapa nuevo use lo que ya hizo el reino sin copiarlo, y para que sus montañas pesen menos.

## Lo que salió del reino
Un mundo no puede pedir los archivos de otro (650), así que lo que usan dos pasó de `fuente/reino/` a `fuente/`:

| Archivo | Qué tiene |
|---|---|
| `canteria.js` | Piedra tallada a caras y el pinito de lejos |
| `pizarra.js` | Las casas de piedra y pizarra: sillares, vigas, techo de lajas, torreón, chapitel y pendón. `reino/aldea.js` se queda con lo que solo lleva su pueblo |
| `tramos.js` | Qué lleva cada pieza del camino en `hueso`, cómo se enciende lo que «Tú» ya anduvo y el andador con su baranda |
| `caidas.js` | El agua que cae: velos, pozas y su material |
| `piel.js` | Cómo se ve la roca de una montaña esculpida |
| `cuaja.js` y `cocido.js` | De una función de distancia a una malla, y quien baja las mallas ya hechas: `trae('<mundo>')` |

Desde la carpeta de un mundo se siguen pidiendo con `./x.js`.

## La malla apretada
`reino.bin` baja de **159 KB a 98** comprimido, con los mismos puntos, normales, colores y triángulos. Antes se guardaba cada punto; ahora, solo lo que falta para acertar (`fuente/apretado.js`):
- Los triángulos se descubren desde la orilla de otro que ya está.
- Un punto cae más o menos donde cerraría un rombo con el triángulo vecino.
- Su normal es más o menos la de sus caras; su color, el del punto de al lado.

`aprieta.mjs` la escribe y, antes de guardarla, la lee de vuelta: si algo no cuadra, no se guarda. Leer las tres mallas del reino tarda unos 85 ms en Node, una vez. Lo que ya va así no se comprime más, y por eso pesa lo mismo con gzip y sin él.

Cuánto se redondea va por malla en `cuece.mjs` (`fino`, partes de cada metro; `gira`, partes de una normal). El reino se quedó con las suyas para salir idéntico.

## Lo demás
- **Las notas de los sombreadores se quitan al compilar** (`compilar.mjs: sinNotas`): son texto, y esbuild las dejaba. De 1 a 2 KB menos en cada mapa.

| Comprimido | Antes | Ahora |
|---|---|---|
| `valle-3d.js` | 681 KB | 679 |
| `valle-3d-reino.js` | 741 KB | 740 |
| `reino.bin` | 159 KB | 98 |

## Cómo se comprobó
- **Punto por punto**, doce fotos de cada mapa: la portada de día, de noche y en el teléfono, los tres campamentos, la espalda, un lado, el muro de cerca, los vecinos, la Navidad y el pueblo. El valle, idéntico en las doce. El reino, idéntico salvo unos píxeles sueltos, de triángulos que empatan en profundidad y ahora llegan en otro orden. La Navidad cambia de una toma a otra aunque no cambie el código.
- `node tests/la_malla.mjs`: lo que se guarda es lo que se lee, con color, contorno y orillas abiertas, y las mallas de cada mapa están sanas.
