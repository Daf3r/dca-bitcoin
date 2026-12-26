# El mundo remendado · el día de los diez

Boceto: nada de esto está en la app. Es la ficha para el lote que lo construya, con el mismo formato que
[valle-3d-guiones.md](../../valle-3d-guiones.md). Los puestos van en metros del valle: `x` crece hacia la derecha y `z` hacia quien mira. Los nombres de
quien hace cada cosa son los de `montes/remendado-gente.js`.

**Tres reglas**
- **Nunca hay más osos que hoy.** En un día corriente la plaza tiene ocho; aquí también, de 5 a 8 según el rato. Cuando llega uno de los diez, un vecino se va a lo suyo.
- **Uno a la vez es el protagonista.** Solo coinciden dos en `fresca`. Los diez juntos no salen nunca en el día: eso queda para la foto de grupo.
- **Mandan los de siempre.** Una meta cruzada, una fiesta del calendario o el ánimo del precio van primero, con su guion de hoy y sin los diez.

Los puestos se revisan solos: `node remendado-dia.mjs <carpeta>` saca una foto de cada rato, mirada desde la portada, cuenta cuántos hay y avisa si alguien
queda muy junto a otro o le tapa la cara, en el monitor y en el teléfono. Hoy no avisa de nada que tenga que ver con los diez.

## De lunes a viernes
| Hora | Momento | Turno de hoy | En la plaza | Protagonista | A quién le toca descanso |
|---|---|---|---|---|---|
| 4:30 a 7:00 | `cafe` | `amanece` | 8 | El de las garras | La maestra |
| 6:30, una vez | `tren` | (el andén) | no cuenta | El de la armadura | Nadie: está en la estación |
| 7:00 a 9:00 | `clases`, como hoy | `manana` | 8 | Ninguno | |
| 9:00 a 10:30 | `ciencias` | `manana` (`clases`) | 6 | El inventor que se estira | El cartero, la abuela y el globero |
| 10:30 a 11:30 | `travesura` | (nuevo) | 5 | El de los cuernos | El cartero, la maestra, el globero y la osezna |
| 11:30 a 12:30 | `paso` | `salida` (`sombra`) | 7 | El del escudo | El cartero y el globero |
| 12:30 a 14:00 | `siesta` | `siesta` | 8 | El que trepa | La maestra, como hoy |
| 14:00 a 16:00 | `cartas` | `tarde` (`trompo`) | 7 | El que trepa | La panadera y el globero |
| 16:00 a 17:00 | `trono` | `tarde` | 7 | El rey de la máscara | La maestra y el globero |
| 17:00 a 17:30 | `rasgadura` | `vuelta` | 7 | El hechicero | El cartero y el globero |
| 17:30 a 18:15 | `faroles` | `vuelta` | 7 | El del visor | La panadera, el cartero y el globero |
| 18:15 a 20:00 | `martillo` | `pupusas`, que hoy empieza a las 18:00 | 7 | El del martillo | La abuela y el globero |
| 20:00 a 22:00 | `fresca` | `fresca` | 8 | El del escudo y el de la armadura | El cartero y el globero |

A las 22:00 la plaza descansa, como hoy. El del escudo es el último en irse: mira que los oseznos entren y se va por el callejón de la ceiba.

## El fin de semana y la lluvia
| Cuándo | Momento | En la plaza | Protagonista | Qué cambia |
|---|---|---|---|---|
| Sábado, 7:00 a 11:30 | `mercado`, como hoy | 8 | Ninguno | |
| Sábado, 14:00 a 16:00 | `poda` | 7 | El de las garras | Va en lugar de `cartas` |
| Domingo | Como hoy hasta las 16:00 | 8 | El rey, a las cuatro | Ese día no hay clases, ni paso, ni cartas |
| Martes, 20:00 a 21:30 | `cuentos`, como hoy | 8 | Ninguno | |
| Tardes de lluvia (`tp-lluvia`) | `lluvia` | 6 | El del martillo | Va en lugar de lo que tocara. El trono no sale: se mojaría |

## Rato por rato
Cada quien lleva su `[x, z]`. Quien no se nombra está en su puesto de hoy: el músico, en (−52.4, 101.2); la panadera, en su puerta; la abuela, junto a la ceiba.

### El primer café · `cafe`
- **Quién**: el de las garras (−40, 103.6), con su taza, un poco aparte. La panadera, la abuela, el cartero, los oseznos, el globero y el músico, donde los pone `amanece`.
- **Qué pasa**: es el primero en llegar y el que menos habla. Toma, mira de reojo y vuelve a tomar. Cuando la osezna lo saluda (cada 19 s), levanta la taza dos dedos.
- **Luz**: la de `amanece`, la puerta de la panadería.
- *Se puede mejorar*: que parta el pan con una garra; que un día lo encuentren dormido de pie.

