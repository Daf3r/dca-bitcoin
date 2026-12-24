# 487 · La vitrina

Idea 88 («La medalla se va tallando») y parte del encargo del dueño del 23 dic 2026: «faltan bastantes cosas de Historia». Las medallas y los sellos estaban
en dos renglones plegados al final de la pestaña, dibujados en plano. Ahora se ven.

## Qué hay
- **El mueble** (`#dh-vitrina`, en `index.html`): dos puertas de terciopelo, «Compras» y «Tiempo en el valle», y abajo el cajón de los sellos de lacre. Está a la
  vista, debajo de las montañas por año. Tocar una medalla abre su recuerdo, como antes.
- **El taller** (`vitrina.js`): el tallador con la próxima medalla en el atril. Va por cinco pasos: madera con el dibujo a lápiz, el canto, el cerro o los pinos, el
  número, y tallada y encerada. Al ganarla pasa al mueble, en oro y esmalte. Si vienen dos (una de compras y otra de tiempo), se empieza por la más
  adelantada y se puede mirar la otra.
- **El mismo dibujo en toda la app**: `iconos.js: medalla()` da la de oro, la de madera o el dorso. Lo usan la vitrina, «Tus medallas» del Resumen, el recuerdo de
  cada medalla y la guía. El dorso lleva a los tres de la montaña y el año.

## De dónde sale
- `node valle3d/medallas.mjs <carpeta> [clave…]` acuña las quince (`lib.js: HITOS_COMPRAS` y `HITOS_MESES`), con sus cinco pasos y su dorso. El relieve se pinta en un
  lienzo y de ahí salen la forma, el color y el brillo (`valle3d/fuente/medalla.js`). **Un hito nuevo necesita su medalla**: se añade a la lista de `medallas.mjs`, a
  la de `medallas.py` y a las clases `.foto-medalla-…` y `.foto-tallada-…` de `styles.css`.
- El taller: `node valle3d/retratos.mjs valle3d/taller.json <carpeta>`. Después, `python valle3d/medallas.py <carpeta>`.
- El tallador (`osos.js: tallador`) sale solo en ese retrato, no en el valle.

## Decidido
- **Sin barra ni porcentaje**: se mira la pieza. Lo que falta se dice una vez, con palabras, y solo en el taller; «Tus medallas» del Resumen sigue sin decirlo.
- El avance cuenta desde la medalla anterior (`lib.js: medallas`, campo `avance`), no desde cero: así la madera empieza lisa cada vez.
- La ficha del taller sigue en la misma madera del banco: si se cambia la foto, se cambia también `.vi-taller`.

## Pruebas
`tests/novena_colecciones.mjs` (el mueble, el taller y el dorso a 1152, 390 y 320 px con letra muy grande) y `tests/test_lib.mjs` (el avance y los cinco pasos).
