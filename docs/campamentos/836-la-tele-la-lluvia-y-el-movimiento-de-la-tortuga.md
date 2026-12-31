# 836 · La tele, la lluvia y el movimiento de la tortuga

Lote 31, tercera entrega. Lo que hace la cámara de la tele en este mapa, qué se apaga con la lluvia o con un apagón, qué se miró en tira de cuadros y qué tren hay.

## La cámara de la tele
- **El saldo y la montaña no se tocan.** El letrero cae en uno de tres claros: el cielo de la izquierda, el mar de la derecha o la arena de en medio. En los tres se lee sobre su tabla de caparazón (`piel-letrero.js`).
- **Los paseos de siempre** (gato, teleférico, globo y «El vuelo de la compra») andan por aquí sin cambios: `los_paseos.mjs` pasa con este mapa. El vuelo tiene su plano propio (`vuelo-plano.js`).
- **«Un rato con…»** sigue a quien esté en su rato, sea un hermano, Puppy o uno de los diez. No necesita nada del mapa.
- **El recuerdo y «Cuesta abajo»** piden cuatro piezas por mapa. Están hechas y probadas con el lote 29 al lado, y entran a la rama cuando ese lote esté mezclado, porque se apoyan en archivos suyos:

| Pieza | Qué hace en la tortuga |
|---|---|
| `recuerdo-mundo.js` | La luz que sube por el camino es una tortuguita que va remando y deja encendida la huella de sus aletas |
| `rueda-viva.js` | Por la cuesta baja un coco seco. Se asienta, tiembla dos veces, se abre como un cofre y un cangrejo saluda |
| `bajada-plano.js` | Por dónde lo sigue la cámara, con tres paradas. Ninguna casa se le atraviesa |
| `aire-viva.js` | En «Una luz por cada semana», las luces dibujan una tortuga que nada |

## Si llueve o se va la luz
| | Lluvia | Apagón |
|---|---|---|
| Las casas y la plaza | Se encienden, como en los otros mapas | Oscuras, con velas y una fogata en la plaza |
| Los faroles del camino y los campamentos | Encendidos | Encendidos: su luz es la de los faroles de siempre, no la del pueblo |
| La fogata de la playa de atrás | Se apaga | Sigue |
| Los diez | Con lo suyo para el agua | A lo suyo, alrededor de las velas |
| La montaña | Del caparazón caen chorritos | Más estrellas |
| Los hermanos, en la cumbre | Se abre una concha detrás y les hace techo; el paraguas grande de los otros mapas aquí no sale | Igual |
| La arena | Un poco más oscura; sigue siendo arena | Igual |

## Lo que se miró en movimiento
Todo en tira de cuadros, además de medirlo. Las tiras, en `docs/pulido-visual/mapa-tortuga/entrega-3/`.
- **Los diez**, cada uno en uno de sus ratos.
- **La ola**, una vuelta completa: llega, rompe, deja la espuma y se retira.
- **La golfina**, que sube, da la vuelta y regresa al mar.
- **Los correlimos**: corren hacia el agua cuando se va y huyen cuando vuelve. Nunca los alcanza ni se cruzan.
- **El recuerdo, el coco y las luces de la semana**, filmados en la app.

## Lo último que se corrigió mirando las fotos
- **La arena de la orilla al atardecer** salía del color del ladrillo. Ahora usa la misma cuenta que el suelo del pueblo: el sol la dora y la sombra tira a morado.
- **Las pozas de noche** brillaban como de día. Se oscurecen con el cielo y conservan la línea de espuma.
- **La concha de la lluvia** tenía las ondas quebradas y la atravesaba el paraguas. Ahora es de una sola pieza (`tres-cosas.js` quita el paraguas).
- **La nieve de diciembre** blanqueaba las repisas y el coral. En el mar no nieva: el muñeco de arriba es de arena desde el 835.
- **El farol de los nidos** era un vidrio de un solo rojo. Lleva su llama adentro.

## El tren
Hoy es el del valle: la misma locomotora y los mismos vagones, por una vía propia sobre pilotes que pasa entre el pueblo y el mar (`via-suya.js`, `malecon.js`).

**El que le tocaría**: el tren de la marea. La caldera es un caracol grande acostado y el humo sale por la punta de la espiral. Los vagones son lanchas volteadas sobre ruedas, con toldo de palma y rueditas de timón; los faroles, boyas de vidrio con su red. El maquinista y los pasajeros serían los que ponga la pieza común. Se hace cuando esté el humo, las ruedas y la gente que van a compartir los cuatro mapas.

