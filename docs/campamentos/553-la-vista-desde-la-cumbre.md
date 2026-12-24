# 553 · La vista desde la cumbre

Idea 70 de las cien. Uno se sienta en la cumbre con los tres y mira lo que ellos miran: el pueblo, el cafetal, el lago y la otra orilla.

## Cómo se llega
- **Tocando la cumbre** en la portada (la nieve, el mirador o la bandera). Tocar a un osito sigue siendo saludarlo.
- Desde el cartel de «Cumbre» del recorrido: «Sentarse con ellos», y de vuelta «Verla de frente». No lleva botón en la barra: es la misma cumbre.
- En la ventanita y en el Modo ambiental, que pasa por ahí él solo: de día, una escena más; al irse el sol y de noche, más a menudo (`director-camara.js: cima`). La tele no va: sus tarjetas taparían a los tres.

## Qué se ve
- **La montaña, la cumbre y la bandera no cambian**, ni los tres: ya estaban sentados. Solo se pone la cámara detrás de ellos.
- Hacia ese lado no había nada modelado. `otra-orilla.js` trae la orilla de enfrente con pinos y luces, dos filas de cerros, el volcán de dos picos, las lomas del poniente (que cierran el borde del terreno) y el túnel de donde sale el tren.
- Las casas del pueblo tienen ventanas también por detrás; de noche se encienden.
- El cartel cambia con la hora. La noche de las Gemínidas (532) los tres están en el prado: el sitio está libre y el cartel lo dice.
- De pie no caben a los lados: se mira desde más atrás y más alto, y ellos quedan debajo del pueblo.

## Cómo está hecho
- **Solo existe allá arriba.** Se arma la primera vez que se sube y se dibuja mientras se está o se va de camino. Las demás vistas no pagan nada. El espejo del lago se alarga hacia el sur por ese rato.
- **La cámara no cruza la montaña**: se acerca y le da la vuelta por el naciente sin dejar de mirar a los tres (`vuelo`).
- Con «Girar», primero baja al valle y ahí queda libre.
- Llamadas: 224 un día cualquiera y 283 en Navidad (tope, 320). En el teléfono, 226 y 262.

## Se miró en imagen
El vuelo de ida y de vuelta en tira de cuadros; de día, al amanecer, de tarde y de noche; en Navidad y con las Gemínidas; con «Tú» en ocho alturas del camino; en 1920 × 1080, 1100 × 1000, tableta, teléfono de pie y acostado.

Pruebas: `tests/lugares_nuevos.mjs` y `tests/director_camara.mjs`.