### El tren · `tren`, en la estación
- **Quién**: el de la armadura y el jefe de estación. No están en la plaza.
- **Qué pasa**: con la primera vuelta del tren después de las 6:30, la máquina llega con la chimenea torcida y humo negro. Él baja volando, la endereza de un empujón, aprieta el aro con la llave (tres chispas) y sale una bocanada blanca. Se para en el andén y los dos despiden al tren, que ya echa humo blanco. Clip: `tren`, 10.6 s.
- **Cuidado**: la chimenea va en una pieza aparte de la máquina, para que pueda torcerse (`remendado-osos.mjs: TREN`). El resto del día va derecha.
- *Se puede mejorar*: que cada día falle algo distinto (una rueda, el pito, el farol).

### La clase de ciencias · `ciencias`
- **Quién**: el inventor (−41.2, 103.2); la maestra (−25.2, 104), que escucha; la osezna y el osezno, frente a la pizarra como en `clases`; la panadera en su puerta.
- **Qué pasa**: enseña sin moverse de su sitio. El brazo pasa por encima de la osezna y llega al sol pintado en la pizarra. Lo recoge, mira a los dos y lo vuelve a estirar hacia otra cosa. Los oseznos levantan la mano, como hoy.
- **Se saca**: la pizarra.
- **Cuidado**: el brazo sube hasta 4.7 m y baja a la pizarra por detrás de los oseznos, que miden 2.4 m. Nunca les pasa por la cara.
- *Se puede mejorar*: que borre la pizarra de una pasada; que alcance la pelota que se fue al techo.

### ¿Cuál es la panadera? · `travesura`
- **Quién**: la panadera (−34.6, 103); el de los cuernos disfrazado de ella (−30.6, 103); el osezno (−27.4, 104.2); la abuela y el músico.
- **Qué pasa**: las dos ofrecen pan. A la de la derecha le salen los cuernos del gorro. Cada 24 s la panadera voltea a verlo, él se hace el distraído y el osezno lo señala.
- **Cuidado**: es el único que pesa más que un vecino (75 mil triángulos: la panadera entera más los cuernos). No sale con nadie más de los diez.
- *Se puede mejorar*: que cada semana se disfrace de otro. Los cuernos caben en la gorra del cartero y en el sombrero del globero.

### El paso de los oseznos · `paso`
- **Quién**: el del escudo (−33.4, 104.6), con el escudo hacia la panadera y la otra mano abierta hacia los oseznos; la osezna (−36.6, 103.4) y el osezno (−39, 103.8), que cruzan; la panadera (−27.9, 104) con su bicicleta (−28.7, 105.9); la maestra (−44.2, 101.6), que los despide; la abuela, a la sombra de la ceiba (−38.7, 95.6), como en `sombra`.
- **Qué pasa**: levanta el escudo, la bicicleta espera, pasan los dos y él baja el escudo e inclina la cabeza. Una vuelta cada 40 s.
- **Se saca**: la bicicleta del pan.
- *Se puede mejorar*: que un día le dé el paso a una fila de patos.

### La siesta · `siesta`
- **Quién**: el que trepa duerme de cabeza, colgado de la ceiba (−39.6, 96.8, a 6 m del suelo). Lo demás, igual que hoy: el osezno en la hamaca y la abuela que lo mece.
- **Qué pasa**: su hilo se mece con la hamaca, al mismo ritmo.
- **Cuidado**: va alto para no quedar encima del moño de la abuela.
- *Se puede mejorar*: que el gato juegue con el hilo.

### Las cartas de las torres · `cartas`
- **Quién**: el que trepa cuelga bajo la rama de la derecha (−35.4, 98, a 4.1 m); el cartero (−32.2, 98.8) le alcanza una carta; los oseznos con sus trompos y la abuela, como en `trompo`; la maestra (−27.6, 102).
- **Qué pasa**: cada 60 s el cartero le da una carta. El que trepa sube por el hilo, se le pierde de vista entre las hojas y vuelve con las manos vacías.
- **Se saca**: los trompos.
- **Cuidado**: el hilo sale siempre de la ceiba. Nunca del aire.
- *Se puede mejorar*: verlo llegar a una ventana de la ciudad del fondo; que se encienda cuando recibe la carta.

