# 572 · La pizarra del domingo

Lote 12, idea 53. Los domingos, de 16:30 a 17:45, la maestra saca la pizarra a la plaza y cuenta la semana en tres renglones de tiza.

## Qué se ve
- **En la portada del libro**: cuánto se anotó esa semana, qué semana del camino es y algo que pasó en el pueblo. Por ejemplo: «El libro: 2 compras, 152,400 sats», «Semana 101 del camino», «El sábado hubo mercado».
- **En el Modo ambiental, las visitas, la ventanita, la película y «El mismo lugar»** no hay nada del libro: la fecha de la semana y dos cosas del pueblo, o un saludo.
- La maestra señala cada renglón con el puntero, la osezna pide la palabra y al final todos aplauden (18 s la vuelta).
- Al tocar la plaza, la cámara se acerca a la pizarra y el cartel repite los tres renglones en texto normal: así también los lee un lector de pantalla.

## Cómo está hecho
- `app/static/fechas-3d.js: pizarra` dice cuándo: domingo, en el rato que va del partido a las pupusas. Si hay fiesta, visita o cumpleaños, mandan ellos. Sale unos 36 domingos al año.
- `app/static/semana-3d.js` escribe los renglones. Se pide solo cuando toca (`dia-3d.js: conPizarra`). Lo del pueblo sale del calendario: mira qué escenas hubo de lunes a domingo y escoge las dos más señaladas. También cuenta lo del lote 13: el circo, la obra y la inauguración de la biblioteca, la cosecha y los barquitos.
- Las compras solo entran desde `paisaje-3d.js`, que ya conocía el libro. No se calcula nada nuevo ni se guarda nada.
- `valle3d/fuente/pizarra-domingo.js` es la escena. El texto es un lienzo que se vuelve a pintar solo si cambia lo que dice.

## Decidido
- **Cuenta y no opina.** Una semana sin compras no se nombra: el primer renglón dice cuántas compras tiene ya el libro. Las ventas tampoco se cuentan.
- **En tercera persona** («El libro…»): la pizarra es la misma para quien anota y para quien solo mira.
- **La ventanita no lleva la semana del libro**, porque flota encima de otras cosas y la puede ver cualquiera.

La prueba es `tests/pizarra.mjs`: tres años de domingos con el calendario de verdad.
