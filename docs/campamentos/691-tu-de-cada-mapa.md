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
- **El del sol, en el remendado**: al apartarse sube 4.3 m, y ya no parece parado en la bandera.
- **Las cifras de los campamentos** se corren si les cae encima el sombrero (`rotulos-3d.js: cifra`).

## Las fotos
Se repitieron las que enseñan a «Tú», en el valle y en el reino: visitas, firmas, constancia, ruta, mirador, cumbres del año, el cuarto, el osito de la mochila, su sticker y sus cuatro láminas. En las de grupo, los tres quedaron un poco más separados: el piolet le rozaba la cara al chiquitín.

- `acompanado: 1` en la pose sube el libro del mago sobre el sombrero; `guarda: 1` lo cierra detrás de la mochila. Los recortes llevan `guarda`: un libro suelto en el aire no se entiende.
- En las láminas del libro, de «Tú» se dice **el alto**, no el ancho, porque lo que lleva en la mano mide distinto en cada mapa.

## Lo que pesa
PESOS

## Cómo se prueba
- `tests/los_recuerdos.mjs`: ocho años de compras, y siempre hay sitio.
- `tests/orilla_viva.mjs PARTE=tresd`: la ventana «Equipo».
- `tests/los_guardianes.mjs`, `los_tres_hermanos.mjs`, `los_rotulos.mjs`: nadie toca a nadie y los letreros se apartan.