## Los colores de cada hora
Cuando la luz siga al reloj (872), el mar es lo que más cambia. Lo que se va a probar, sobre los tonos de `mundo.js: AIRE`:

| Momento | Lo hondo | Lo bajito | Qué se busca |
|---|---|---|---|
| Madrugada | `#173a6b` | `#3b7f9c` | La luna se va; el agua ya no es negra |
| Alba | `#4b76a6` | `#a9b4c4` | Nácar: el rosado del cielo sobre el agua quieta |
| Mañana | `#1f9dbc` | `#8be6d6` | Limpia, con el sol bajo encima |
| Mediodía | `#0a93bd` | `#6cebd8` | La más transparente: se ve el fondo |
| Tarde dorada | `#2497b0` | `#9adfc6` | Turquesa que empieza a dorarse |
| Hora azul | `#2f4a8c` | `#5f86ae` | Añil, con la franja encendida del cielo |

## Contra la guía de los mapas
Renglón por renglón con `docs/mapas.md`. La entrega 4 es la de las fiestas, los animales, los sonidos y encenderla.

| Parte | Está | Falta |
|---|---|---|
| La montaña, los campamentos y la cumbre | Sí [830]: se abren al llegar «Tú» y las cinco caras se ven con lluvia | Nada |
| Las paradas | Sí [834]: seis y dos hitos, con sus fotos [854] | Nada |
| «Tú» | Sí: traje de buceo | Nada |
| El pueblo y la gente | Sí [830, 831]: diez vecinos con dos gestos y su día | Más ratos de noche, después de las siete (entrega 4) |
| Los hermanos y Puppy | Sí [832, 833]: la hamaca y el surf son solo de aquí, y Puppy cocina en la playa | Nada |
| El agua | Sí: mar con olas, laguna, pozas y chorro | Nada |
| Lo que crece y los animales | Palmas, mangles, delfines, golfina, correlimos, cangrejos; garza, pelícano y punche en el prado [851] | Las dos estaciones se notan en las dunas [838] |
| El tren | El del valle, por su propia vía | El tren de la marea, cuando esté lo común |
| El teleférico y el faro | Sí: caparazón por techo y faro en su islote | Nada |
| Lo que queda lejos | Sí: la montaña que ya se subió y la tortuga que sigue | Nada |
| La cueva, la playa y la otra orilla | Sí [834] | Nada |
| Las fiestas | Sí [847 a 849]: con sus diez vecinos, la de la meta y las fechas | Nada |
| El tiempo | Lluvia, apagón y las dos estaciones, mirados. Las noches sin luna, las de nacimiento y la arribada, propias [846]. La tormenta que se acerca y el eclipse son los comunes, mirados en una tira | Nada |
| La luz | Las diez del día, con sus colores [840, 872] | Nada |
| El modo TV | Encuadre, letrero, paseos y «Un rato con…» | El recuerdo y «Cuesta abajo», hechos: entran con el lote 29 |
| El Modo ambiental | Las vistas de siempre, la de la escuela con la cara de Marea entera [854], y los sonidos de la costa [850] | Nada |
| La interfaz | Su nombre, su letrero, la tarjeta de Apariencia, su foto fija y sus fotos [852, 854] | Nada |

## Lo que pesa
Medido el 29 de diciembre, a 1920 × 1080, con `peso-mundo.mjs tortuga`. «De una vez» es una foto: sombras, espejo y escena en el mismo cuadro, lo más caro que puede salir.

| | De una vez | Como corre en la app |
|---|---|---|
| La portada, un día corriente | 208 dibujos, 2.76 M | 167 dibujos, 1.54 M |
| La portada, Nochebuena con el pueblo lleno | 232, 3.28 M | |
| La tele, Nochebuena con el pueblo lleno | 250, 3.33 M | |
| La orilla, su peor parada | 275, 3.25 M | |
| La maqueta | 216, 2.83 M; con el pueblo lleno, 250 y 3.81 M | 169, 0.96 M |

Los topes son 320 dibujos y 3.6 M en la portada. Se baja 84 KB más que el valle; el tope son 120.

## Lo que se probó con este mapa
`los_diez_reino`, `los_cinco_juntos`, `la_subida`, `plaza_viva`, `los_paseos`, `los_recuerdos`, `dia_de_los_cinco`, `el_puppy_chef`, `calle_panaderia`, `ramas_y_hermanos`, `suelas_del_vado` y `rumbo_del_libro`, más `test_api`, `test_lib` y `arrancan_los_mapas`. Con el lote 29 al lado, `tele_en_vivo` también pasa. Las largas van en el CI.