### El café del rey · `trono`
- **Quién**: el rey en su trono (−34, 102); el osezno (−35.75, 103.62) y la osezna (−32.1, 103.46), sentados al pie; la abuela (−41.6, 102), la panadera (−27.4, 102.6) y el cartero (−22.8, 104.6), que miran de lejos; el músico.
- **Qué pasa**: a las cuatro en punto toma café con pajilla y nadie se le acerca. Llega el osezno con una flor, sube la grada y se la ofrece. El rey la toma, la huele, asiente y se queda con ella. Los dos oseznos se sientan a sus pies. Clip: `rey`, 10.4 s. Lo demás de la hora se queda así: él toma, ellos se mecen.
- **Se saca**: el trono, que con su grada ocupa 4.5 × 3.5 m en (−34, 102). Sale de detrás de la iglesia, como los demás muebles, y él llega a pie.
- *Se puede mejorar*: la flor del día siguiente, en el brazo del trono; que un lunes le toque pan dulce.

### La rasgadura · `rasgadura`
- **Quién**: el hechicero (−34, 105.2), flotando 80 cm; la rasgadura (−38.1, 106); el osezno (−42, 106.9), que la encontró; la osezna (−29.6, 106.6), la panadera (−27.4, 103.6), la maestra (−24.2, 103) y la abuela (−21, 104.8), que se apartaron; el músico.
- **Qué pasa**: se abre de golpe y el osezno se asusta. Él baja volando desde la derecha, abre sus dos círculos y la cose de abajo hacia arriba con hilo de luz, en trece puntadas. La costura se apaga en chispas, él se posa y hace una reverencia. Clip: `hechicero`, 10.6 s. Se repite cada 5 minutos, en otro sitio de los tres que haya.
- **Luz**: los círculos alumbran a quien los lleva. En el clip va más oscuro que a las cinco de la tarde de verdad, para que se noten.
- **Cuidado**: con «esenciales» no hay rasgadura: él pasea y saluda. Con «ninguno», queda quieto y sin círculos.
- *Se puede mejorar*: que por la rasgadura se vea otro de los mundos; que se le escape una y la cosa la abuela con su aguja.

### Los faroles · `faroles`
- **Quién**: el del visor (−41.2, 101.2); el osezno (−37.7, 99.6) y la osezna (−33.4, 106.6), que miran para arriba; el farolero (−45.4, 108.4), la abuela (−29.9, 107) y la maestra (−25.8, 106.8); el músico.
- **Qué pasa**: hoy el farolero los prende todos, de derecha a izquierda. Aquí empieza por los dos de la izquierda, descansa y le deja al del visor los otros cuatro. Él se toca la sien, gira y los enciende con la mirada, uno por uno. Clip: `faroles`, 8.6 s. Los cuatro se reparten en los 45 minutos, como hoy.
- **Cuidado**: el rayo sale a 3.1 m del suelo y sube hasta los 4.6 m del farol. En ese camino no se para ningún grande: por eso la panadera ya entró y los demás miran desde adelante.
- *Se puede mejorar*: que un farol se le resista y lo prenda el farolero.

### Pupusas y martillo · `martillo`
- **Quién**: el del martillo (−23.4, 102.8), con su taza; el osezno (−29, 106.1), que quiere alzar el martillo; la panadera en el comal, el cartero, la maestra y la osezna como en `pupusas`; el músico, en su puesto de siempre.
- **Qué pasa**: dejó el martillo parado de cabeza junto al comal. El osezno lo toma del mango con las dos patitas, jala, no se mueve, se sacude y vuelve a probar (cada 14 s). Él lo mira y no dice nada.
- **Se saca**: el comal y el martillo (−27.9, 106.3).
- *Se puede mejorar*: que una vez al mes el martillo se levante un dedo, y que nadie más que el osezno lo haya visto.

### La noche · `fresca`
- **Quién**: el del escudo (−27.4, 101.8), con café; el de la armadura (−23.4, 103.4), que saluda y alumbra con el pecho. Los demás, como hoy.
- **Qué pasa**: lo mismo que hoy, con dos que descansan del oficio. Las luciérnagas se le acercan a la luz del pecho.
- *Se puede mejorar*: que una se le pose en la máscara.

### La poda · `poda` (sábados)
- **Quién**: el de las garras (−32.4, 105.2); la osezna (−28.9, 105.8), que aplaude; el osezno (−42.6, 106.2), la abuela (−44.4, 101.2), el cartero (−23.6, 104), la panadera y el músico.
- **Qué pasa**: poda dos setos con forma de osito. El de la izquierda ya está; al otro le falta una oreja. Las hojas caen a su lado.
- **Se saca**: los dos setos en maceta (−39.4, 104.6) y (−35.6, 105.2).
- *Se puede mejorar*: que en cada fiesta tengan otra forma.

