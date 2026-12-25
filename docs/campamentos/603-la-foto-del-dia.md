# 603 · La foto del día

Lote 16, idea 24. Cada día el fotógrafo del pueblo le toma una foto a la plaza, siempre desde el mismo sitio. Las fotos están en **Historia → La sala de cuadros → «La foto del día»**: se abre un álbum por la última y se pasan las hojas hacia atrás, hasta el día de la primera compra.

**No van en un tablón de la plaza.** El dueño ya quitó uno porque tapaba al cartero. La sala de cuadros es donde están las otras fotos del pueblo (la de fin de año y «El mismo lugar»), así que esta va con ellas.

## Qué se ve
- La foto con su borde de papel y, al pie, qué pasaba y a qué hora: «Tarde de trompos · 7 jul 2026, 3:30 p. m.».
- Las flechas (o el dedo) pasan un día; el calendario va a una fecha; el deslizador recorre el año.
- **«Pasar las hojas»** corre solo, de semana en semana: un año en tres cuartos de minuto. Es donde más se nota cómo cambia el valle: las flores de febrero, la lluvia, los banderines de septiembre, las luces de diciembre.
- «Guardar esta foto» la baja en JPG. No lleva ni una cifra ni un nombre.
- La de hoy sale a su hora. Antes, la última es la de ayer y se dice cuándo toca la de hoy.

## Cómo está hecho
- **No se guarda ninguna foto, ni aquí ni en el servidor.** Todo en el valle sale de la fecha y la hora, así que el valle vuelve a sacar la de cualquier día, igual en todos los aparatos. Por eso el álbum tiene ya todos los días desde que empezó el libro.
- `viaje.js: fotoDe(fecha)` dice la hora, el momento y el segundo. Si ese día hubo algo especial, es eso; si no, un rato distinto cada día. En 2026 salen 32 momentos y solo una vez se repite el del día anterior. No se retrata la plaza dormida, la fogata ni la misa: está vacía.
- `montar.js: fotoDelDia` pone el valle en ese día, saca el cuadro con la cámara del fotógrafo (`FOTOGRAFO`) y deja la hora y el reloj como estaban. Al cerrar, `alHoy` devuelve el día.
- «Tú» no sale: en el sendero va a otra escala y, desde la plaza, parecía un gigante sobre las casas. Los letreros del camino tampoco, porque llevan cifras.
- `foto-del-dia.js` se pide al abrir. El marco sale solo con el valle en 3D, igual que «El mismo lugar».
- La lista de momentos corrientes de la plaza es la misma de la rockola (`rockola.js: DE_DIARIO`).

## Visto en imagen
Treinta y seis fechas con el 3D de verdad: Reyes, 14 de febrero, Ramos, la Cruz, las madres, los padres, la pizza, la antorcha y el desfile de septiembre, difuntos, posadas, Nochebuena a medianoche, Navidad, el 31, y días corrientes al amanecer, a mediodía, de noche y con lluvia. El álbum, a 320 (con letra grande), 390, 768, 844 × 390, 1440, 1920 y 2560.

## Prueba
`tests/foto_del_dia.mjs`: la misma fecha da la misma foto, el año no se repite, los límites, pasar las hojas, guardar y que el valle vuelva a su sitio.
