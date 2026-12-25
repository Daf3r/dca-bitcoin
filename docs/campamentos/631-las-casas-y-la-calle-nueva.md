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
El tope es 320 llamadas de dibujo por cuadro. Se mide la portada con el pueblo ya lleno, **con los días de verdad del calendario**: el año entero cada media hora, 17,856 cuadros en cada pantalla. Medir cada cosa por su lado
engañaba: la lluvia, la nieve, los faroles, los gorros y once vecinos suman poco solos, pero pueden caer el mismo día.

| Lo que más dibuja | 1920 × 1080, antes | ahora | 390 × 844, antes | ahora |
|---|---|---|---|---|
| Un día corriente, de día | 316 | **275** | 301 | **269** |
| Lluvia | 300 | **272** | 284 | **267** |
| Nieve en la cumbre | 376 | **301** | 365 | **300** |
| De noche, con los faroles | 376 | **300** | 365 | **296** |
| 24 de diciembre | 345 | **292** | 334 | **292** |
| 31 de diciembre | 376 | **298** | 365 | **296** |
| Fin de semana | 355 | **301** | 343 | **300** |
| Con la carpa del circo | 309 | **283** | 291 | **274** |
| **El peor cuadro del año** | 376 | **308** | 365 | **304** |

La Navidad ya pasaba del tope sin el pueblo nuevo (359 en la espera del 31): el pueblo sumaba doce. Es la cuenta de una foto, con todas las sombras rehechas. Con el valle andando se guardan las quietas y sale menos: en el teléfono, el
cuadro que más dibuja la noche del 31 baja de 242 a 208. Lo que se hizo, sin cambiar lo que se ve:
- **Lo que comparte material se dibuja de una vez** (`una-pieza.js`): los vagones del tren, lo que cada quien lleva en la mano, lo que se saca a la plaza, y los gorros y las bufandas. Cada pieza sigue en su sitio de la escena y ahí se lee dónde
  está en cada cuadro, así que quien la mueve no se entera. Cuando cambia el momento se rehace solo el montón que cambió, y uno por cuadro: de 1 a 5 milisegundos. Desde la orilla, donde a lo pequeño se le quita la sombra, cada una va por su lado.
- **Los dos sembrados de pinos, en uno**: eran la misma forma y el mismo material.
- **Los once vecinos, también** (`vecindad-junta.js`, en el [634](634-el-dia-de-los-vecinos-nuevos.md)): tres dibujos en vez de treinta y tres.
- **Los resplandores apagados no se dibujan** (`camino.js: halos`): de día valían cero y se dibujaban igual, los de todo el valle.

Se comparó punto por punto en veintiún momentos, de lejos y de cerca: cambian como mucho siete puntos de medio millón, en un borde. `tests/un_dibujo.mjs` lo cuida: mide los días que más pesan (`ANO=1`, el año entero), exige 312 o menos en un
día corriente y comprueba, en vivo y pasando de la cena del 31 a las uvas, al paseo y a los Reyes, que junto se vea igual que por separado.

## Se miró en imagen
Cada casa por seis lados, de cerca y en la calle; las cinco partes de cada obra; de día, al atardecer y de noche; [en Navidad](../pulido-visual/pueblo-crece/631-navidad.webp) con una casa, con ocho y con todas.
