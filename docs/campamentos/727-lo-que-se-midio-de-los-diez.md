# 727 · Lo que se midió de los diez

## Lo que se dibuja
Topes: 320 llamadas y 3.6 M de triángulos, **como corre en la app**, con las piezas lejanas ya aligeradas. Con el pueblo lleno, que es lo más que habrá:

| Rato | Pantalla | Llamadas | Triángulos |
|---|---|---|---|
| Almuerzo con los tres hermanos | 1920 × 1080 | 186 | 2.06 M |
| Fiesta de meta desde el rato más pesado | 1920 × 1080 | 194 | 2.52 M |
| Fiesta de meta desde el rato más pesado | 390 × 844 | 168 | 1.52 M |

- **Con todo el detalle**, sin aligerar nada, los días corrientes pesan lo mismo que antes del lote. El almuerzo, la sobremesa y los malabares llegan a 4.0–4.2 M en el monitor (4.3 M en la tele) y no pasan de 299 llamadas;
  con el pueblo lleno, `main` ya iba en 3.9–4.0 M. Es la medida de los primeros segundos, mientras se aligera: por eso el tope se mira en vivo.
- `VIVO=1 RATOS=comereal,malabares+meta PANTALLA=0 node valle3d/peso-mundo.mjs reino` lo repite.

## Lo que pesa
Con `gzip -9`, contra `main` antes del lote.

| Archivo | Antes | Ahora |
|---|---|---|
| `valle-3d.js` | 774,306 | 774,996 |
| `valle-3d-reino.js` | 845,432 | 840,454 |
| `valle-3d-remiendo.js` | 840,081 | 841,025 |
| `valle-3d-los-diez-reino.js` | – | 44,748 |
| `valle-3d-fiestas-reino.js` | – | 8,124 |

**El reino queda en 162.1 KB de 168** (estaba en 167.8), aunque trae a los diez: ellos y las galas van aparte.

## A cuánto pasa cada quien
- **259 cambios de rato del calendario real**, 69 de ellos en diciembre, cada uno empezado en dos momentos distintos. Cuenta el cuerpo, la cabeza, las manos con lo que llevan y la capa.
- **Los que quedan justos**, por debajo de 35 cm entre los dos: la velada y el apagón, reina y músico (33 cm con lo que llevan; en planta era el peor, 8); `siestareal` → `vuelo`, la mano de la halconera y la cabeza del osezno (23); `domingoreal` → `amistad`, reina y Puppy (29);
  `domingoreal` → `genesis` en diciembre, reina y aguadora (27), y `misareal` → `docereal`, reina y cantero (27). Se buscó otro turno para cada uno y no lo hay sin mover sitios.
- **Quietos en su sitio**, lo que cada quien lleva en la mano no llega a menos de 34 cm de nadie en ningún rato. La trompeta, en todo el gesto y también al levantarla: 1.2 m del que pesca libros, 2 m de la reina en la cena y 2.5 m de la vidriera a las doce.

- **En 3D, con las mallas de verdad**: `movimiento.mjs --reales` recorre los pasos de dos años, corrientes y con el portal puesto. Cada aviso dice en qué segundo empezó (`--desde`) y el paso se repite solo con `--pares`.
  Se arreglaron dos que se atravesaban siempre: `inaugura` → `siestareal`, en la biblioteca, y `comal` → `fogata` en diciembre.
- **Quedan seis roces de un instante**, que dependen de quién llegó antes por cuál puerta y no se repiten solos. Tres son en la esquina de la última casa, por donde se entra y se sale: `abrepuertas` → `leccion`, `malabares` → `comal` (0.6 s cada uno)
  y `malabares` → `libros` (un cuadro). Otro, en la plaza: `domingoreal` → `gloria` (un cuadro). Los otros dos son de la fogata, que ya los tenía: `dulces` → `fogata` y `villancico` → `fogata` (un cuadro).
- En diciembre no cuenta lo que pasa detrás del árbol grande, por donde entran y salen: con un oso puesto ahí, la portada se ve igual que sin él, y desde la plaza solo asoma una rendija en el borde derecho.

## Lo que se miró en imagen
- Los 17 ratos de un año corriente, los cuatro de diciembre y la cocina de Puppy, a 1920 y a 390.
- **Las seis fiestas grandes, antes y después de sacar las galas a su archivo**: con la misma cámara, ni un punto distinto.
- Los tres hermanos sentados a la mesa, con cinco vecinos alrededor (doce osos contando la cumbre). La llegada: a las 12:15 la mesa ya está servida y el juglar ensaya; a las 12:20 los tres hermanos están sentados.
- La fiesta de una meta de principio a fin, con el anuncio de la app encima, a 1920 y en el teléfono, y en [la tele](../pulido-visual/720/la-tele.webp).

![El almuerzo de los tres hermanos en el teléfono](../pulido-visual/720/el-almuerzo-telefono.webp)

## Las pruebas
| Prueba | Qué mira |
|---|---|
| `tests/los_diez_reino.mjs` | Los veinte ratos y la fiesta desde cada uno: quién sale, que nadie se encime, que nadie lleve dos sombreros, que los trece meses de calendario no dejen a nadie de siempre sin salir. `CAIDA=1`: en la app, si el archivo no baja |
| `tests/caminan_igual.mjs` | Que el valle y el mundo remendado caminen como antes |
| `tests/plaza_sin_taparse.mjs` | Que nadie le tape la cara a otro, con el portal de diciembre en su medida real |
| `tests/cartero_tele.mjs` · `tests/calendario_tele.mjs` | En la tele: el cartero en los ratos del reino, y el letrero en los 271 ratos distintos del año |

**Falta** verlo en el iPhone y en la tele de la sala.
