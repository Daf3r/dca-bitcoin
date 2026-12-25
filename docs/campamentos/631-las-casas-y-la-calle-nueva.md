# 631 · Las casas y la calle nueva

Lote 18, idea 56. Cada etapa de 1.25M a 10M, las que la app ya celebra, trae un vecino con su casa o su negocio, o una obra. Dónde va cada cosa está en [el plano, 630](630-el-plano-del-pueblo.md).

## Los dieciséis pasos
| Etapa | Qué llega | Etapa | Qué llega |
|---|---|---|---|
| 1.25M | La calle nueva, con sus faroles | 4M | La doctora y la clínica |
| 1.5M | La costurera, en la casa morada | 4.5M | El carpintero y su taller |
| 1.75M | La heladería | 5M | El locutor y la radio |
| 2M | La heladera | 6M | Los gemelos, en la casa turquesa |
| 2.25M | La floristería | 7M | La bombera y el cuartel |
| 2.5M | La florista | 8M | La fila de arriba: cinco casas |
| 3M | La mamá y su bebé, en la casa turquesa | 9M | La última casa, con sus faroles |
| 3.5M | El relojero y la relojería | 10M | El pueblo entero, con desfile |

## Las reglas (`app/static/pueblo-crece.js`)
- **No se guarda nada.** Con los mismos movimientos y la misma fecha, el mismo pueblo en todos los aparatos.
- **Lo que llegó se queda** aunque el saldo baje. Si se anula una compra, es como si no hubiera pasado.
- **Lo ya cruzado llega de uno en uno**, con siete días entre uno y otro, desde el estreno (`SALIDA`). Mientras espera su semana, su casa sube un poco cada día.
- **Quién sigue se ve, sin una cifra**: su lote tiene estacas y un letrero con el dibujo del oficio, y la obra pasa por cinco partes: estacas, cimientos, paredes, techo a medias y casi lista. Si solo falta quien
  vive ahí (la heladera, la florista), la casa ya está, con los postigos cerrados.

## Cómo se ve
- Las casas van en `barrio.js` y sus sitios, en `barrio-plano.js`. Cada una se distingue por lo que hace, no solo por el color: el cono gigante de la heladería, los baldes de flores, el reloj de la relojería, que da la
  hora de verdad, la cruz verde de la clínica, el maniquí de la costurera, el taller abierto con su banco y sus tablas, la antena de la radio, y el portón del cuartel con el camioncito asomado.
- **Las que ya están terminadas se juntan en una sola malla**; por eso el pueblo lleno pesa casi lo mismo que el de hoy.
- **De noche** se encienden sus ventanas y sus faroles con las del resto del pueblo.
- **En Navidad** (`barrio-navidad.js`): tiras de luces en los aleros, una corona en cada puerta, una tira de farol a farol y el árbol de los años encendido. En la relojería la tira va en la viga: en el alero tapaba el reloj.
- **Con el dibujo (sin 3D) no hay calle nueva**: nada nuevo se dibuja en SVG.

## Cuánto pesa
Con el pueblo lleno, medido sobre la plaza del lote 17: portada a 1920, de 286 a 292 llamadas; en el teléfono, de 250 a 258; la calle, de 233 a 264. El tope es 320.

## Se miró en imagen
Cada casa por seis lados, de cerca y en la calle; las cinco partes de cada obra; de día, al atardecer y de noche; [en Navidad](../pulido-visual/pueblo-crece/631-navidad.webp) con una casa, con ocho y con todas.
