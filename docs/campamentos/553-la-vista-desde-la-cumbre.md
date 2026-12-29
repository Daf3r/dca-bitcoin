# 553 · La vista desde la cumbre

Idea 70 de las cien. Uno se sienta en la cumbre con los tres y mira lo que ellos miran: el pueblo, el cafetal, el lago y la otra orilla.

## Cómo se llega
- **Tocando la cumbre** en la portada (la nieve, el mirador o la bandera). Tocar a un osito sigue siendo saludarlo.
- Desde el cartel de «Cumbre» del recorrido: «Sentarse con ellos», y de vuelta «Verla de frente». No lleva botón en la barra: es la misma cumbre.
- En la ventanita y en el Modo ambiental, que pasa por ahí él solo: de día, una escena más; al irse el sol y de noche, más a menudo (`director-camara.js: cima`). La tele no va: sus tarjetas taparían a los tres.

## Qué se ve
- **La montaña, la cumbre y la bandera no cambian.** La cámara se pone detrás de los tres.
- **Los tres se acomodan en rueda** mientras uno sube: en su repisa están tan juntos que, desde atrás, la cabeza del guía tapaba al de la camisita. Se corren a brinquitos, sentados, y al irse vuelven a su puesto por el mismo camino. Así se ven tres cabezas enteras, con aire entre ellas y el paisaje encima.
- Hacia ese lado no había nada modelado. `otra-orilla.js` trae la orilla de enfrente con pinos y luces, dos filas de cerros, el volcán de dos picos, las lomas del poniente (que cierran el borde del terreno) y el túnel de donde sale el tren.
- Las casas del pueblo tienen ventanas también por detrás; de noche se encienden.
- El cartel cambia con la hora. La noche de las Gemínidas (532) los tres están en el prado: el sitio está libre y el cartel lo dice.
- **Quien se sienta ahí es «Tú»**: a medio vuelo deja de verse en el sendero, con su compañero, y al bajar está donde estaba. Si no, salía partido por el guía o por el borde.
- El observatorio y la bandera quedan fuera del cuadro: solo asoma la orilla del mirador. En el teléfono de pie la cámara es la misma, más abierta y girada hacia el poniente.

## Cómo está hecho
- **Cada mapa se sienta donde su montaña no lo tapa** (`mundo.js: ASIENTO`). En el mundo remendado se mira por el otro hombro y el vuelo entra por el poniente. [866](866-la-cumbre-sin-capucha.md)
- **Solo existe allá arriba.** Se arma la primera vez que se sube y se dibuja mientras se está o se va de camino. Las demás vistas no pagan nada. El espejo del lago se alarga hacia el sur por ese rato.
- **La cámara no cruza la montaña**: se acerca y le da la vuelta por el naciente sin dejar de mirar a los tres (`vuelo`).
- **El acomodo** (`en-rueda.js`) dura 3 s y va por puntos de caída medidos: el chiquitín se aparta, el guía pasa entre él y el farol, y él se sienta atrás. Nadie roza a otro. `vida.js` no se tocó: solo se mueve el cuerpo; los gestos siguen siendo los suyos. Mientras tanto no se tiran bolas de nieve.
- El regalo verde de Navidad se corrió un paso: le queda entre los pies al guía en los dos acomodos.
- Con «Girar», primero baja al valle y ahí queda libre.
- Llamadas: 269 un día cualquiera y 300 en Navidad (tope, 320), ya con la montaña que sigue. En el teléfono, 234 y 268.

## Se miró en imagen
El vuelo de ida y de vuelta en tira de cuadros; el acomodo, de frente y desde arriba, también con los regalos; de día, al amanecer, de tarde y de noche; en Navidad y con las Gemínidas; con «Tú» en ocho alturas del camino; en 1920 × 1080, 1100 × 1000, tableta, teléfono de pie y acostado, tableta, cuadrada y ultraancha (2560 × 1080).

El acomodo se mide con `node valle3d/movimiento.mjs rueda`.

Pruebas: `tests/lugares_nuevos.mjs`, `tests/director_camara.mjs` y `tests/valle_3d.mjs` (las tres cabezas, en cuatro tamaños).