### La lluvia · `lluvia`
- **Quién**: el del martillo (−25.2, 104.6); la maestra (−29.4, 101.6) con su paraguas; la abuela, la osezna, el osezno en el kiosco y la panadera, como hoy.
- **Qué pasa**: cuando empieza a llover en la app, levanta el martillo, cae un rayo en él y se suelta el agua. Clip: `tormenta`, 7 s. Después se queda con el martillo en alto un rato, lo baja y se sienta en él.
- **Cuidado**: solo sale si ya toca lluvia. Él no la decide.
- *Se puede mejorar*: que al escampar lo levante otra vez y salga el arcoíris.

## En la montaña
No cuentan en la plaza: están lejos, uno a la vez, y «Tú» pasa por el camino sin toparse con ellos. Las fotos salen de `tomas/remendado-monte.json`.

| Hora | Lugar | Quién | Qué hace | Se puede mejorar |
|---|---|---|---|---|
| 7:00 a 9:00, de lunes a viernes | `taller`, en la hebilla del cinturón (100k) | El que trepa (29.3, 8.1, a 28 m) | Cuelga de cabeza del palo del toldo y se cose el traje con su aguja. Detrás, la pared de carretes | Que cambie el hilo de color con la fiesta; que la costura que le falta se vea en el traje |
| 20:00 a 22:00 | `palma`, en la mano abierta (1M) | El hechicero (58.3, 6.2, a 50.7 m) | Flota junto al mundito que gira y busca dónde se va a abrir la próxima rasgadura. La que encuentra es la de mañana a las cinco | Que se encienda en el mundito el punto donde va a abrirse |

**Cuidado**: en la palma él va del lado del mar, donde no hay camino; en el taller, el hilo cuelga del palo y no del cielo.

## Cómo llegan y cómo se van
| Quién | Por dónde |
|---|---|
| El de la armadura y el hechicero | Volando, desde fuera del cuadro. Nunca aparecen en el aire |
| El que trepa | Baja de la ceiba por su hilo y por ahí mismo sube |
| Los otros siete | A pie, por detrás de la iglesia o por el callejón de la ceiba, como los vecinos (`camina.js: SALIDAS`) |

Los dos de la montaña suben solos: el que trepa, por su hilo; el hechicero, volando.

Los tiempos de cada vuelta (19 s, 24 s, 40 s…) son una propuesta: aquí solo hay fotos fijas y los seis clips.

El paso de los diez está medido con los topes de los vecinos (`node remendado-fino.mjs`). Lo que falta es verlos cambiar de un rato al otro: eso necesita el motor de
la app y le toca al lote.

## Lo que cuestan
Medido con `node remendado-corre.mjs`: el mundo remendado, desde la portada, con la app ya simplificada. Son dibujos y triángulos; aquí no hay tarjeta gráfica, así que
**los cuadros por segundo no están medidos**.

| | Teléfono, 390 × 844 | Monitor, 1920 × 1080 |
|---|---|---|
| La plaza vacía | 120 dibujos · 0.98 M | 150 dibujos · 1.26 M |
| Con los ocho de siempre | 139 dibujos · 1.11 M | 168 dibujos · 1.42 M |
| Con los diez a la vez y todo lo suyo | 176 dibujos · 1.31 M | 203 dibujos · 1.63 M |

En los cuadros en que se vuelve a dibujar la sombra, en el teléfono son 209 dibujos con los de siempre y 254 con los diez.

- **Uno de ellos en lugar de un vecino**: de lejos, unos 20 mil triángulos contra 17 mil. Los dos llevan dos dibujos. En un día corriente casi no se nota.
- **El código** crece 32 KB comprimido (de 922 a 954 KB).

**Qué se simplifica de lejos**
- *Ya está hecho*: las luces de una misma cosa van en una sola pieza. Cada círculo del hechicero eran 36 dibujos; con eso los diez bajaron de 581 a 277 (medido con la montaña de antes), y la imagen sale idéntica. También los rayos, las llamas, la hebra y la rasgadura.
- *Lo hace la app sola*: cada oso baja a la mitad de sus triángulos a la distancia de la portada (los diez, de 404 mil a 203 mil en el teléfono), y vuelve entero al acercarse.
- *Falta, en el lote*: desde la portada del teléfono, los círculos con un solo aro (`anilloR`, con `lejos` en 0.5) y sin chispas; y con «esenciales» o con ahorro de datos, sin círculos, llamas ni destellos.
