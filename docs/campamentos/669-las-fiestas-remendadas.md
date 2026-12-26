# 669 · Las fiestas del mundo remendado

Lote 21, PR C. En las fechas del pueblo pasan dos cosas en este mapa: la montaña se viste y los diez llegan a la plaza. El calendario es el de siempre.

## La montaña se viste
Cambia el hilo: todas las costuras, el camino y los cabos de las islas toman otra luz, sin sumar un dibujo. Y la figura grande se pone algo.

| Fiesta | El hilo | La figura |
|---|---|---|
| Navidad | Rojo y verde | Ribete de peluche, un foquito en cada puntada, paños en la cadena y la estrella en la aguja más alta |
| Fin de año | Los dos colores se juntan en uno y, con cada campanada, el oro sube un doceavo de la montaña | Lo de Navidad |
| Semana Santa | Morado y lila, quieto | Paños morados y palmones en la avenida. Jueves y Viernes, el velo en la cara y la alfombra de aserrín; ninguna cinta |
| Pascua | Blanco y rosa | Una flor en cada puntada |
| Agosto | Agua y rosa, corre | Papel picado, banderines, globos y rehiletes |
| Patrias | Azul y blanco | Farolitos de papel hasta la cumbre |
| Difuntos | Naranja y morado | Corona de cempasúchil, velas a la orilla del camino, ayotes y papel picado |
| Una meta cruzada | Oro, desde la plaza hasta la cumbre | Cada puntada enciende su foquito |

- **`engalana.js`** va en la portada: los colores del hilo y quién toca. **`fiestas-remiendo.js`** (7 KB comprimidos) se pide después de pintar, y solo el día que hay fiesta ([665](665-los-diez-llegan-despues.md)).
- **Todo entra en orden**: los paños se desenrollan, las piezas nacen en su sitio y al final se encienden las luces. Se va igual, al revés. Con las animaciones apagadas se ve ya puesto.
- **A «Tú» se le hace sitio**: lo que está a la orilla del camino se agacha cuando pasa y sale otra vez detrás.

## Los diez en las fechas del pueblo
Quién va a cada una, dónde se para y qué hace está en [los guiones](../valle-3d-guiones.md), «En las fechas del pueblo». Son 38 escenas y ninguna es nueva: a la de siempre se le suman ellos (`fiestas-diez.js: con`).

- **Los demás no se mueven de lo suyo**, salvo cuando se les cede el paso. En tres fechas el de los globos les deja su sitio: con los tres quedaba una cara detrás de otra.
- **Si su archivo llega con la fiesta ya empezada**, entran andando, volando o por su hilo, y a los vecinos no se les corta lo que hacían (`momentos.js: suma`).
- **El que trepa** cuelga bajo la rama de la derecha y no de la izquierda, como decía el boceto: ahí el hilo salía del aire. En la fiesta de agosto se corre un poco, porque la panadera le tapaba la cara.
- **El 10 de mayo** la abuela camina hasta el de las garras una vez cada media hora, y todos los aparatos lo ven a la vez. Quien abre la app a medias no ve a la abuela aparecer en medio de la plaza: espera la siguiente.
- **En difuntos y el 2 de noviembre no hay músico** donde va uno de ellos: la guitarra va cosida a su molde, así que se queda en casa.
- **De noche se bajan solo si hace falta**: de 22:00 a 4:00, en la medianoche del 31 y con una meta recién cruzada.

## Cómo se mira
```bash
node tests/los_diez.mjs                                            # quién va a cada fecha, que nadie se roce y que entren bien si llegan tarde
MUNDO=remiendo node valle3d/movimiento.mjs --fino cuelga baile     # cuadro por cuadro; las escenas que cambian según el día toman su fecha
MUNDO=remiendo node valle3d/caras.mjs --todo cena moneda meta      # que nadie tape una cara, desde las cámaras de la app
MUNDO=remiendo node valle3d/holgura.mjs --menos 0.5                # cuánto aire deja cada uno de los diez al caminar; sale solo lo que baja de medio metro
```

## Medio metro libre al caminar
Los diez son más anchos que un vecino: llevan capa, escudo, martillo o cuernos. Al andar dejan **al menos medio metro** con los demás y con los muebles, en los trece ratos y en las 38 escenas de fecha.

- **`guiones-diez.js: anchos`** dice cuánto espacio de más pide cada uno; `camina.js: holgados` ensancha con eso los muebles al trazar la ruta. En el valle y en el reino nadie pide de más y las rutas son las mismas.
- **Entran por el lado de la iglesia y la fuente** (`camina.js: ANCHA`), por donde caben. El hechicero ya no atraviesa el grupo y el rey cruza la plaza por el centro.
- Lo mide `tests/medio_metro.mjs` (20 s). No cuenta el último paso junto al sitio donde se paran: ahí manda la distancia de la escena.

