# 875 · El paisaje del mundo remendado

El mismo trabajo del [873](873-el-paisaje-del-valle.md) y el [874](874-el-paisaje-del-reino.md), con el carácter de un mundo hecho de pedazos: todo lo que se ve a lo lejos viene de otra parte y se nota dónde lo cosieron. La forma de la montaña, la cumbre, la bandera, el camino, los campamentos, los árboles de ovillo y los bastidores no se movieron. Cada zona sustituye a la de antes.

![La portada del remendado, antes y ahora](875/remendado.webp)

## Qué cambió
- **El horizonte** (`remiendo/colcha.js`): dos sierras cosidas, y cada tramo es de otro mundo: selva, hielo, arenisca, volcán y tierra labrada. Los parches van inflados, con su pliegue y su puntada; donde se juntan dos mundos la costura es más gruesa, y el volcán tiene cráter y venas de lava.
- **El mar de nubes** (`remiendo/algodon.js`): eran lomas de papel blanco, lisas. Son motas de algodón, redondas y con su sombra, en tres bancos que se mueven despacio y a distinto paso; las islas asoman entre ellos. El borde de la meseta usa las mismas.
- **Las islas que flotan** (`remiendo/otro-mundo.js`): la roca con sus capas, el musgo por arriba y las copas con hojas. Los cascotes de alrededor eran bolas y son piedras.
- **El prado** (`remiendo/prado-cosido.js`): era un verde con rayas blancas que de lejos parecían calles. Ahora es una colcha de parches desiguales que va de la loma de la escuela al primer plano: pana, cuadros, punto, fieltro y florecitas bordadas, casi todos verdes y unos pocos de trigo, espliego o tierra. Va acolchada: la luz se dobla en cada costura. Al atardecer guarda su verde.
- **La costura del desfiladero** ya no mancha el prado de café y turquesa: su color se queda junto al hilo.

## Lo que se arregló de paso en los otros dos
- **La franja de abajo del todo**, delante del letrero de la tele, estaba lisa en el valle y en el reino: lleva zacate corto y florecitas al ras (`pasto-bajo.js`), en la misma malla del jardín. No pasa de medio metro, así que no tapa el letrero, y es lo único del jardín que no se guarda cuando el letrero sale.
- **La tarima del reino, de noche**: brillaban los faroles y quien actúa se quedaba a oscuras. Ahora les llega la luz (`reino/lumbres.js: TARIMA`), sin tocar a nadie.
- **El puente colgante del valle** acababa en una tabla gris que flotaba junto al mirador alto. El puente y la baranda se rehicieron (`mirador-alto.js`): descansan en la roca, con sus gradas, y el mirador tiene muro hasta la ladera.

## Cuántas vueltas llevó cada cosa
| | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Las nubes | Hundidas y con la orilla negra | Con luz, pero planas como papel | Motas redondas con sombra | El banco de atrás, más bajo: una mota suelta parecía un plato |
| Las sierras | Parches sin mundo: una pelota | Cada tramo de otro mundo | La costura gruesa solo entre mundos | |
| El prado | Celdas parejas: de lejos, un caparazón de tortuga | Parches desiguales y la costura suave de lejos | El verde del atardecer | |
| El zacate de abajo | Ralo y acostado | Tupido y parado | | |

![Las vueltas del horizonte y del prado](875/vueltas.webp)

## Lo que pesa
| | Antes | Ahora |
|---|---|---|
| Portada de la tele, 9:30 | 3.07 millones de triángulos | 3.07 |
| La Nochebuena, 18:48 | | 3.51 |
| El 15 de septiembre, 9:30 | | 3.56 |
| Lo que baja de más que el valle | 116.3 KB | 116.2 KB |

Las sierras y las nubes no suman llamadas de dibujo: las sierras son una sola malla y cada banco es una cinta con las motas pintadas en el sombreador.

El 15 de septiembre pasaba el tope (3.64) y el del reino iba justo. Salió de las hojas de la milpa y del huerto: miden dos centímetros de grueso y tenían diez caras alrededor; con seis se ven igual y son miles.

`lomas-forma.js` es lo que comparten las sierras de los tres mapas: la cuchilla, el tinte de la noche, cuánto aire las cubre y la malla. `tests/pliegues_del_fondo.mjs` las mira con la misma vara: que no se doblen y que no pesen de más.

## Lo que falta
- La montaña, la plaza y la espalda del tablero de la cumbre: van en sus turnos.
- Medirlo en el PC y en el iPhone del dueño antes del PR.

## Cuatro retoques después de verlo de noche
![Antes y ahora](875/retoques.webp)

- **La lava del horizonte** parecía un alfiler rosado clavado en el cerro. Nace de un cráter y baja en cinco venas delgadas que se abren. Era rosada porque se sumaba al azul de la noche: ahora lo tapa.
- **La pana gris del prado** parecía losa. Es espliego con florecitas bordadas, y nunca quedan dos parches juntos.
- **La mancha amarilla en la loma de la escuela** era el farol del espantapájaros, que seguía alumbrando sin milpa ni espantapájaros. Ahora se apaga con él (`remiendo/espantajo.js: enPie`).
- **La raya entre las nubes y el agua** era la espuma del borde vista de lejos. Desde ahí el agua y el pie de las nubes se pierden en la misma bruma (`algodon.js: vaho`).
- De paso, en las fiestas la lava y las ventanas de las islas ya no cambian de color con el hilo.

## Tres cosas más, vistas a las ocho de la noche
![Antes y ahora, a las 20:00](875/luna.webp)

- **La luna salía delante del monte.** El pie de esas sierras se deshace para que no se les vea el corte, y se deshacía tan arriba que la punta de la luna se transparentaba. Ahora solo se deshace debajo del horizonte, y ahí el cielo ya no pinta ningún astro (`cielo.js`). Se miró la luna llena y el sol en los tres mapas, al salir y al ponerse: siempre detrás.
- **El espliego de noche** se ponía violeta vivo con la luz azul. Se apaga con el resto del pasto.
- **La gota de lava suelta** del volcán que flota: la lava bajaba más allá del cono y una nube la partía. Va pegada a la piel del cono y se adelgaza antes del pie.
