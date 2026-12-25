# 554 · Un día en la playa

Idea 39 de las cien. Detrás del puente hay una playa de arena oscura, con palmeras, olas y una estación pequeñita. Algunos días medio pueblo se va para allá en el tren y la plaza se queda tranquila.

## Cuándo van
| Días | Qué pasa |
|---|---|
| Lunes, martes y miércoles Santo | Playa, de 8:00 a 17:00 |
| Jueves y Viernes Santo | Silencio en la plaza, como siempre: sin campana ni música |
| Sábado de Gloria y Domingo de Pascua | A la laguna, como en el [534](534-verano-en-la-laguna.md) |
| Del 1 al 4 de agosto | Playa, de 8:00 a 17:00; el domingo, desde las 10:00, después de misa |
| 5 y 6 de agosto | La fiesta es en la plaza |

- Mandan la lluvia, las fiestas, las visitas y el cumpleaños de alguien: si a media tarde le toca otra cosa a la plaza, se vuelven antes (`dia-3d.js: finDePlaya`).
- Si ese día toca pintar el mural de la escuela ([571](571-el-mural-de-la-escuela.md)), primero lo pintan y se van a las 12:00. Le tocó al martes Santo de 2026; hasta 2029 no se repite.
- La regla está en `fechas-3d.js: diaDePlaya`, y la fecha sale de la Pascua de cada año.

## Quiénes van
La panadera, la abuela, el globero, la maestra, el cartero y los dos oseznos. En la plaza se quedan el músico y el pescador. La ficha está en [los guiones](../valle-3d-guiones.md).

**Son los mismos osos, nunca una copia**: salen de la plaza a pie, y solo cuando ya nadie va de camino aparecen en la playa, por el lado del túnel. Al irse, al revés. Nadie puede estar en dos sitios.

## El lugar
- `playa.js`: la arena, el ramal con su túnel, el apeadero con techo de palma, nueve palmeras, la lancha varada y las olas.
- **El tren es el de siempre.** Da la vuelta en 64 segundos y pasa más de la mitad escondido en el túnel del puente. En ese rato sale por aquí, para trece segundos y se vuelve a meter antes de asomar por el otro lado. Los días de playa lleva el equipaje en el techo.
- **Las olas** son una malla con su propia cuenta: vienen, rompen, suben por la arena y dejan el encaje y lo mojado. El osezno usa la misma cuenta para correrles, así que nunca lo alcanzan ni corre solo.
- La hamaca es la de la siesta, más honda, colgada de dos palmeras. En la primera versión la falda de la abuela atravesaba la tela.
- De noche solo alumbra el farol del apeadero, y la luz del faro pasa por el agua.

## En la app
- Botón «Playa» en el recorrido, con su cartel según la hora (`playa-3d.js`). También en la ventanita, la tele y el Modo ambiental.
- La cámara va del viaducto a la playa detrás del tren. Los días de playa se queda ahí un tercio del tiempo (`director-camara.js: SE_FUERON`).
- Mandan las olas en el sonido; el pueblo casi no se oye.
- Al volar pasa por encima de los techos y del tren. Con «Girar», primero vuelve a la portada.
- Desde la portada se ve por encima del puente: las palmeras, el apeadero y la gente.

## Lo que pesa
Llamadas: 173 en la playa llena, 267 en la portada ese día y 275 en la portada del teléfono en Nochebuena (tope, 320). Desde la orilla del lago no se dibuja: queda a trescientos metros.

## Se miró en imagen
La llegada, la estancia y la vuelta en tira de cuadros; cada modelo por seis lados; el osezno y la ola durante una ola entera; la pelota durante dos pases; de día, de tarde y de noche; en 1920 × 1080, 1440 × 900 y el teléfono. Los caminos se midieron además con una cuenta: nadie pisa a nadie, ni la sombrilla, ni la hielera.

El día entero se mide con `node valle3d/movimiento.mjs playa` ([546](546-moverse-parejo.md)). Encontró tres tirones que en las tiras no se veían: la abuela pasaba de acostada a caminando en un cuadro (ahora se baja, se pone de pie y se va), al osezno le daban vueltas las piernas al dejar la ola, y el brinco de la pelota se cortaba en el aire al llegar la hora de irse.

Pruebas: `tests/cielo_y_estaciones.mjs` (los días), `tests/director_camara.mjs`, `tests/sonidos_valle.mjs` y `tests/lugares_nuevos.mjs`.
