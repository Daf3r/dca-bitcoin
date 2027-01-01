# 905 · Las islas, pulidas antes de entrar

Lote 34. El dueño pidió mirar las islas a detalle antes de subirlas. Esto es lo que se veía flojo en las imágenes del 901 al 904 y cómo quedó. Todo vive en `valle3d/fuente/islas/`, salvo lo que se dice.

## Lo que cambió
| Qué se veía | Cómo queda | Dónde |
|---|---|---|
| El río bajaba por la ladera como una cinta azul | Una canaleta del astillero: tablones sobre caballetes, de tina en tina, que cae a la laguna. Los barquitos de papel bajan por ella | `rio-vivo.js`, `monte.js: bajo` |
| Tierra pelada en la ladera y bajo las patas de la canaleta | Pasto que baja por los lados, con una franja rota de tierra seca en medio | `tierra.js` |
| La loma entre la plaza y la laguna, vacía | Un barandal de cabo que sube con el camino de la escuela, un ancla vieja con su boya, otra boya y cristales caídos, con matas, hierba y flores | `loma.js` |
| Las flores, pintadas en el suelo como una mancha | Cada rodal va por ramos que se sueltan hacia la orilla, y más de la mitad de las flores con volumen están en la ladera que mira al pueblo | `tierra.js`, `alameda.js: brotes` |
| En las fiestas el barco se vestía y la plaza no | Banderines con los colores de la fecha, de farol en farol y del kiosco a la torre, sin pasar delante del reloj. En los días de silencio, ninguno | `fiestas-islas.js` |
| Los dos barcos con globo: cubierta vacía y cuerdas tiesas que no se amarraban a nada | Cabos con caída, dados vuelta en su cornamusa, y carga: cajones, costales, mandarinas y remos | `puerto.js: aire` |
| En diciembre, el portal le tapaba la cara a la maestra, y el cartero y el perro lo atravesaban al dar la vuelta | El portal va un paso adelante y es más chico, y la vuelta es más corta | `donde-nace.js`, `reparto.js` |
| El farol del caracol, delante de quien se columpia | Se corrió, con su luz | `vida-marina.js`, `velamen.js` |
| Raíces, matas y amarras del islote que no llegaban a tocar nada | Las raíces nacen de la roca, la grama cae por el canto en un faldón y cada cabo tiene su argolla | `casco.js`, `islotes.js`, `pasarelas.js` |
| Las losas del camino se metían en la rampa del timón | La piedra acaba donde empieza la rampa | `pasarelas.js` |
| El pozo de nubes, la única parada sin nadie | Quien vende los globos saluda desde el otro lado del pozo | `barriles-y-nubes.js` |
| Dos mandarinos de la milpa, sobre el camino de la escuela | Detrás de los surcos, fuera del paso | `milpa.js` |
| Las piedras de la última caída, cafés y redondas, en columna sobre la ladera | Las del prado: el mismo gris, de caras planas, a medio enterrar y de dos en dos | `rio-vivo.js: piedra` |
| Los banderines tapaban el letrero de la librería | La cuerda termina en el farol, antes de su techo | `fiestas-islas.js` |
| De cerca, las flores del suelo junto al camino parecían pelotas | De cerca van más menudas; de lejos se ven igual | `tierra.js: ramos` |
| Desde la vista de «Tú», detrás de la hamaca asomaba el pelo de quien levanta las pesas | Un arbolito queda en medio. En su primer plano no sale | `casco.js: arboleda` |
| Pinitos que salían del tronco de otro árbol o de la falda de un pino grande, y dos copas metidas una en otra detrás de la plaza | Se midió la distancia entre los 619 troncos de la isla de abajo y se corrieron los nueve encimados, menos de dos metros cada uno | `arbolado.js`, `mundo.js: SEPARA_RAICES` |
| Las señales de las etapas grandes, de piedra clara, se confundían con las losas, y en una rampa o en la plancha empinada quedaban en el aire | Dos pilotes con su franja, su soga y su tapa de latón, pegados al borde y a la altura de las tablas. En los otros cuatro mapas, las de piedra de siempre | `marca.js` |
| La tripulación se armaba entera en un solo cuadro, y la página se detenía medio segundo a los nueve de abrir | Se arma por turnos, un oso en cada uno: el paso más cargado baja de 1.8 millones de puntos a 377 mil | `guardia-islas.js: arma` |
| La tripulación aparecía de golpe cuando llegaba su archivo | Cada quien crece en su puesto, uno tras otro, en unos dos segundos y medio, como en los relevos | `guardia-islas.js: entra` |

