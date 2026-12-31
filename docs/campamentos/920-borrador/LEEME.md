# Borrador del lote 33: optimizar el valle

Trabajo en curso, guardado para que no se pierda. **Se borra antes del primer PR del lote.**

- `prototipo.patch`: lo probado en una copia de `decb32c2`: el arranque que prepara los materiales detrás de la foto, el tren armado por pasos, el reflejo antes de la pasada principal y la clave de los materiales guardada. Trae ganchos de medida (`globalThis.__valle`, `__antes`, `__despues`, `__cuadro`) que no van a la app.
- `quietas.js.txt`: las matrices solo se rehacen cuando algo se movió. La primera versión se saltaba lo escondido, y los osos que se dibujan juntos (`juntas`) usan huesos de cuerpos ocultos: se quedaban atrás. Esta versión ya no se lo salta.
