# 680 · Los tres hermanos, en el reino

Lote 22, PR B. El mismo día de [670](670-los-tres-hermanos.md), a las mismas horas, con lo de afuera del pueblo cambiado de lugar: en el reino se hace en la calle del castillo.

| Hora | En el valle | En el reino |
|---|---|---|
| 7:30 | Saludan a «Tú» | Igual, en su camino |
| 8:30 | Pescan | **La ronda**: dan la vuelta al prado del pozo detrás del guardia. El chiquitín lleva una escoba por lanza. Al pararse, el guardia se voltea y se saludan |
| 10:00 | La escuela | **El castillo**: el de la camisita se pone una corona de papel, el guía le hace una reverencia y el chiquitín cuida la puerta con la escoba |
| 11:30 | Las cartas y la librería | **Las cartas**: con el cartero, casa por casa, en la calle |
| 12:20 y 13:30 | Comen y duermen la siesta en la plaza | Igual |
| 15:00 | El gato, sobre el mural | **El gato, sobre el techito del pozo** |
| 17:00 | El atardecer en la playa | **El atardecer en lo alto**, junto a la corona de la cumbre |
| 18:45 en adelante | Su nieve | El balcón de los libros |

![El castillo](../pulido-visual/tres-hermanos/680-el-castillo.webp)
![La ronda](../pulido-visual/tres-hermanos/680-la-ronda.webp)
![Las cartas](../pulido-visual/tres-hermanos/680-las-cartas.webp)
![El gato](../pulido-visual/tres-hermanos/680-el-gato.webp)
![El atardecer](../pulido-visual/tres-hermanos/680-el-atardecer.webp)
![El cuento](../pulido-visual/tres-hermanos/680-el-cuento.webp)

## El atajo
La trampilla está detrás del balcón. Salen, ya chicos, por **la puerta nueva de la torre de los libros**, que da a la calle. A la plaza llegan por detrás de las casas, como los vecinos.

![Salen de la torre](../pulido-visual/tres-hermanos/680-salen-de-la-torre.webp)

## Qué no poner en su camino
El prado del pozo es la vuelta de la ronda (`reino/tres-lugares.js: RUTA`). El tercer puesto del mercado, el verde, iba a quedar en medio: está contra la peña, a la izquierda. Algo nuevo ahí se mira con `hermanos.mjs … --hora 09:00:05`, desde arriba.

En la calle del castillo, el pretil tapa hasta el pecho a quien se para junto a él: el chiquitín espera del lado de las casas. En el pozo, el guía busca a la derecha del guardia para no taparlo.

## La corona y la escoba
Son las únicas cosas que llevan. La corona espera en un banquito y la escoba, recostada en un barril; al irse, cada quien deja la suya donde estaba. Hay una escoba en el pozo y otra en el castillo. La corona pasa por encima de la frente, no por delante de los ojos.

![La corona](../pulido-visual/tres-hermanos/680-la-corona.webp)

## De qué archivo es cada cosa
| Archivo | Qué |
|---|---|
| `valle3d/fuente/reino/tres-lugares.js` | Los sitios, los caminos y lo que hace cada uno. Lo de la plaza y casi todos los gestos salen del de siempre, con los mismos nombres |
| `reino/tres-casa.js` | La puerta, el arcón, el barril, el banquito, la escoba y la corona |
| `reino/capital.js`, `reino/taller.js` | La puerta de la torre |
| `tres-camino.js` | Cómo saludan a «Tú» en el camino. Lo usan los dos mapas |
| `app/static/hermanos-3d.js: EN_EL_MAPA` | Qué rato cambia por cuál en cada mapa |

## Cuánto pesa
Portada, 1920 × 1080, en los días medidos. Contado sin tarjeta gráfica.

| Día | Triángulos | Antes de la [sombra ligera](690-la-sombra-ligera.md) | Llamadas |
|---|---|---|---|
| 18 nov, un día cualquiera | 4.68 M | 4.92 M | 276 |
| 22 y 23 dic, los más llenos | 5.15 M | 5.45 M | 300 |
| 4 may | 4.25 M | – | 279 |

Ellos suman entre 105 y 173 mil triángulos y de 7 a 12 llamadas. Ningún día medido pasa de 320 llamadas.

**Falta**: las fotos fijas del reino y de la cumbre enseñan todavía a los tres sentados y la torre con su puerta de antes. Solo las ve quien no tiene 3D, y un momento mientras el 3D llega.
