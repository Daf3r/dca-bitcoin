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
El tope es 320 llamadas de dibujo por cuadro. Con el valle andando, como en el teléfono, y el pueblo lleno con sus once vecinos en la calle, el cuadro que más dibuja:

| Portada en el teléfono | Sin el pueblo nuevo | Con él |
|---|---|---|
| De pie (390 × 844), de día y con lluvia | 164 y 182 | 169 y 189 |
| Acostado (844 × 390), de día y con lluvia | 225 y 243 | 230 y 250 |

La prueba (`tests/valle_3d.mjs`) cuenta como en una foto, con todas las sombras rehechas, y así sube más. Hasta aquí medía los momentos sin el pueblo nuevo; con él lleno, un fin de semana llegaba a 329. Ahora mide siempre con el
pueblo lleno, y el que más dibuja se queda en 317, por dos cambios:
- **Los once vecinos se dibujan de una vez** (`vecindad-junta.js`, en el [634](634-el-dia-de-los-vecinos-nuevos.md)): tres dibujos en vez de treinta y tres.
- **Los resplandores apagados no se dibujan** (`camino.js: halos`): de día valían cero y se dibujaban igual, los de todo el valle. Son nueve menos, también sin el pueblo nuevo. De noche se ve idéntico.

## Se miró en imagen
Cada casa por seis lados, de cerca y en la calle; las cinco partes de cada obra; de día, al atardecer y de noche; [en Navidad](../pulido-visual/pueblo-crece/631-navidad.webp) con una casa, con ocho y con todas.
