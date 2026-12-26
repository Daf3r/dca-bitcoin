# 532 · La noche de las Gemínidas

Idea 11 de las cien. Las noches del 13 y del 14 de diciembre, de 19:00 a 5:00 (`cielo.js: geminidas`), cruzan estrellas fugaces y los tres de la cumbre bajan al prado, se
acuestan en una manta de cuadros y las cuentan. Todo está en `valle3d/fuente/geminidas.js`.

- **Las estrellas** (`fugaces`): seis filas de pequeñas y una de grandes, cada 36 segundos. Todas parecen salir del mismo punto, por encima de la cumbre, como las de verdad. Es una sola
  llamada de dibujo. Salen de los segundos de la hora, así que a la misma hora cruza la misma en todos los aparatos. Cada una nace en un punto de la pantalla y se queda fija en el cielo, aunque
  la cámara se mueva. Con nubes de frente se ven menos.
- **Los tres** (`mirador`): bajan sentados por el camino, saltan por encima de «Tú» y cruzan el prado a brincos; cada uno tarda catorce segundos (en los otros dos mapas el camino mide el doble, y tardan casi treinta: 669). En la cumbre miden el doble que en la plaza, así que se
  encogen por el camino. Se echan sobre su colchoneta enrollada (el cuerpo se inclina y las piernas se quedan en la manta). Con cada grande, uno la señala y el chiquitín levanta los brazos; el guía señala con el brazo del
  lado de la camisita, para que las manos no se topen.
  A las cinco vuelven a subir. El farolito es rojo a propósito: con luz roja se siguen viendo las estrellas.
- **Nadie pasa por dentro de nadie**: al bajar va primero quien se echa más lejos del sendero, y al subir, al revés, con dos segundos entre uno y otro. El brinco de la cumbre primero sube y
  luego cruza; las esquinas del sendero se toman en curva (`en3`), y a «Tú» se le pasa por encima (`salva`), ande por donde ande. Antes de salir, cada quien termina lo que hacía arriba.
- **Dónde**: `visitas.js: CIELO`. A lo ancho, entre el pueblo y la milpa; en vertical, en el claro de los animales, que ese rato se quedan sin sitio (`vis.cede`) y su botón se esconde.
- **Si esa noche se acampa** ([521](521-al-guardar-una-compra.md)), los tres están en la orilla con «Tú» y en el prado no hay manta; las estrellas sí cruzan, y desde allá no se reflejan en el lago
  (con la acampada y la Navidad se pasaba de 320 llamadas).
- **La cámara**: «Cumbre» se va con ellos al prado, y el Modo ambiental y la tele los miran más (`director-camara.js: estrellas`).

En la demostración, `?hora=noche&geminidas&t=37`; con `geminidas=0.5`, a medio camino.

Pruebas: `cielo_y_estaciones.mjs`, `director_camara.mjs` y `valle_3d.mjs`.
