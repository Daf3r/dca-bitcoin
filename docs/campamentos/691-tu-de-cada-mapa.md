# 691 · El «Tú» de cada mapa

Lote 21. Lo pidió el dueño: «pensaba mejorar el oso escalador, siempre es el mismo en todos los mapas». Aprobó los modelos el 26 dic 2026; la ficha con sus láminas está en `docs/pulido-visual/tu-por-mapa/`, en la rama `claude/bocetos-guardianes`.

![Los tres, caminando y con una compra](../pulido-visual/691/caminan.webp)

| Mapa | Quién es | En la mano | Al entrar una compra |
|---|---|---|---|
| Valle | Montañista: casco, chaqueta roja, la cuerda al pecho | Piolet | Lo alza y brinca |
| Reino | Aprendiz de mago: sombrero de punta doblada, túnica, un libro que flota | Bastón | El libro se abre y suelta chispas |
| Remendado | Aventurero: boina y chaqueta de retazos | Aguja con hilo | Da dos puntadas |

**Decidido, no se vuelve a preguntar**
- **Manda el traje del mapa.** Las paradas ya no le cambian la ropa: le dejan un recuerdo en la mochila.
- Un solo sombrero. Con lluvia va encima un capote **sin capucha**; en Navidad, la bufanda.
- La cara, la talla, la mochila naranja y la cinta de la vara son siempre las mismas: así se le reconoce en los tres.

## Los recuerdos
- Cada parada deja uno. Cada clase de lugar tiene su sitio fijo en la mochila, así que nunca hay dos en el mismo.
- Los seis de una región se juntan en **una cuenta** de su color. Una etapa deja **una de oro**.
- Nunca pasan de seis recuerdos y 18 cuentas. Con más, quedan las últimas.
- Tienen dibujo propio los seis del lago y los seis de la costura; los demás, el de su clase con el color de la región. Al hacer una región nueva se le dibujan los suyos (`tu-recuerdos.js: PROPIO` y `mochila.js: PROPIO`).

## La ventana «Equipo»
Donde se ve el valle en 3D, o su foto, las perchas son los recuerdos: se toca uno y «Tú» se da la vuelta para enseñarlo puesto. El que falta sale en gris, con «Se consigue al visitar este lugar».
Donde el paisaje es el dibujo, siguen los siete trajes de antes: ahí la ropa sí cambia.

![En el monitor y en el teléfono](../pulido-visual/691/equipo.webp)

En el teléfono, los botones de abajo se ven siempre enteros. A 390 × 844, 360 × 640 y 320 × 640 cabe todo sin deslizar, también con las cuentas: cede la foto. Con letra grande en un teléfono de 640 de alto sí se desliza, y lo de arriba pasa por debajo de los botones. Al tocar un recuerdo, la ventana no cambia de alto.

## De qué archivo es cada cosa
| Archivo | Qué |
|---|---|
| `valle3d/fuente/tu-traje.js` (cada mapa trae el suyo) | La ropa, sus gestos, su luz y lo que mide su sombrero |
| `tu-comun.js`, `tu-motor.js` | Las telas y la mochila; cómo mueve la vara |
| `tu-recuerdos.js` | Los recuerdos cosidos a la mochila |
| `app/static/orilla.js: mochila` | Qué lleva hoy, según las paradas |
| `app/static/mochila.js` | La ventana «Equipo» con recuerdos. Se pide al ir a la orilla |
| `valle3d/equipo.mjs`, `equipo.py` | Sus fotos: `guia-mapa`, `guia-espalda`, `guia-mini` y `guia-recuerdos` |

**La vara tiene su propio hueso** y la patita va pegada a ella: por eso no se le suelta ni se dobla. Al andar la planta con el pie contrario y la punta no resbala.

## Con quién se cruza
- **Los hermanos, a las 7:30**: con alguien cerca recoge el brazo y gira la vara. Lo más cerca que pasa una patita es un metro, también si entra una compra corriente en ese momento.
- **El guía, junto a la cascada del reino**: se para medio paso más afuera, para que el ala del sombrero no le tape la cara (`tres-camino.js`).
- **Los hermanos, si entra una compra**: van delante de él a 55 metros por segundo como mucho (`tres.js: DELANTE`). A 60, en las curvas cerradas del reino, el chiquitín daba un tirón en los hombros del guía.
- **Su base, en la última rampa del reino**: es la más empinada y media base quedaba dentro de ella. Ahí «Tú» se alza hasta 34 centímetros, poco a poco (`reino/mundo.js: ALZA`). Solo él: los hermanos y el compañero no llevan base.
- **El del sol, en el remendado**: al apartarse sube 4.3 m, y ya no parece parado en la bandera.
- **En la tele, al entrar una compra**: la cámara encuadra con el contorno de cada uno (`tu-traje.js: CONTORNO`), que dice hasta dónde llegan la patita, la vara y el libro. Si cambias lo que lleva, mide el contorno de nuevo y corre `vuelo_tele.mjs` y `hermanos_tele.mjs`. La toma también cuida las caras de los guardianes: el del sol salía parado en la boina.
- **El libro del mago** sube sobre el sombrero mientras los hermanos estén a menos de 21 metros. Con 11, a veces le tapaba la cara al de la camisita.
- **Las cifras de los campamentos** se corren si les cae encima el sombrero (`rotulos-3d.js: cifra`).

## Las fotos
Se repitieron las que enseñan a «Tú», en el valle y en el reino: visitas, firmas, constancia, ruta, mirador, cumbres del año, el cuarto, el osito de la mochila, su sticker y sus cuatro láminas. En las de grupo, los tres quedaron un poco más separados: el piolet le rozaba la cara al chiquitín.

- `acompanado: 1` en la pose sube el libro del mago sobre el sombrero; `guarda: 1` lo cierra detrás de la mochila. Los recortes llevan `guarda`: un libro suelto en el aire no se entiende.
- En las láminas del libro, de «Tú» se dice **cuánto ocupan mil puntos de su foto**, no el ancho: lo que lleva en la mano y en la cabeza mide distinto en cada mapa (`libro-abierto.js: colocar`).
- En la foto fija del reino mide 8.2 metros, con su sombrero (`foto-fija.js`).

## Lo que pesa
| | Valle | Reino | Remendado |
|---|---|---|---|
| Triángulos de «Tú» | 47,684 | 47,260 | 48,356 |
| Con la mochila llena | 51,488 | 51,064 | 52,160 |
| Y con lluvia, en la orilla | 54,248 | 53,884 | 55,124 |

El tope es de 52,636; lo de la lluvia en la orilla se aceptó hasta 55,260. No añade llamadas: la vara, la mochila y los recuerdos van en su misma malla.

En la portada, el reino queda en 167.7 KB sobre el valle de siempre (tope 168) y el remendado en 114.3, ya con los hermanos (tope 120). **Lo próximo que se añada al reino va en un archivo aparte.**
Las fotos del equipo son 280 a 330 KB por mapa y 150 KB los recuerdos; se piden al abrir la ventana.

## Cómo se prueba
- `tests/los_recuerdos.mjs`: ocho años de compras, y siempre hay sitio.
- `tests/orilla_viva.mjs PARTE=tresd`: la ventana «Equipo».
- `tests/vuelo_tele.mjs` y `hermanos_tele.mjs`: en la tele cabe entero y no le tapa la cara a nadie.
- `tests/los_guardianes.mjs`, `los_tres_hermanos.mjs`, `los_rotulos.mjs`: nadie toca a nadie y los letreros se apartan.
