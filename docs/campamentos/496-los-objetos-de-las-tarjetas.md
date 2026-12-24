# 496 · Los objetos de las tarjetas

Los dibujitos planos de las tarjetas (la moneda, la mochila, el sobre, la medallita, el calendario, la brújula…) son objetos modelados, con la misma luz del
valle. Los iconos de un trazo de los botones siguen siendo iconos.

## Cómo se usan
- Todos van en una hoja, `piezas.webp` (cinco columnas de 160 px). En el HTML: `<i class="pz pz-brujula" aria-hidden="true"></i>`; el tamaño lo pone `--pz`.
- Se ven entre 24 y 116 px: formas grandes, cantos gordos y pocos detalles. Uno que no se entienda a 28 px se rehace, no se agranda.
- Lo que cambia va encima, en texto o en SVG fino: las agujas del reloj de la tele (`#tvr-hora`), la inicial del farol del cumpleaños.

## Cómo se añade uno
1. Modelarlo en `valle3d/fuente/piezas.js`: cabe en un cuadro de 60 con el centro en el origen.
2. Una línea en `valle3d/piezas.json`, **al final**: el orden de la lista es el de la hoja.
3. Sacar las fotos y armar la hoja:

```bash
cd valle3d && node retratos.mjs piezas.json <carpeta>
python piezas.py <carpeta>
```

`piezas.py` escribe `piezas.webp`, la tira de la mini cabecera (`foto-minicab.webp`) y enseña la línea de CSS de cada pieza. Si la hoja gana una fila cambian
**todas** las posiciones verticales y el `background-size` de `.pz`.

## Lo que muerde
- `#m-retrato i {…}` y otras reglas viejas apuntan a cualquier `<i>`: al poner una pieza dentro de un botón, mirar qué hereda.
- Con colores forzados (`forced-colors`) las piezas conservan los suyos: nunca llevan un dato que no esté también en texto.