## Lo que se afinó al final
- **La plaza**: las lonas van amarradas con cuerdas de verdad, de dos hebras y con ojales, y el retazo de nieve es blanco, con huellas y el borde asentado en el bordillo.
- **Las piedras del río** ya no flotan, ni aquí ni en el valle de siempre. Lo vigila `tests/nada_flota.mjs`.
- **En la clase de las ocho** el cartero mira desde un paso más a la derecha: le tapaba la cara al de los globos.
- **Lo que cada uno hace se ve desde la portada**: en el cruce, la bicicleta del pan queda después de los oseznos; la carta de las torres es un sobre grande con orilla de colores; y al hechicero nadie le tapa las manos.
- **Con el movimiento reducido**, los diez aparecen ya en su sitio (`momentos.js: suma`). El valle no pinta cuadros en ese modo y se quedaban a medio camino.
- **La neblina de la plaza** va a ras del suelo de las casas hacia la cámara (`materiales.js: conNiebla`): con la de las casas, que sube más, a los osos no se les veía el cuerpo. Vale para los tres mapas.
- **Los arcos del viaducto** gastaban 108 triángulos en cada piedra, que se ve del tamaño de una uña. Ahora son 12 y desde la portada no se nota (`tren.js`).
- **Los cantos de menos de cuatro centímetros** van de caja en los tres mapas (`util.js: Modelo.bloque`), menos en la plaza, que se mira de cerca (`fino`). Mientras el valle se arma son de 90 a 160 mil triángulos menos y 3 MB menos de memoria; ya simplificado, en marcha, pesa lo mismo.
- **La tarjeta de «Mapa»** ya tiene su foto (`mapa-remiendo.webp`), con su propio encuadre en `valle3d/tomas-remiendo.json`: con el de los otros mapas se cortaba la rasgadura.
- **En «Tu casa»**, el tejado de siempre se llamará «Azul», como en el reino. Mientras el mapa lleve `obra: true` se ven las fotos del valle y sigue diciendo «Barro».

## Cuánto pesa una fiesta
Llamadas y millones de triángulos a 1920, al abrir, **con los diez** y con la sombra ligera ([690](690-la-sombra-ligera.md)). «Lleno»: con todos los que van a llegar y las seis obras.

| | El valle | Este mapa | La maqueta del valle | La de este mapa |
|---|---|---|---|---|
| Un día corriente | 238 · 3.16 | 230 · 2.79 | 204 · 2.65 | 214 · 2.75 |
| Nochebuena | 258 · 3.38 | 256 · 2.94 | 224 · 2.83 | 240 · 2.87 |
| Nochebuena, lleno | 271 · 4.02 | 274 · 3.86 | 248 · 3.98 | 270 · 4.31 |
| Las doce uvas, lleno | 272 · 4.01 | 279 · 3.94 | 248 · 3.97 | 275 · 4.39 |
| Una meta, lleno | 243 · 4.13 | 248 · 4.08 | 217 · 3.69 | 240 · 4.12 |
| Agosto, lleno | 240 · 4.15 | 236 · 4.01 | 215 · 3.71 | 229 · 4.05 |

- **La portada pesa menos que el valle en todas las fechas.** Con el pueblo de hoy, la orilla llega a 3.37 millones y 282 llamadas.
- **La maqueta con el pueblo lleno pesa más**: de un 8 a un 12 %. Ahí la montaña se ve entera, también por detrás.
- Se mide con `node valle3d/peso-mundo.mjs valle remiendo`; ya abierta y aligerada, con `VIVO=1`.

## Cuatro movimientos que brincaban en todos los mapas
Salieron al revisar este mapa, pero venían de antes. Van en su propio PR, cada uno con su prueba.

![«Tú» al pasar por 100k, antes y después](../pulido-visual/669/pasar-un-campamento.webp)

- **«Tú» al pasar un campamento** brincaba 4.6 m en un cuadro. Subía por altitudes, y ahí un campamento son 4.5 m de golpe y una puerta del reino, veinte. Ahora anda por metros de camino (`montar.js: sube`). Lo vigila `subida_3d.mjs`, en los tres mapas.
- **El pescador se metía en el globero** al empezar la posada, si venía de la pizarra. Al planear los caminos, a quien ya había llegado se le seguía solo 18 s, y el pescador tarda 40 en irse; ahora se le sigue lo que dure el camino (`momentos.js: choca`). Lo vigila `como_se_mueven.mjs`.
- **Las Gemínidas del reino**: los tres bajaban 372 m en el tiempo del valle, que mide 178. Ahora tardan 36 s (`reino/mundo.js: BAJADA`), y en los tres mapas el brinco de la cumbre pisa el sendero a la velocidad con que lo anda, sin tirón. Lo vigila `geminidas_parejas.mjs`.
- **En las palmas**, un farol le quedaba delante de las manos al músico en el teléfono: toca casi dos metros más a la izquierda. `plaza_sin_taparse.mjs` mira ahora también los faroles y ese domingo.
