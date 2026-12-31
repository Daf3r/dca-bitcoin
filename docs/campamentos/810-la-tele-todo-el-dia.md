# 810 · La tele, todo el día

El dueño deja el modo TV abierto en la computadora casi todo el día: 1920 × 1080, con tarjeta gráfica. Aquí está lo que se midió dejándolo andar días enteros, de las 5:00 a las 23:00, que es cuando se duerme.

## Qué se ve en un día

| De 5:00 a 18:30, en % | Valle | Reino | Remendado |
|---|---|---|---|
| La portada | 34.2 | 34.8 | 34.3 |
| Los hermanos y Puppy, con quien viene a verlos | 26.9 | 24.8 | 27.2 |
| La plaza y los vecinos | 23.9 | 18.5 | 23.4 |
| Las historias de la tarima que flota | — | 5.7 | — |
| La orilla, la laguna, el tren y «Tú» | 12.6 | 13.1 | 12.7 |
| Recuerdos y tomas | 2.4 | 3.1 | 2.4 |

- La portada nunca baja de un tercio, y no pasan más de 83 segundos sin ella (`director-tele.js: SIN_CASA`).
- Los hermanos y Puppy quedan entre 25 y 35 de cada cien, contando todo: en los recuerdos también salen, y con ellos el reino llega a 26. Se quedaban en 16: el arreglo está en el [811](811-un-rato-con-alguien.md).
- La plaza se lleva casi una de cada cuatro; en el reino, una de cada cinco, porque ahí están también las historias de la tarima.
- De noche manda la portada, con 42 de cada cien. Le sigue la plaza: 28 en el valle, 24 en el reino y 29 en el remendado.

**Un lugar no vuelve antes de unos diez minutos** (`NO_VUELVE`). En un día se ven unos 890 planos, de cerca de cien clases, y la mitad tarda más de un cuarto de hora en repetirse. Lo que sí vuelve antes es la vista entera de la plaza y la de la laguna, que son el descanso entre un acto y otro.

**Si no hay tiempo para una escena completa antes de que cambie el turno**, no empieza: se escoge otra.

## Antes y ahora
A 1920 × 1080: a las 10:05 (un recuerdo), un rato con los hermanos y la canción de la plaza. Antes, la tele iba al sitio y encima ponía el saldo y un letrero que lo explicaba. Ahora se acerca a quien está haciendo algo y no lleva nada encima.

![El valle](../pulido-visual/tele-en-vivo/antes-ahora-valle.webp)
![El reino](../pulido-visual/tele-en-vivo/antes-ahora-reino.webp)
![El remendado](../pulido-visual/tele-en-vivo/antes-ahora-remiendo.webp)

## Cuánto ocupa

Un día y medio seguido, sin cerrar la página:

| Memoria, en MB | Al abrir | 12:00 | 23:00 | 11:00 del otro día |
|---|---|---|---|---|
| Valle | 42 | 80 | 95 | 102 |
| Reino | 48 | 94 | 107 | 115 |
| Remendado | 49 | 83 | 102 | 111 |

El primer día sube porque se va bajando lo de cada hora: la cocina, la fogata, los juegos. Después queda casi plano. En un solo día repetido, la segunda vuelta ocupa un megabyte y medio más que la primera.

**Había dos fugas, y no eran de un día sino de cada recuerdo:**
1. *En la tarjeta gráfica.* De una pieza hay dos formas: la entera y una sencilla para verla de lejos (`detalle.js`). Si se tiraba mientras se veía la sencilla, la entera se quedaba. Pasaba con el letrero de cada recuerdo y con las cabinas del teleférico, unas ocho veces al día. Ahora, al tirar una se tiran las dos.
2. *En la página.* El plan del día de los hermanos y sus caminos se guardaban para siempre, y cada recuerdo pide el de otra fecha. Ahora se guardan los últimos (`util.js: recientes`).

## Qué no la corta
- **El ratón.** Al moverlo salen los botones y se van solos a los cuatro segundos; la cámara ni se entera.
- **Otra ventana encima.** Todo se queda quieto y al volver sigue en el mismo segundo. Si se tarda más de minuto y medio, o la computadora se durmió, al volver es hoy.
- Una compra nueva o una meta entran siempre; al acabar, el paseo sigue.
- Si llega el precio o cambian los datos a media función, no se empieza de nuevo. Al crecer la montaña sí pasaba: el segundo aviso le quitaba el reloj al valle que se estaba armando, y en el fundido se veían las letras dobles. Mientras se arma una, los demás avisos esperan (`paisaje-3d.js: creciendo`).
- Las cuentas largas se reparten en ratitos de un milisegundo y medio (`tapado.js: aRatos`): a 170 cuadros por segundo cada cuadro dura seis.

## Lo que solo se ve si no se cierra
A las 17:45, con la página ya abierta, detrás de la montaña salía un disco café enorme. Era la sopa del cucharón de Puppy: al armarse la cocina, suelto y sin quien lo llevara, mide 39 metros. Ahora no se ve hasta que se reparte (`peluche-cocina.js`), y `tests/el_puppy_chef.mjs` lo mira.

## Cómo se mide
- `valle3d/un-dia.mjs` vive un día con el reloj acelerado: qué se ve en cada momento, una foto cada tanto y lo que pesa la página cada hora. Un día tarda unos cuarenta minutos.
- `valle3d/que-crece.mjs antes después --neto` compara dos retratos de la memoria y dice qué quedó de más y quién lo sujeta.
- `tests/tele_no_crece.mjs`, en el CI con los tres mapas: vive dos veces el mismo día y falla si la segunda ocupa un 5 % más, o si queda en la tarjeta una sola forma que no esté en la escena.
- `tests/crece_tele.mjs`: la montaña que crece, con avisos llegando a media obra.

Lo que no se puede medir aquí es la computadora de verdad durante horas: se le pide al dueño.
