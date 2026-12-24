# 485 · El libro que se abre

Idea 87 de [la próxima versión](../proxima-version.md). El dueño vio que a Historia le faltaba mucho: nueve tarjetas con el mismo peso y ninguna que mandara. Ahora lo primero
que se ve es un libro desplegable con el valle dentro. Sustituye a las postales de «Recuerdos del valle» (campamentos 366, 367 y 443), con los mismos controles.

- **Qué cuenta**: los mismos recuerdos de siempre (`recuerdos.js: recuerdos`): la primera compra, los campamentos, las etapas, la mejor racha, las compras extra, los meses y las
  cartas. Se abre por el último. La página lleva impresa la fecha y, si fue una compra, sus sats; el texto de verdad está al lado.
- **Once páginas**: primera compra, cabaña (100,000), torre del vigía (1 millón), cumbre (de 10 millones en adelante), racha de noche, lluvia, bosque y carta. Las etapas se turnan
  mirador, muelle y tren, para que un libro con muchas no repita siempre la misma.
- **Es CSS, no WebGL** (`libro-abierto.js`): una mesa inclinada con `preserve-3d` y las láminas clavadas por abajo. Se ve igual en el teléfono, sin 3D y sin tarjeta gráfica. Solo
  se mueven `transform` y `opacity`.
- **Pasar la hoja** dura 1.3 s: las láminas se acuestan de adelante atrás, gira la hoja y se levantan las nuevas de atrás adelante. Si se piden varias seguidas, manda la última.
  Con los efectos en «ninguno», cambia sin moverse. Con «todos», los ositos se mecen un poco y el libro se ladea con el ratón.
- **Las láminas** (`lamina-*.webp`, 38, de 15 a 80 KB) salen del valle en 3D: `postales.mjs` admite `capas`, que corta la escena por distancia a la cámara y deja lo demás
  transparente. `laminas.py` quita los pedacitos sueltos, redondea el fondo y pone el canto de papel. Solo se piden las de la página que se abre.

Para rehacerlas: `node valle3d/postales.mjs valle3d/libro.json <carpeta>` y `python3 valle3d/laminas.py <carpeta>`. Dice el tamaño de cada una: si cambia, se cambia en su clase
`.lamina-…` de `styles.css`. Una página nueva necesita su escena en `ESCENAS`, su dibujito en `recuerdos.js: paisajes` y su línea en la prueba.

Pruebas: `tests/dieciseis_recuerdos.mjs` (las láminas existen, el libro cabe en su tarjeta en tres anchos, y al pasar varias hojas seguidas queda la última).

Sin probar: el giro de la hoja en un iPhone de verdad.
