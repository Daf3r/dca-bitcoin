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
- **Mientras la calle está en obra**, cada farol está entero y apagado (`barrio.js: poste`). Antes era un palo solo, y de cerca, en la tele, parecía roto.
- **En Navidad** (`barrio-navidad.js`): tiras de luces en los aleros, una corona en cada puerta, una tira de farol a farol y el árbol de los años encendido. En la relojería la tira va en la viga: en el alero tapaba el reloj.
- **Con el dibujo (sin 3D) no hay calle nueva**: nada nuevo se dibuja en SVG.

## Cuánto pesa
El tope es 320 llamadas de dibujo por cuadro. Se mide la portada con el pueblo ya lleno, **con los días de verdad del calendario**: el año entero cada media hora, 17,856 cuadros en cada pantalla. Medir cada cosa por su lado
engañaba: la lluvia, la nieve, los faroles, los gorros y once vecinos suman poco solos, pero pueden caer el mismo día.

| Lo que más dibuja | 1920 × 1080, antes | ahora | 390 × 844, antes | ahora |
|---|---|---|---|---|
| Un día corriente, de día | 316 | **277** | 301 | **271** |
| Lluvia | 300 | **272** | 284 | **267** |
| Nieve en la cumbre | 376 | **301** | 365 | **296** |
| De noche, con los faroles | 376 | **300** | 365 | **296** |
| 24 de diciembre | 345 | **301** | 334 | **295** |
| 31 de diciembre | 376 | **295** | 365 | **295** |
| Fin de semana | 355 | **300** | 343 | **296** |
| Con la carpa del circo | 309 | **279** | 291 | **270** |
| **El peor cuadro del año** | 376 | **301** | 365 | **296** |

La Navidad ya pasaba del tope sin el pueblo nuevo (359 en la espera del 31): el pueblo sumaba doce. Es la cuenta de una foto, con todas las sombras rehechas. Con el valle andando se guardan las quietas y sale menos: en el teléfono, el
cuadro que más dibuja la noche del 31 baja de 242 a 208. Lo que se hizo, sin cambiar lo que se ve:
- **Lo que comparte material se dibuja de una vez** (`una-pieza.js`): los vagones del tren, lo que cada quien lleva en la mano, lo que se saca a la plaza, y los gorros y las bufandas. Cada pieza sigue en su sitio de la escena y ahí se lee dónde
  está en cada cuadro, así que quien la mueve no se entera. Cuando cambia el momento se rehace solo el montón que cambió, y uno por cuadro: de 1 a 5 milisegundos. Desde la orilla, donde a lo pequeño se le quita la sombra, cada una va por su lado.
- **Los dos sembrados de pinos, en uno**: eran la misma forma y el mismo material.
- **Los once vecinos, también** (`vecindad-junta.js`, en el [634](634-el-dia-de-los-vecinos-nuevos.md)): tres dibujos en vez de treinta y tres.
- **Los ocho pájaros, en uno**: cada uno costaba tres dibujos (cuerpo, sombra y trazo). Ahora el cuerpo y la sombra de todos van juntos (`una-pieza.js: bichos`).
- **Los resplandores apagados no se dibujan** (`camino.js: halos`): de día valían cero y se dibujaban igual, los de todo el valle.

Lo que comparte material se junta unos segundos después de abrir, cuando su sombreador está listo; hasta entonces, la noche del 31 puede pasar del tope.

Se comparó punto por punto en veintiún momentos, de lejos y de cerca: cambian como mucho siete puntos de medio millón, en un borde. `tests/un_dibujo.mjs` lo cuida: mide los días que más pesan (`ANO=1`, el año entero), exige 312 o menos en un
día corriente y comprueba, en vivo y pasando de la cena del 31 a las uvas, al paseo y a los Reyes, que junto se vea igual que por separado.

**En los paseos** (560 a 563), segundo a segundo y con el pueblo lleno. La misma prueba lo cuida:

| Lo que más dibuja | 1920 × 1080 | 390 × 844 |
|---|---|---|
| El globo en el aire, desde la portada | 283 | 271 |
| El último viaje, la noche del 31 | 314 | 308 |
| A la altura del gato | 271 | 264 |
| Desde la cabina | 294 | 309 |
| La franja de Historia | 312 | 265 |
| La calle nueva | 229 | 207 |
| La maqueta | 278 | 294 |
| La orilla al anotar (medida en la app) | 266 | 284 |

## Con los paseos y con la maqueta
- **El gato** los rodea: en ocho minutos de paseo, en cinco días distintos, no pasa a menos de 1.4 m de los de siempre ni de 2.7 m de los nuevos.
- **El globo** pasa a más de seis metros de los techos nuevos.
- **La franja de Historia** cuenta también con ellos (`vecindad.js: paradas`): salen enteros o no salen, a 1920 y a 390. Se miraron 32 momentos a 1920 con el pueblo ya lleno: en uno asoma, al fondo, la punta de las botas de la costurera (3 puntos de pantalla).
- **Los patios de atrás** ([621](621-la-espalda-del-valle.md)), que solo se ven en la maqueta: cuatro casas dan al camino de los vecinos nuevos. Lo que tenían en medio del paso (dos huertas y un tendedero) es ahora una banca con macetas pegada a la pared; la cuerda que queda es más corta.
- **El bosque de atrás** de la maqueta deja libre la calle y los juegos.

## Se miró en imagen
Cada casa por seis lados, de cerca y en la calle; las cinco partes de cada obra; de día, al atardecer y de noche; [en Navidad](../pulido-visual/pueblo-crece/631-navidad.webp) con una casa, con ocho y con todas.
