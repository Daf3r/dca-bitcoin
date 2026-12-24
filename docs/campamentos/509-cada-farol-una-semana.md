# 509 · Cada farol, una semana

Lote 7, idea 86. Los faroles del sendero en 3D dejan de ser de adorno: cada uno es una semana del libro.

## Qué se ve
- Al pasar el ratón por encima (o al tocarlo en el teléfono) el farol se aviva y un globito dice la semana y lo que se compró: «7 al 13 sept · +17,513 sats». Con varias compras, cuántas fueron.
- Una semana sin compra tiene su farol igual, **apagado**. La de ahora, sin compra todavía, dice «Aún sin compra». Ni regaño ni color de alarma.
- Al subir, los del tramo nuevo dan un destello, uno tras otro.

## Cómo está hecho
- `valle3d/fuente/faroles.js` reparte la lista por lo ya subido: con más semanas que faroles, se ven las últimas; con menos, repartidas desde la salida. La semana de ahora queda siempre arriba. Más allá de «Tú», solo el poste.
- `app/static/faroles-3d.js` saca las semanas de `lib.semanasManta` (la misma cuenta de la racha) y escribe el globito. No hay cálculo nuevo ni nada que guardar.
- Sin libro (las visitas, la entrada y las fotos) todos van encendidos y no dicen nada: un pase de visita no lleva cifras.

## Lo que muerde
- Los postes que pillaría la peana de «Tú» se guardan mientras está encima; el farol de esta semana queda justo detrás (`PEANA`).
- Lo que se cuelga de un grupo con `Object.assign` no puede ser un `get`: se lee una vez y queda fijo. Por eso `todos()` es una función.
- Con teclado no se llega a un farol: las mismas semanas, con sus cifras, están en Historia y en Movimientos.
- Prueba: `tests/subida_3d.mjs`.
