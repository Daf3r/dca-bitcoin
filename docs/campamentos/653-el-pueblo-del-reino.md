# 653 · El pueblo del reino

El pueblo que crece, la escuela, la orilla y el huerto, con la piel del reino: piedra clara, vigas a la vista y techos de pizarra añil. Es el segundo paso del lote 20 y, como el primero, solo se ve con [`?mundo=reino`](650-los-mundos-del-valle.md). El valle de hoy no cambia en nada.

![El pueblo lleno, su calle, de noche y con las obras](../pulido-visual/653/el-pueblo.webp)

## Qué cambió de forma y qué solo de color
Nadie se mudó: cada casa tiene la misma planta, la misma puerta y los mismos vecinos, así que ningún guion se tocó.

| Cómo cambia | Dónde se escribe | Qué es |
|---|---|---|
| **De forma** | `pizarra.js` y `reino/aldea.js` | Las casas, los techos, el campanario, el kiosco, el cuartel, el palomar, las dos torrecitas de la escuela y la torre de la biblioteca |
| | `reino/ribera.js` | Los postes de los letreros, el sendero de losas, los pebeteros y el arco de las campanas |
| | `reino/flora.js` | Cipreses en vez de palmeras, y espliego en vez de magueyes |
| **De color** | `reino/tintes.js` | Todo lo demás: plaza, tren, faro, teleférico, laguna, tiendas, obras y ropa |
| **Un dato suelto** | `reino/mundo.js` | Dónde va el huerto o el almendro, si caen copos… |

`tintes.js` es una lista, cosa por cosa: este color del valle de siempre es aquí este otro. En el valle de siempre está vacía. Así cada cosa tiene un solo código, y el próximo mapa empieza escribiendo su lista.

## Los vecinos
Los once que llegan con las etapas y los de visita visten como los demás del reino: añil, vino, crema y oro, con los mismos instrumentos y **un solo gorro cada quien**. «Tú», el guía, el de la camisita y el chiquitín no cambian. Los trajes típicos y los de cada fiesta, tampoco.

![Los once que llegan, de frente y de lado](../pulido-visual/653/los-vecinos.webp)

## La orilla
Los lugares, sus nombres y su orden son los de siempre. Cambia lo que es obra de alguien: el molino, el embarcadero, el arco, la escalinata y el techo del faro. La isla de las garzas, el vado y las ninfas son naturaleza y se quedan igual.

![Seis lugares de la orilla](../pulido-visual/653/la-orilla.webp)

## El huerto cambió de prado
El camino del reino da otra curva y **pasaba por encima del huerto de la abuela**. No lo avisó ninguna prueba: se vio al mirar las 91 escenas de la plaza una por una. Ahora está en el prado libre, delante del camino, entero a la vista desde la portada; se llega por el césped y nadie pisa lo sembrado. Una prueba nueva mide que quede libre.

![La siembra y la cosecha, y el huerto desde su mirador](../pulido-visual/653/el-huerto.webp)

## Por detrás
En la maqueta se le da la vuelta al valle, así que las casas, la iglesia, la escuela y la biblioteca también tienen puertas y ventanas atrás.

![El pueblo por detrás](../pulido-visual/653/por-detras.webp)

## Cómo se comprueba
- **El valle de hoy, idéntico**: 45 fotos (escenas, orilla, pueblo y fiestas) contra las de `main`, punto por punto. Ninguna distinta.
- `node tests/la_subida.mjs`: el huerto queda a 2.8 m del medio del camino y a 1.1 m de lo que hay levantado.
- `MUNDO=reino node tests/el_pueblo_crece.mjs`, `orilla_viva.mjs`, `lugares_nuevos.mjs` y `la_maqueta.mjs`: lo mismo que en el valle de siempre.
- `MUNDO=reino node valle3d/movimiento.mjs --fino` en las 91 escenas de la plaza: ninguna se mueve peor que hoy.
