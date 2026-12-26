# 686 · El letrero de la tele, sin 3D

Donde no hay valle en 3D (sin tarjeta gráfica, con «Esenciales», con «Ninguno» o con ahorro de datos), la tele tiene el mismo letrero: es su foto, con las letras de la página encima. No hay vuelo ni cartero; la tabla cambia con un fundido.

![El valle dibujado y la foto del reino, con su letrero](../pulido-visual/680/sin-3d.webp)

- **Una foto por mapa y por luz**: `letrero-dia.webp` y `letrero-noche.webp`, de unos 15 KB. Las del reino van en `static/reino/`. De noche y al atardecer sale la del farolito encendido.
- **Se pone solo si ahí no pisa nada.** Va siempre en el mismo sitio del prado (`styles.css: --lx`); si la primera curva del camino le queda cerca, se corre hasta 110 puntos a la derecha. Si aun así tocaría el camino, a «Tú», un rótulo o los botones de la tele, la hora, el precio y el turno van en dos renglones bajo el saldo, como antes.
- También van bajo el saldo en una pantalla de pie, con menos de 1000 px de ancho o más ancha que 1.95 a 1, porque ahí el prado ya no se ve.
- La hora y el precio se cambian de tabla cada hora, igual que en el letrero de verdad. Una frase larga se escribe un poco más pequeña para caber en la suya.
- **Mientras el valle en 3D llega no sale nada bajo el saldo**: dos renglones que aparecían y se iban estorbaban. Si a los seis segundos no ha llegado, sí salen.
- «Tu historia» se sienta ahora junto a «Modo visitas», abajo a la izquierda: en medio está el letrero, con 3D y sin él.

## Dónde está
`app/static/tv-letrero.js: enFoto` (si cabe), `styles.css` (dónde va cada letra) y `valle3d/letrero.mjs` con `letrero.py` (la foto: se retrata sobre negro y sobre blanco, y de la diferencia sale la transparencia). **Si cambia la piel de un mapa, se vuelve a sacar su foto**: `MUNDO=reino node valle3d/letrero.mjs carpeta` y `FOTOS_A=app/static/reino python3 valle3d/letrero.py carpeta`. Un mapa nuevo la saca con todas las demás (`todas.mjs` y `todas.py`). El mundo remendado no tiene la suya todavía: se hace con sus otras fotos, cuando se encienda. `tests/tele_despejada.mjs` lo comprueba en trece tamaños, con cada turno.
