# 727 · Lo que se midió de los diez

## Lo que se dibuja
PENDIENTE_PESO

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

## Lo que se miró en imagen
- Los 17 ratos de un año corriente, los cuatro de diciembre y la cocina de Puppy, a 1920 y a 390.
- **Las seis fiestas grandes, antes y después de sacar las galas a su archivo**: con la misma cámara, ni un punto distinto.
- Los tres hermanos sentados a la mesa, con cinco vecinos alrededor (doce osos contando la cumbre). La llegada: a las 12:15 la mesa ya está servida y el juglar ensaya; a las 12:20 los tres hermanos están sentados.
- La fiesta de una meta de principio a fin, con el anuncio de la app encima, a 1920 y en el teléfono.

## Las pruebas
| Prueba | Qué mira |
|---|---|
| `tests/los_diez_reino.mjs` | Los veinte ratos y la fiesta desde cada uno: quién sale, que nadie se encime, que nadie lleve dos sombreros, que los trece meses de calendario no dejen a nadie de siempre sin salir. `CAIDA=1`: en la app, si el archivo no baja |
| `tests/caminan_igual.mjs` | Que el valle y el mundo remendado caminen como antes |
| `tests/plaza_sin_taparse.mjs` | Que nadie le tape la cara a otro, con el portal de diciembre en su medida real |
| `tests/cartero_tele.mjs` · `tests/calendario_tele.mjs` | En la tele: el cartero en los ratos del reino, y el letrero en los 271 ratos distintos del año |

**Falta** verlo en el iPhone y en la tele de la sala.