**`reparto.js` es de todos los mapas**: por dónde da su vuelta el cartero en la plaza. Antes estaba escrito dentro de `vida.js`. Al unir las islas a la app toman la misma ruta que los demás, la del 817: con la suya, el cartero se quedaba parado delante del globero.

**Dos enganches en `montar.js`**, que en los otros mapas no cambian ni un píxel (se compararon «Tú» y una etapa grande, antes y después, en los cuatro): un mapa puede traer su vista de «Tú» (`mundo.js: VISTAS.tu`) y su señal de etapa (`marca.js: MARCA`).

## Las manos
Se miraron una por una, de cerca y desde dos lados: el timón, los cabos, el mazo, el catalejo, la lona, las pesas, el mapa, la charola, la guitarra, las tres visitas a la plaza y la canasta de la panadera. En la canaleta no hay nadie. Tres se corrigieron, en `oficios-de-mar.js`, sin cambiar el gesto:
- **El timón**: el puño quedaba detrás de la cabilla, sin rodear nada. Ahora rodea el aro entre dos cabillas y cambia de sitio con el mismo compás.
- **El libro**: las palmas miraban hacia afuera, de espaldas a la página. Ahora miran al libro, con el pulgar arriba, y la hoja queda entre las dos cuando se levanta.
- **La regadera**: la pata descansaba sobre el asa. Ahora la rodea.

## Lo que pesa
Los topes no subieron, así que lo nuevo se pagó quitando de donde no se nota.
- **El frasco de la maqueta se baja al abrirla**, junto con el bosque de atrás (`botella.js`, `espalda.js`). En la portada no hacía falta. Si la red falla, la maqueta sale sin él y el frasco se pone cuando llega.
- **Menos caras** en los tablones de las escalas, la quilla, los islotes, el vidrio del frasco y las argollas.
- **Los tablones y las bolitas de la maqueta**: un canto redondeado de pocos centímetros lleva un solo corte (44 triángulos en vez de 108), y las bolas pequeñas y las puntas de los cabos, menos gajos. Está en `util.js`; los osos no lo usan. De cerca no se distingue, ni en los diez puestos.
- **`verde-lejano.js` se queda en el archivo principal**: también aligera los árboles de lejos en la portada. Al sacarlo, la portada subía de 3.4 a 3.6 millones de triángulos.

| | Antes | Ahora | Tope |
|---|---|---|---|
| Sobre el valle, con la tripulación, las fiestas y las obras | 118.4 KB | 119.5 KB | 120 KB |
| El cuadro más cargado: la maqueta en Nochebuena, con el pueblo lleno | 3.59 M | 3.48 M | 3.6 M de triángulos |
| Lo que más llamadas pide: el mismo cuadro, en el teléfono acostado | 297 | 291 | 320 |

**Las fotos de la app se rehicieron todas** con el mapa pulido y unido a `main`: las del 903 todavía enseñaban el río viejo. Cambian 544. «La casa de la plaza» tiene ahora su toma (`tomas-islas.json`): con la del valle, la rockola la tapaba entera.

## Lo que se miró y no se cambió
- **Los roces entre vecinos al cambiar de escena.** `movimiento.mjs --reales`, los dos años enteros de calendario, con el portal de diciembre y sin él: tres, de una décima de segundo cada uno. Son de los guiones comunes: de la siesta a guardar (una patita, 27 cm), de las pupusas a la fogata (dos cabezas, 36 cm) y de la pizza a la lluvia (una patita, 26 cm). Los dos primeros salían igual en el valle. Ya están corregidos para todos los mapas (817): medido otra vez con días enteros, en las islas queda uno, de una décima. Los otros cuatro avisos son falsos: un brinquito al correr, o un escalón.
- **La panadera detrás de la fuente en la noche de los farolitos.** No está parada ahí: pasea con su farol alrededor, y cada vuelta pasa unos segundos por detrás. Moverla un paso no lo cambia.

## Al repetir una prueba con este mapa
Unas escogen el mapa con `MUNDO=islas` y otras con `MAPA=islas`. La que lleva `MAPA` no hace caso de `MUNDO`: corre el reino y sale en verde sin haber mirado las islas. Pasó con `la_foto_fija`. Cuál lleva cada una está en `tests/expediciones.mjs`, y la última línea de la prueba dice qué mapa fue.
