# 654 · Las fiestas del reino

Las tradiciones, sus fechas, sus trajes, su comida y sus guiones son los de siempre. Cambia con qué y dónde se celebran. El encargo es `LA-MONTANA.md`, apartado 14 (rama `claude/bocetos-montana-siguiente`). Solo se ve con [`?mundo=reino`](650-los-mundos-del-valle.md).

![Navidad, Semana Santa, agosto, septiembre, los difuntos y una meta](../pulido-visual/654/las-grandes.webp)

## Las seis grandes, desde la portada
Lo que se cuelga de la montaña **sale de la fecha, no del turno**: está el día entero y no aparece ni se quita a media tarde. Cuál toca lo dice `dia-3d.js: galaDelDia`, con las mismas cuentas de `cielo.js`.

| Fiesta | Cuándo | Qué se ve arriba |
|---|---|---|
| Navidad y Año Nuevo | Como hoy | Luces de almena en almena, coronas en las puertas y la estrella en la torre más alta del castillo, siempre más baja que la bandera |
| Semana Santa | De Ramos a Pascua | Mantos morados y palmas; en Pascua, todo blanco. **Jueves y viernes el reino calla**: los libros se guardan, no hay luces y la alfombra sube hasta la puerta grande |
| Agosto | Del 1 al 6 | Papel picado, pompones y gallardetes en las torres |
| Septiembre | Del 7 al 15 | Banderines azul y blanco, y un farolito en cada almena |
| Los difuntos | 1 y 2 de noviembre | Coronas de ciprés, flores de papel, ayotes con luz y una vela en cada ventana |
| La fiesta de una meta | Mientras dura | Oro y crema, y los libros salen de su torre más alto y más lejos |

Si una meta cae en una fiesta, se suman. Todo se cuelga de los sitios que apunta la propia obra (`taller.js: ANCLAS`), se arma al llegar la fiesta y se suelta al terminar. (`reino/engalana.js`)

## Las medianas, en la plaza
Las piezas son de roble, hierro y piedra, con telas azules, crema y granate. **Miden lo mismo que las de hoy**, así que ningún guion cambia. (`reino/enseres.js`, `reino/enseres-ano.js`)

![Cena, almuerzo, pupusas, Cruz de Mayo, boda, circo, fogata, cine y mercado](../pulido-visual/654/las-medianas.webp)

Diecinueve escenas sacan además algo propio, que va siempre detrás o a un lado: el pabellón de la boda y de los cuentos, el tablado del cine y del concurso, los estandartes, el puesto de feria y los faroles de noche. Al tablado nadie se sube. (`reino/decorado.js`)

Se quedan iguales las piscuchas, la piñata, el pastel, los juguetes, el portal, la alfombra de la plaza, la pantalla del cine, la comida y todo lo que se lleva en la mano.

## El tiempo
- **Con lluvia fuerte**, el agua sale por las gárgolas de la muralla. Ningún chorro cae en el camino ni en una puerta.
- **La noche que se va la luz**, el pueblo queda a oscuras y la montaña no, igual que hoy: se alumbra con velas y braseros.
- **Los copos de diciembre** no caen en el reino: a esa distancia eran puntos junto a la bandera. La nieve del suelo y el muñeco siguen.

## Lo que pesa
Llamadas de dibujo, el valle → el reino, con el pueblo lleno y la plaza en su escena. El tope son 320.

| | 1920 × 1080 | 390 × 844 | 844 × 390 |
|---|---|---|---|
| Un día corriente, sin nada más | 238 → 229 | 228 → 216 | 267 → 254 |
| **La cena de Nochebuena** | 271 → 266 | 271 → 263 | 303 → 294 |
| Agosto | 240 → 232 | 235 → 224 | 270 → 258 |
| La noche de los farolitos | 253 → 247 | 249 → 240 | 285 → 275 |
| Los difuntos | 254 → 248 | 250 → 241 | 286 → 276 |
| Lluvia | 261 → 253 | 253 → 242 | 291 → 279 |
| El peor momento del año | 298 → 296 | 296 → 285 | – |
| El paseo que más pesa | 314 → 309 | 309 → 299 | – |

Triángulos en la cena: de 4.45 a 4.54 millones en el monitor; en el teléfono, los mismos (4.2). Las formas ocupan 13 MB más en el monitor y 10 en el teléfono. Armar el valle, sin tarjeta gráfica, pasa de 1.0 a 1.6 segundos.

Se descarga, comprimido: el valle de hoy, 692 KB (691 antes de este paso); el reino, 738 (719 antes) más los 163 de la peña. Las fiestas van dentro del mismo archivo (unos 7 KB): pedirlas aparte habría hecho aparecer los adornos de golpe después de abrir.

## Cómo se comprueba
- `node tests/la_subida.mjs`: ningún paño ni guirnalda se mete en la piedra o queda en el aire; las 33 piezas que se sacan a la plaza dejan libre a cada oso durante un minuto entero y no se meten en nada.
- `node tests/cielo_y_estaciones.mjs`: qué fiesta toca cada día, durante años.
- `MUNDO=reino node valle3d/hojas.mjs <carpeta>`: las 91 escenas de la plaza en hojas de contacto. Se miraron todas en tres momentos: ningún gorro ni sobrevesta choca con lo que se lleva en la mano.

## Queda para después
- **PR 3**: las fotos, el respaldo sin 3D, los textos y «Qué hay de nuevo».
- **Lo que aquí no se puede medir**: la fluidez con una tarjeta gráfica, el iPhone y la tele de verdad.
