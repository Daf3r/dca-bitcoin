# 874 · El paisaje del reino

El mismo trabajo del [873](873-el-paisaje-del-valle.md), con el carácter de un reino: montes de cuento, castillos lejanos y un jardín cuidado. La forma de la montaña, la cumbre, la bandera, el camino y los campamentos no se movieron. Cada zona sustituye a la de antes.

![La portada del reino, antes y ahora](874/reino.webp)

## Qué cambió
- **El horizonte.** El motor de las sierras es el del valle (`lomas.js`) y cada mapa pone lo suyo en `lomas-piel.js`: aquí, picos de roca con nieve, colinas con bosque cerrado, campos en franjas, viñas y un paño de lavanda junto al acueducto. Los castillos de lejos van claros y con bruma al pie; de noche, con sus ventanas.
- **El peñasco del castillo** tiene pasto en las repisas (`reino/pena.js`).
- **El prado** (`reino/prado-real.js`): zacate alto en manchas, claros tiernos y flores por corros de un solo color. De cerca se les ven los cinco pétalos; de lejos son puntos suaves que no titilan.
- **El paseo del jardín** era una raya fina: ahora es de cascajo, con la orilla más honda y su bordillo seguido.
- **Los arriates**: el seto eran bolas verdes lisas y es boj, hoja por hoja. Las flores altas dejaron de parecer sombrillas. Esto último sirve en los tres mapas (`bancales.js`).
- **Las piedras sueltas** de los tres mapas (`camino.js: roca`): gastadas arriba, oscuras al pie y con musgo donde da el cielo.

## El sol y la luna
- Entre las 15:18 y las 16:12 el sol pasaba por detrás de la tarima que flota. Ahora los dos bajan por el hueco que queda entre ella y el castillo (`reino/aire.js: CAMINO`). Lo comprueba `tests/la_luz_de_la_hora.mjs`, cada tres minutos, contra la tarima y contra su cristal.
- El lado apagado de la luna salía más claro que el cielo, como un plato gris. Lo arregla el gancho del 838 (`MAR.luna`), y los tres mapas usan la misma cuenta (`luna-apagada.js`).

## Lo que pesa
| | Antes | Ahora |
|---|---|---|
| Portada de la tele, 9:30 | 3.52 millones de triángulos | 3.29 |
| La Nochebuena, 18:48 | 3.98 | 3.56 |
| El 15 de septiembre, 9:30 | | 3.59 |
| Lo que baja de más que el valle | 164.1 KB | 159.1 KB |

De dónde salió, sin que se note:
- **En el espejo del lago** las sierras, las nubes y el castillo van con menos triángulos (`util.js: masLigeroEnElAgua`): las olas se los comen.
- **La sombra repetida.** Lo que va pegado a un muro o al suelo (dovelas, rieles, hiedra, lavanda, hojas de la viña) ya no hace la suya: la hace el muro. `Modelo` no respetaba esa opción y ahora sí.
- **La Navidad**: cada bombillo era una bola de 80 triángulos y es un disco que mira a la cámara, pintado como bola. Vale en los tres mapas.
- **`reino.bin`**: los mismos puntos y triángulos, uno por uno, con la dirección de la luz guardada en la mitad de pasos. Son seis KB menos.
- **La espalda del valle**, el bosque que solo se ve en la maqueta, se baja al abrirla (`APARTE: espalda`), en los tres mapas.

## Cuántas vueltas llevó cada cosa
| | 1 | 2 | 3 |
|---|---|---|---|
| El horizonte | Los cerros del valle con otro color: no era un reino | Picos con nieve y campos, pero los castillos se perdían | Castillos claros, bruma al pie, viñas y lavanda |
| Las flores del prado | Cuadritos de confeti | Pétalos con su centro, y de lejos, puntos suaves | |
| Las piedras | Triángulos de colores | Gastadas por punto y con la luz suave | |
| El arriate | Flores de sombrilla y setos de bola | Pétalos sueltos y boj de hojas | El bordillo, seguido |

## Lo que se retocó después
La luz de los faroles de la tarima llega a quien actúa y la franja de delante del letrero lleva zacate y flores bajitas: está en el [875](875-el-paisaje-del-remendado.md).

## Lo que falta
- El telón de la tarima, la plaza y los muros: van en sus turnos.
- Medirlo en el PC y en el iPhone del dueño antes del PR.
