# 469 · La foto de fin de año

Idea 91 de [la próxima versión](../proxima-version.md).

## En la plaza
El 31 de diciembre, de 15:30 a 17:45, el pueblo entero se toma la foto (`valle3d/fuente/foto-ano.js`, momento `retrato`). El fotógrafo los acomoda, aprieta,
corre a su hueco y llega justo antes del destello; uno siempre parpadea, todos se ríen y él vuelve a su cámara. Una vuelta dura 27 segundos.

- El turno de la app a esa hora sigue siendo `f31-estreno`: es `fechas-3d.js: momentoDelDia` quien lo cambia por `f31-foto` desde las tres y media (`FOTO`).
- Son **cuatro repartos** que se turnan con el año (`VARIAS`, `año % 4`): quién sube a la tarima, quién va abajo, quién parpadea y quién le pone orejas al de al
  lado. Los grandes de abajo van a los lados de la tarima, para no tapar a nadie, y los oseznos se asoman detrás del letrero.
- El destello es uno por vuelta, corto y suave: nada parpadea seguido.

## En Historia
`pared-fotos.js` cuelga un marco por cada diciembre desde la primera compra, entre la película y la galería. Se pide al llegar a esa parte de la página.

- La de este año espera en un marco punteado (en el teléfono solo lo dice el texto) y se cuelga sola el 31 a las tres y media. En un libro de este año es un renglón.
- Al tocar una se abre en grande, se pasa de año con las flechas y se guarda en JPG de 1904 × 1190.
- Las fotos son cuatro (`foto-ano-*.webp`, en `tomas.json` con el modo «frente») y llevan el letrero **en blanco**: el año lo escribe la app (`LETRERO`). Si se
  cambia la cámara de la toma, hay que volver a medir dónde cae el letrero.
- Los años de antes de que existiera la escena también tienen su foto: es un dibujo del pueblo, no un registro. No sale ninguna cifra.

Prueba: `node tests/pared_fotos.mjs`.
