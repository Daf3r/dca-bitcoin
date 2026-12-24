# 498 · Los sellos, el Anuario y el calendario, en 3D

Apartado 5 de [todo en 3D](../todo-en-3d.md). Cambia el dibujo; las cifras, los textos y las reglas son las mismas.

## Qué se ve
- **Las cumbres del año**: un cerro nevado por mes, tan alto como sus sats, delante del llano del valle: loma, cerro o pico, según lo que mida. Un mes sin
  compras no tiene cerro. Los años anteriores dejan hasta tres cabañas y cinco pares de pinos. Es un libro impreso: siempre es de día.
- **Anuario, Familia**: la escarapela, el montón de postales, las huellas (piedrita, firma y carta) y el árbol de cada aniversario.
- **Postal por fecha**: una foto del valle para cada momento, con los osos en lo que toca ese día. Es la misma lista de los tres programas de la sala
  («Un año en 1 min», «Navidad» y «Sin prisa»), así que la tele cambia con ella. Con «todos» los efectos, la cámara se acerca despacio; se guarda en JPG con su borde de papel.
- **Sellos de lacre**: cera de verdad, con el monte o el osito en relieve y la cifra encima. **Sellos de la semana**: una moneda esmaltada en cuatro tonos y la dorada de
  la constancia. **Cartas**: el sobre con su lacre, cerrado o abierto; la primera vez que se lee, el lacre se parte y la hoja asoma.
- **Calendario de fiestas**: quince objetos, uno por fecha, reconocibles a 44 px. **Piedritas**: de una a cinco, en equilibrio.
- **Celebración**: la moneda partida del halving y la medalla del primer millón. **Libro de firmas**: el refugio de cada campamento, de día si ya se llegó y de noche si no.
- **La tarjeta de la tele al anotar**: el cartero con el sobre (una compra), el guía con la bandera (una etapa) y el oso con la medalla (un hito).

## Cómo se rehace cada foto
Todo está modelado en `valle3d/fuente/piezas-sellos.js` (`SELLOS`), que no entra en la app. Desde `valle3d/`:

| Lista | Se hace con | Sale |
|---|---|---|
| `sellos.json` | `node retratos.mjs sellos.json <carpeta>` | `dias`, `lacres`, `semanas`, `cartas`, `carta-abre`, `recuerdos`, `piedras`, `aniversarios`, `avisos-tv`, `foto-medalla-*`, `foto-casita` |
| `firmas.json` | `node postales.mjs firmas.json <carpeta>` y `VISITA=1 node lugares.mjs` | `foto-firma-<refugio>-<dia\|noche>` |
| `fechas.json` | `node postales.mjs fechas.json <carpeta>` | `foto-fecha-*` |

Después, `python3 fotos-sellos.py <carpeta>` (o `<carpeta> fechas`, solo para las postales). Una lámina es una fila de celdas iguales y su clase elige la suya con
`background-position`; los estilos están juntos al final de `styles.css`, en «Campamento 498».

## Lo que muerde
- El orden de `dias.webp` es el de `DIAS` en `fotos-sellos.py`, y su número (`--dia`), el del CSS. Una fiesta nueva va **al final** de las dos listas.
- La regla base de las láminas va con `:where(…)`: con `:is(#…)` ganaba a la que elige la celda y no se veía nada.
- La cifra del lacre, el rango y el número de la semana y las iniciales son texto encima de la foto. Sus medidas (`viewBox`) están cuadradas con ella: si cambia la cámara del retrato, se vuelven a cuadrar.
- En el certificado, el lacre va como `<image>` dentro del SVG (`arte-sellos.js: celda`) y no como fondo, para que también salga en el papel.
- Las posadas, la cena o el papel picado son los mismos guiones de la plaza (`turno`, en `fechas.json`). Si un guion cambia, su foto se rehace.
- La cámara de la plaza está a z = 118 a propósito: más atrás, la banca de la entrada sale cortada abajo.

## Qué sigue en SVG, y por qué
- El grabado, la roseta y el marco del certificado: salen de los datos de cada quien.
- El matasellos, la huella junto a cada firma y los iconos de un trazo: son tinta, no dibujos.
- `arte-almanaque.js: motivo` y `arte-relieve.js`: los usa la escena de respaldo y otras partes.

Pruebas: `catorce_estaciones`, `catorce_velada`, `catorce_postal`, `catorce_sala`, `octava_imprenta`, `dieciseis_correo` (la tarjeta de la tele), `segunda_libro` y `test_lib`.
