# El mundo remendado · el día de los diez

Boceto: nada de esto está en la app. Es la ficha para el lote que lo construya, con el mismo formato que
[valle-3d-guiones.md](../../valle-3d-guiones.md). Los puestos van en metros del valle: `x` crece hacia la derecha y `z` hacia quien mira. Los nombres de
quien hace cada cosa son los de `montes/remendado-gente.js`.

**Cuatro reglas**
- **Nunca hay más osos que hoy.** En un día corriente la plaza tiene ocho; aquí, siete u ocho según el rato. Cuando llega uno de los diez, un vecino se va a lo suyo.
- **Uno a la vez es el protagonista.** Solo coinciden dos en `fresca`. Los diez juntos no salen nunca en el día: eso queda para la foto de grupo.
- **Mandan los de siempre.** Una meta cruzada, una fiesta del calendario o el ánimo del precio van primero, con su guion de hoy. En las fiestas se acercan uno o dos de los diez, tres en fin de año («Las fiestas de este mundo»).
- **Nadie falta más de dos ratos seguidos.** Comprobado día por día con el calendario de la app, del 1 de diciembre de 2026 al 31 de diciembre de 2027 (`node remendado-turnos.mjs`).

Los puestos se revisan solos: `node remendado-dia.mjs <carpeta>` saca una foto de cada rato, mirada desde la portada, cuenta cuántos hay y avisa si alguien
queda muy junto a otro, le tapa la cara o se mete en la fuente, en el monitor y en el teléfono. Con `DICIEMBRE=1` lo hace con el árbol y el portal puestos, y con
`SOLO='^f-'`, en las fechas del año. Hoy no avisa de nada que tenga que ver con los diez.

## De lunes a viernes
El turno es el de `cielo.js`. Todos los cambios caen en punto o a la media, que es cuando la app vuelve a mirar la hora.

| Hora | Momento | Turno de hoy | En la plaza | Protagonista | A quién le toca descanso |
|---|---|---|---|---|---|
| 4:30 a 7:00 | `cafe` | `alba` y `amanece` | 8 | El de las garras | La maestra |
| 6:30, una vez | `tren` | (el andén) | no cuenta | El de la armadura | Nadie: está en la estación |
| 7:00 a 9:00 | `clases`, como hoy | `manana` | 8 | Ninguno | |
| 9:00 a 10:30 | `ciencias` | `manana` | 7 | El inventor que se estira | El cartero y el músico |
| 10:30 a 11:30 | `travesura` | `manana` o `mananaLibre` | 7 | El de los cuernos | La abuela y la osezna |
| 11:30 a 12:30 | `paso`, solo con escuela | `tortillas` y `salida` | 8 | El del escudo | El globero |
| 12:30 a 14:00 | `siesta` | `siesta` | 8 | El que trepa | La maestra, como hoy |
| 14:00 a 16:00 | `cartas` | `tarde` | 8 | El que trepa | La panadera |
| 16:00 a 17:00 | `trono` | `vuelta` | 7 | El rey de la máscara | La panadera y el cartero |
| 17:00 a 17:30 | `rasgadura` | `vuelta` | 7 | El hechicero | La maestra y el músico |
| 17:30 a 18:00 | `faroles` | `vuelta` y `pupusas` (desde las 17:45) | 7 | El del visor | La panadera, la abuela y el globero |
| 18:00 a 20:00 | `martillo` | `pupusas` | 7 | El del martillo | La abuela y la osezna |
| 20:00 a 22:00 | `fresca` | `fresca` | 8 | El del escudo y el de la armadura | El cartero y el globero |

- **Los descansos del día**: la panadera, la abuela, el cartero, la maestra y el globero, tres cada uno; el músico y la osezna, dos; el osezno, ninguno. Lo más que alguien falta seguido son dos ratos: la panadera (`cartas` y `trono`) y la abuela (`faroles` y `martillo`). Al globero se le ve toda la tarde, de las dos a las cinco y media.
- **Un cambio de hora**: `martillo` empezaba a las 18:15. La app no vuelve a mirar el reloj en ese minuto, así que va a las 18:00. A los faroles les sobra: la ronda dura minuto y medio.
- A las 22:00 la plaza descansa, como hoy. El del escudo es el último en irse: mira que los oseznos entren y se va por el callejón de la ceiba.
- **Sin escuela** (del 15 de noviembre al 15 de enero y los feriados) no hay `ciencias` ni `paso`: de 7:00 a 10:30 y de 11:30 a 12:30 va lo de hoy.

## El fin de semana y la lluvia
| Cuándo | Momento | En la plaza | Protagonista | Qué cambia |
|---|---|---|---|---|
| Sábado, 7:00 a 12:00 | `mercado`, como hoy | 8 | Ninguno | |
| Sábado, 14:00 a 16:00 | `poda` | 7 | El de las garras | Va en lugar de `cartas`. Descansan la panadera y la maestra |
| Domingo | `cafe` al amanecer; después, lo de hoy hasta las 17:45: misa, voceador, mejenga y pizarra | 8 | El de las garras, al alba; el que trepa, en la siesta | **El rey no sale**: a las cuatro hay partido. De 17:45 a 20:00 va `martillo`; los faroles los prende el farolero |
| Martes y viernes por la noche | `cuentos` y `fogata`, como hoy | 8 | Ninguno | No hay `fresca` |
| Tardes de lluvia (`tp-lluvia`), 14:00 a 17:45 | `lluvia` | 7 | El del martillo | Va en lugar de `cartas`, `trono` y `rasgadura`: el trono se mojaría. Descansan el cartero y el músico. Si escampa, `charcos` como hoy hasta las 18:30 y después `martillo` |

**Cuántos días sale cada rato en 2027**, sin contar los del precio, las metas y los cumpleaños: `cafe` 357, `siesta` 336, `martillo` 312, `fresca` 304, `travesura` 211, `paso` 195, `ciencias` 185, `faroles` 152, `rasgadura` 129, `lluvia` 120, `trono` 110, `cartas` 98 y `poda` 20. El rey sale una tarde de cada tres, porque de mayo a octubre llueve casi todas; al del martillo es a quien más se ve.

Si una tarde ya tiene lo suyo en el calendario (mangos, atolada, cosecha, obra, circo, visitas del tren, cumpleaños), el rato de los diez no sale ese día.

## Diciembre, con el portal puesto
Del 1 de diciembre al 6 de enero están el árbol y el portal en (−23.6, 107.6). Su techo de paja le tapaba la cara a quien se para detrás: varios se corren esas semanas. Sin escuela y con posada a las 17:45, los ratos son `cafe`, `travesura`, `siesta`, `cartas` (o `poda`), `trono`, `rasgadura` y `fresca`. `rasgadura` dura hasta las 17:45. No hay `faroles` ni `martillo`.

Con `DICIEMBRE=1` la revisión avisa de que el portal tapa a alguien en `ciencias`, `paso`, `faroles`, `martillo` y `lluvia`. No hay que arreglarlo: ninguno de los cinco sale en esas semanas, contado en las de 2026 y 2027.

| Momento | Quién se corre, y a dónde |
|---|---|
| `travesura` | el globero, a (−20.6, 103.4); el osezno, a (−28.1, 104.9) |
| `cartas` | el globero, a (−20.6, 103.4); la maestra, a (−28.1, 102) |
| `poda` | el cartero, a (−27.2, 101.4) |
| `trono` | el globero, a (−20.6, 103.4); la maestra, a (−28, 102.6) |
| `rasgadura` | la panadera, a (−28.1, 102.9); la abuela, a (−20.4, 104.4); el cartero descansa: quedan seis |
| `fresca` | el de la armadura, a (−20.4, 103.6); el del escudo, a (−28, 101.4) |

En `cafe` y `siesta` al globero ya lo corre la app (`momentos.js: EN_NAVIDAD`).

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
- **Quién**: el inventor (−41.2, 103.2); la maestra (−25.6, 104.2), que escucha; la osezna y el osezno, frente a la pizarra como en `clases`; la panadera en su puerta; el globero (−21.6, 102.4) y la abuela (−50.8, 103), que pasan y se quedan.
- **Qué pasa**: enseña sin moverse de su sitio. El brazo pasa por encima de la osezna y llega al sol pintado en la pizarra. Lo recoge, mira a los dos y lo vuelve a estirar hacia otra cosa. Los oseznos levantan la mano, como hoy.
- **Se saca**: la pizarra.
- **Cuidado**: el brazo sube hasta 4.7 m y baja a la pizarra por detrás de los oseznos, que miden 2.4 m. Nunca les pasa por la cara.
- *Se puede mejorar*: que borre la pizarra de una pasada; que alcance la pelota que se fue al techo.

### ¿Cuál es la panadera? · `travesura`
- **Quién**: la panadera (−34.6, 103); el de los cuernos disfrazado de ella (−30.6, 103); el osezno (−27.4, 104.2); el cartero (−40.6, 103.8), que no sabe a cuál comprarle; la maestra (−44.4, 101.4), el globero (−23.6, 101.8) y el músico.
- **Qué pasa**: las dos ofrecen pan. A la de la derecha le salen los cuernos del gorro. Cada 24 s la panadera voltea a verlo, él se hace el distraído y el osezno lo señala.
- **Cuidado**: es el único que pesa más que un vecino (75 mil triángulos: la panadera entera más los cuernos). No sale con nadie más de los diez.
- *Se puede mejorar*: que cada semana se disfrace de otro. Los cuernos caben en la gorra del cartero y en el sombrero del globero.

### El paso de los oseznos · `paso`
- **Quién**: el del escudo (−33.4, 104.6), con el escudo hacia la panadera y la otra mano abierta hacia los oseznos; la osezna (−36.6, 103.4) y el osezno (−39, 103.8), que cruzan; la panadera (−26.2, 104.2) con su bicicleta (−28.3, 105.9), el canasto del otro lado; el cartero (−22, 102.2), que también espera; la maestra (−44.2, 101.4), que los despide; la abuela, a la sombra de la ceiba (−38.7, 95.6), como en `sombra`; el músico.
- **Qué pasa**: levanta el escudo, la bicicleta espera, pasan los dos y él baja el escudo e inclina la cabeza. Una vuelta cada 40 s.
- **Se saca**: la bicicleta del pan.
- *Se puede mejorar*: que un día le dé el paso a una fila de patos.

### La siesta · `siesta`
- **Quién**: el que trepa duerme de cabeza, colgado de la ceiba (−39.6, 96.8, a 6 m del suelo). Lo demás, igual que hoy: el osezno en la hamaca y la abuela que lo mece.
- **Qué pasa**: su hilo se mece con la hamaca, al mismo ritmo.
- **Cuidado**: va alto para no quedar encima del moño de la abuela.
- *Se puede mejorar*: que el gato juegue con el hilo.

### Las cartas de las torres · `cartas`
- **Quién**: el que trepa cuelga bajo la rama de la derecha (−35.4, 98, a 4.1 m); el cartero (−32.2, 98.8) le alcanza una carta; los oseznos con sus trompos y la abuela, como en `trompo`; la maestra (−27.6, 102), el globero (−23.4, 101.8) y el músico.
- **Qué pasa**: cada 60 s el cartero le da una carta. El que trepa sube por el hilo, se le pierde de vista entre las hojas y vuelve con las manos vacías.
- **Se saca**: los trompos.
- **Cuidado**: el hilo sale siempre de la ceiba. Nunca del aire.
- *Se puede mejorar*: verlo llegar a una ventana de la ciudad del fondo; que se encienda cuando recibe la carta.

### El café del rey · `trono`
- **Quién**: el rey en su trono (−34, 102); el osezno (−35.75, 103.62) y la osezna (−32.1, 103.46), sentados al pie; la abuela (−41.6, 102), la maestra (−27.2, 102.8) y el globero (−22.8, 103.6), que miran de lejos; el músico.
- **Qué pasa**: a las cuatro en punto toma café con pajilla y nadie se le acerca. Llega el osezno con una flor, sube la grada y se la ofrece. El rey la toma, la huele, asiente y se queda con ella. Los dos oseznos se sientan a sus pies. Clip: `rey`, 10.4 s. Lo demás de la hora se queda así: él toma, ellos se mecen.
- **Se saca**: el trono, que con su grada ocupa 4.5 × 3.5 m en (−34, 102). Sale de detrás de la iglesia, como los demás muebles, y él llega a pie.
- *Se puede mejorar*: la flor del día siguiente, en el brazo del trono; que un lunes le toque pan dulce.

### La rasgadura · `rasgadura`
- **Quién**: el hechicero (−34, 105.2), flotando 80 cm; la rasgadura (−38.1, 106); el osezno (−42, 106.9), que la encontró; la osezna (−29.6, 106.6), la panadera (−27.4, 103.6), el cartero (−23.7, 104.2) y la abuela (−21, 104.8), que se apartaron; el globero (−51, 102.8), con los globos lejos de la rasgadura.
- **Qué pasa**: se abre de golpe y el osezno se asusta. Él baja volando desde la derecha, abre sus dos círculos y la cose de abajo hacia arriba con hilo de luz, en trece puntadas. La costura se apaga en chispas, él se posa y hace una reverencia. Clip: `hechicero`, 10.6 s. Se repite cada 5 minutos, en otro sitio de los tres que haya.
- **Luz**: los círculos alumbran a quien los lleva. En el clip va más oscuro que a las cinco de la tarde de verdad, para que se noten.
- **Cuidado**: con «esenciales» no hay rasgadura: él pasea y saluda. Con «ninguno», queda quieto y sin círculos.
- *Se puede mejorar*: que por la rasgadura se vea otro de los mundos; que se le escape una y la cosa la abuela con su aguja.

### Los faroles · `faroles`
- **Quién**: el del visor (−41.2, 101.2); el osezno (−37.7, 99.6) y la osezna (−33.4, 106.6), que miran para arriba; el farolero (−45.4, 108.4), el cartero (−29.9, 107) y la maestra (−25.8, 106.8); el músico.
- **Qué pasa**: hoy el farolero los prende todos, de derecha a izquierda. Aquí empieza por los dos de la izquierda, descansa y le deja al del visor los otros cuatro. Él se toca la sien, gira y los enciende con la mirada, uno por uno. Clip: `faroles`, 8.6 s. Es una sola ronda, a las 17:30 en punto, de minuto y medio, como hoy. Quien abra la app más tarde los encuentra prendidos y a él con la mano abajo, mirándolos.
- **Cuidado**: el rayo sale a 3.1 m del suelo y sube hasta los 4.6 m del farol. En ese camino no se para ningún grande: por eso la panadera ya entró y los demás miran desde adelante.
- *Se puede mejorar*: que un farol se le resista y lo prenda el farolero.

### Pupusas y martillo · `martillo`
- **Quién**: el del martillo (−23.4, 102.8), con su taza; el osezno (−29, 106.1), que quiere alzar el martillo; la panadera en el comal, el cartero y la maestra como en `pupusas`; el globero (−42.2, 103.8) y el músico (−52.4, 101.2), que toca.
- **Qué pasa**: dejó el martillo parado de cabeza junto al comal. El osezno lo toma del mango con las dos patitas, jala, no se mueve, se sacude y vuelve a probar (cada 14 s). Él lo mira y no dice nada.
- **Se saca**: el comal y el martillo (−27.9, 106.3).
- *Se puede mejorar*: que una vez al mes el martillo se levante un dedo, y que nadie más que el osezno lo haya visto.

### La noche · `fresca`
- **Quién**: el del escudo (−27.4, 101.8), con café; el de la armadura (−23.4, 103.4), que saluda y alumbra con el pecho. Los demás, como hoy.
- **Qué pasa**: lo mismo que hoy, con dos que descansan del oficio. Las luciérnagas se le acercan a la luz del pecho.
- *Se puede mejorar*: que una se le pose en la máscara.

### La poda · `poda` (sábados)
- **Quién**: el de las garras (−32.4, 105.2); la osezna (−28.9, 105.8), que aplaude; el osezno (−42.6, 106.2), la abuela (−44.4, 101.2), el cartero (−25, 102.4), el globero (−21, 103.4) y el músico.
- **Qué pasa**: poda dos setos con forma de osito. El de la izquierda ya está; al otro le falta una oreja. Las hojas caen a su lado.
- **Se saca**: los dos setos en maceta (−39.4, 104.6) y (−35.6, 105.2).
- *Se puede mejorar*: que en cada fiesta tengan otra forma.

### La lluvia · `lluvia`
- **Quién**: el del martillo (−25.2, 104.6); la maestra (−29.4, 101.6) con su paraguas; el globero (−50.8, 103) con el suyo; la abuela, la osezna, el osezno en el kiosco y la panadera, como hoy.
- **Qué pasa**: cuando empieza a llover en la app, levanta el martillo, cae un rayo en él y se suelta el agua. Clip: `tormenta`, 7 s. Después se queda con el martillo en alto un rato, lo baja y se sienta en él.
- **Cuidado**: solo sale si ya toca lluvia. Él no la decide.
- *Se puede mejorar*: que al escampar lo levante otra vez y salga el arcoíris.

## Las fiestas de este mundo
Las tradiciones, sus horas, sus trajes y sus guiones **son los de hoy**. Aquí va lo que cambia en este mapa: el adorno y a cuál de los diez se le ve. Los adornos ya están modelados en `montes/remiendo-fiestas.js`.

**Las reglas**
- **Se acercan uno o dos de los diez, y tres en fin de año.** Los vecinos siguen en su sitio; los diez van donde el guion no pone a nadie.
- **Un solo sombrero por oso.** Quien ya lleva casco, careta, capucha, visor o cuernos no se pone gorro: celebra con bufanda.
- **Jueves y Viernes Santo y difuntos, sin gracias y sin música.** El único que va está quieto y sin nada de su oficio: ni escudo, ni vuelo, ni círculos. Esos cuatro días tampoco salen los ratos de diario: al amanecer y por la noche va lo de hoy.
- **Navidad ya pasa del tope**, así que no lleva piezas nuevas: solo los que están en las fotos.
- **Hay fechas que son de la familia o del pueblo solo**, y ahí no va ninguno.

### Lo que se ponen la plaza y la figura grande
El hilo es la costura de luz: cruza el suelo de la plaza, el camino y la capa. Al cambiar de color cambia todo a la vez y no suma ni un dibujo.

| Fiesta | Días | El hilo | La figura grande | El camino y la plaza |
|---|---|---|---|---|
| Navidad | 1 dic a 6 ene | Oro y rojo | Un foquito en cada puntada, ribete de peluche blanco en la capucha, paños rojos y verdes en la cadena y la estrella en la aguja más alta | Estrellas en postes a la orilla del camino; en la plaza, el árbol y el portal de hoy |
| Fin de año | 31 dic a las 12 | Oro y blanco | Con cada campanada el hilo sube una doceava parte de la montaña | Los cohetes de hoy |
| Semana Santa | Ramos a Sábado de Gloria | Morado | Paños morados. Jueves y Viernes, un velo sobre la cara y las telas casi quietas; ninguna cinta | De Ramos a miércoles, palmas en el camino. Jueves y Viernes, alfombra en la avenida y la de aserrín en la plaza |
| Pascua | El domingo | Blanco y oro | Una flor en cada puntada y en la capucha; cintas en las agujas | |
| Agosto | 1 al 6 ago | Agua y rosa, y corre | Papel picado en la cadena, banderines en la capucha, cintas en las agujas y globos amarrados a las puntadas de abajo | Rehiletes en el camino; en la plaza, el papel picado de hoy |
| Las patrias | 7 al 15 sep | Azul y blanco | Paños y cintas azul y blanco | Un farolito de papel cada pocos pasos, hasta la cumbre; en la plaza, los banderines de hoy |
| Difuntos | 1 y 2 nov | Naranja y morado | Corona de cempasúchil en la capucha y flores en las puntadas de abajo | Velas en el camino, ayotes en la avenida y papel picado morado |
| Una meta cruzada | Mientras dura | Oro; sube de la plaza a la cumbre en 12 s | Un foquito por puntada; paños blanco, naranja y oro; cintas | Los banderines y papelillos de hoy |

En las demás fechas la figura no se viste y la plaza lleva lo de hoy (sus banderines, su mesa, su pastel). **Propuesta barata, sin hacer**: que el hilo cambie de color, una línea en `HILOS`: rosa y rojo el 14 de febrero; blanco y oro en la boda; naranja y agua el Día del Niño; rosa y oro en un cumpleaños; naranja y crema el 3 de enero.

### Quién va a cada fiesta
Los sitios y las manos se revisaron con `SOLO='^f-' node remendado-dia.mjs <carpeta>`, en la foto entera y de cerca (`TIRA=1`), contra los vecinos de cada escena: nadie se encima ni tapa una cara. **Con foto están las cuatro de Navidad y fin de año, y las seis que más se viven en la casa** (10 de mayo, Jueves Santo, agosto, las patrias, difuntos y la boda), que además **se mueven**: sus gestos están escritos segundo a segundo en `remendado-gestos.mjs` («Las seis, segundo a segundo»). En las demás, la postura es la definitiva y falta el movimiento. Los que no tienen `[x, z]` no van.

| Fecha y hora | Momento de hoy | Quién va y dónde | Qué se pone o lleva | Qué hace, con los vecinos |
|---|---|---|---|---|
| **1 dic a 6 ene**, 17:45 a 20:00 | `posada` | El que trepa, colgado de la ceiba (−41.4, 97.6, a 5.7 m) | Una tira de foquitos en vez de hilo | Mira pasar la posada desde arriba. Cuando cantan, se queda quieto |
| 23 dic | `aniversario` | Ninguno | | Es un rato de dos |
| **24 dic**, 11:30 a 17:45 · *con foto* | `tamales` | El de los cuernos (−42.2, 102.7) y el inventor (−8.6, 97.6) | Esferas en los cuernos; bufanda roja | El osezno y la osezna usan los cuernos de árbol y él se deja. El inventor estira el brazo y endereza la estrella |
| **24 dic**, 17:45 a 21:00 · *con foto* | `cena` | El rey (−44.6, 108.6) y el que trepa (−41.4, 97.6, a 5.7 m) | Ribete de peluche en la capucha, como su figura; foquitos | El rey llega a cenar con un regalo en las manos y no dice de quién es |
| 24 dic, 21:00 a 1:00 | `misa`, `doce` | Ninguno | | La misa y la medianoche son de la familia |
| 25 dic, 9:00 a 12:00 | `estrena` | El de la armadura (−44.6, 108.6) | Bufanda; la llave | Arregla con la llave un juguete que amaneció sin andar |
| **31 dic**, 5:00 a 11:30 · *con foto* | `limpia` | El de las garras (−31.2, 105.8) y el de la armadura (−18.1, 104.6, a 3 m) | Bufanda; un trapo | El primero junta hojas con las garras mientras la panadera y el cartero barren. El segundo le saca brillo al farol, en el aire |
| 31 dic, 15:30 y la cena | `retrato`, `cena` | Ninguno | | La foto de fin de año es la del pueblo |
| **31 dic a las 12** · *con foto* | `finde` | El del escudo (−30, 109.7), el hechicero (−21.5, 102.4, a 90 cm) y el del martillo (−50.6, 102.8) | El escudo, de bandeja con uvas; dos ruedas de luz; el martillo en alto | El del escudo reparte las doce uvas; los otros dos miran los cohetes |
| 1 ene, 9:00 a 12:00 | `limpia` | El de las garras (−31.2, 105.8) | Bufanda | Junta los papeles de los cohetes |
| 3 ene, 8:00 a 22:00 | `genesis` | El del visor (−44.6, 108.6), como `visor-quieto` | Bufanda | Baja la luz del visor para que brillen los tres cubos |
| 6 ene, 14:00 a 17:45 | `guarda` | El inventor (−8.6, 97.6) | Bufanda roja | Baja la estrella del árbol sin escalera |
| 8 a 14 ene | El circo | Ninguno | | Su reparto ya está completo |
| 17 ene, 8:00 a 13:00 | `abuelos` | El del escudo (−22.2, 103.6) | Sin escudo; una flor | Espera su turno para darle la flor a la abuela |
| 14 feb, 8:00 a 20:00 | `amistad` | El de los cuernos (−44.6, 108.6) | Una tarjeta | Es para la panadera: le pide perdón por el disfraz |
| **Último sábado de febrero** · *con foto* | `boda` | El hechicero (−49.2, 107.6), de pie | Nada en las manos | Alza las dos manos y los pétalos caen más despacio |
| 28 feb 2027, 10:00 a 12:30 | `inaugura`, en la biblioteca | El de las garras, a la izquierda de la panadera: `en(-6.6, F + 2.4, 0.46)` en `cuadrilla.js` (*sitio sin revisar*) | | Ofrece una garra para el listón; la abuela le enseña sus tijeras |
| **Domingo de Ramos**, 7:00 a 11:30 | `ramos` | El que trepa (−28.4, 103.4), de pie | Una palma | Acompaña. Ese día no se cuelga |
| Lunes a Miércoles Santo | `playa` | Ninguno | | El pueblo está en la playa |
| **Jueves y Viernes Santo**, 7:00 a 20:00 · *con foto* | `silencio` | El del escudo (−23.4, 104) | Sin escudo | Manos juntas y cabeza baja, quieto junto a la alfombra. Ni campana ni música |
| Sábado de Gloria y **Pascua** | `gloria`, en la laguna | Ninguno | | La figura llena de flores ya pasa del tope |
| 23 abr, 8:00 a 13:00 | `lectura` | El hechicero (−22.2, 103.6, a 90 cm) | Un libro | Lee flotando y las hojas se le pasan solas |
| 3 may, 7:00 a 18:00 | `cruz` | El del martillo (−21.8, 103.6) | Un mango, sin martillo | Lo trae para la cruz y espera a que la abuela le diga dónde |
| Primer domingo de mayo | `palmas` | Ninguno | | Son ocho en fila y ya llenan el recorrido |
| **10 may**, 5:30 a 11:30 y 14:00 a 17:45 · *con foto* | `mananitas` | El de las garras (−41.75, 105) | Una flor | Llega el último y no canta. La abuela camina hasta él y le recibe la flor |
| 22 may, 11:00 a 20:00 | `pizza` | El de los cuernos (−26.6, 103.4) | | Mira la última porción. La panadera también lo mira a él |
| 17 jun, 14:00 a 17:45 | `padre` | El del martillo (−44.6, 108.6) | El martillo, en el suelo | Ve al osezno a hombros y asiente |
| 21 jun, 7:00 a 13:00 | `arbol` | El que trepa (−22.2, 103.6), de pie | | Mide el arbolito con la mano: cuando crezca, ahí se cuelga |
| 22 jun, 7:00 a 13:00 | `maestro` | El inventor (−22.4, 103.6) | Un libro | Se lo devuelve a su colega sin estirarse: hay gente en medio |
| 1 a 4 ago | `playa` | Ninguno | | |
| **5 y 6 ago**, 7:00 a 11:30 (el 6, desde las 10:00) · *con foto* | `adorna` | El que trepa, en la ceiba (−37.4, 97.9, a 6.6 m) | La punta de la tira de papel picado | La amarra arriba mientras el cartero amarra la otra desde la escalera |
| **5 y 6 ago**, 17:45 a 22:00 · *con foto* | `baile` | El rey (−44.8, 108.8) | | No baila, pero la bota lleva el compás. Si el osezno voltea, se detiene |
| **7 sep**, 9:00 a 17:45 | `moneda` | El del escudo (−21.6, 102.4) | El escudo | Lo pone junto a la moneda: igual de redondos |
| **7 sep**, 17:45 a 22:00 · *con foto* | `ahuachapan` | El del visor (−25, 106.4) | Un farolito de papel; el visor, apagado | Esa noche no se prende ningún poste, y él lo respeta |
| **14 sep**, 16:00 a 17:45 | `antorcha` | El de la armadura (−29.8, 98.8) | | Aplaude cada relevo. Podría volar, y mira correr |
| **14 sep**, 17:45 a 20:00 · *con foto* | `farolitos` | El del visor (−20.8, 103) | El farolito del día 7 | Lo levanta cuando la fila pasa frente a él |
| **15 sep**, 7:00 a 12:00 · *con foto* | `desfile` | El del escudo (−44.6, 108.6) | Sin escudo; una banderita azul y blanca | Firme en la orilla. Mano a la frente mientras pasa la banda |
| **15 sep**, 12:00 a 15:00 · *con foto* | `patria` | El del escudo (−22, 103.6) | La banderita | La ondea con los oseznos |
| **1 oct**, 7:00 a 11:30 | `cuelga` | El inventor (−40, 103.4) | | Estira el brazo y amarra la piñata sin escalera |
| **1 oct**, 15:00 a 17:00 | `pinata` | El del martillo (−44.6, 108.6) | El martillo | Lo ofrece para la piñata y la maestra le dice que no |
| **1 oct**, 17:00 a 20:00 | `dulces` | El de los cuernos (−44.6, 108.6) | Una paleta en cada mano | Salió con las dos mejores, y se las da a los oseznos |
| 9 oct, 8:00 a 13:00 | `cartas` (el correo) | El que trepa, en la ceiba (−41.4, 97.6, a 5.7 m) | Una carta | Todo el año reparte las de las torres; hoy hay una para él |
| Concurso de piscuchas | `concurso` | Ninguno | | Las piscuchas necesitan el cielo libre |
| **1 nov**, 6:00 a 17:45 · *con foto* | `difuntos` | El rey (−46.6, 108.8), con el osezno a su lado (−44.2, 109.1) | La flor que le dio el osezno | La mira, la acerca y agacha la cabeza. **Sin música**: el músico no está |
| 1 nov, 17:45 a 21:00 · *con foto* | `calabiuza` | Ninguno | | Es de los oseznos, como hoy |
| **2 nov**, 17:45 a 22:00 · *con foto* | `velitas` | El hechicero (−44.6, 108), con los pies en el suelo | Una vela de cera; ningún círculo | Quieto, como los demás, con la vela a un lado y la otra mano al pecho. **Sin música** |
| 22 nov, 16:00 a 20:00 | `musicos` | El del martillo (−22.6, 103.8) | Su taza | Lleva el compás con el pie |
| 12 dic | La iglesia y la plaza | Ninguno | | |
| Un cumpleaños, 15:00 a 21:00 | `cumple` | El del visor (−44.6, 108.6) | | Baja la luz cuando soplan las velas y la sube cuando aplauden |
| **Una meta cruzada** | `meta` | El del martillo (−50.6, 102.8) y el hechicero (−44.6, 108.6, a 90 cm) | Martillo en alto; dos ruedas de luz | Saludan a los cohetes mientras sube el hilo de oro. Si cae en una fiesta con foto, se quedan los de esa fiesta |

- **Cada uno sale de tres a seis fechas**, además de sus ratos: ninguno es el dueño de las fiestas.
- **Lo que llevan en la mano** ya existe: la flor, la taza, las esferas, la bandeja y el trapo están en `montes/remendado-cosas.js`; la tarjeta, la palma, el libro, el mango, la banderita, la paleta, el farolito y la vela, en `enseres.js` y `enseres-ano.js` de la app.
- **La música de difuntos**: el músico no puede soltar la guitarra (va cosida a su molde), así que esos dos ratos **se queda en casa**: el 1 de noviembre hasta las 17:45 y el 2 desde esa hora. La `calabiuza` conserva la suya, porque es la fiesta de los oseznos.
- **Las filas que caminan** (`posada`, `farolitos`, `antorcha`, `desfile`): el sitio queda fuera del recorrido. En `farolitos` el del visor queda al final del recorrido y la fila le pasa por delante.
- *Se puede mejorar*: que el del martillo clave una estaca del circo; que el de la armadura desenrede la piscucha del osezno; una foto de grupo de los diez el 31.

### Las seis, segundo a segundo
Cada gesto de `remendado-gestos.mjs` es una función del reloj: a la misma hora, todos ven lo mismo. Devuelve `osos`, `cosas` y `sin` (los vecinos que se dibujan en otra postura o se quedan en casa).

| Fecha | Dura | Qué pasa |
|---|---|---|
| `mananitas` | 30 s, una vez cada media hora | La abuela sale de su puesto (−33.4, 97.7) y camina hasta (−39.4, 104.9). A los 12.6 s la flor pasa de una mano a la otra; ella la huele, él inclina la cabeza, y ella vuelve. La osezna se corre a (−34.3, 102.3), con su ramo, para dejarle el paso. Al cruzarse con el músico, la abuela lo tapa un instante al ir y otro al volver |
| `silencio` | Siempre | Manos juntas; solo respira |
| `adorna` | 16 s | Sube la punta de la tira, la jala y la amarra. La otra la tiene el cartero en su escalera: es la misma tira (`picadoR`) |
| `baile` | 18 s | La punta de la bota lleva el compás (`pose.bota`). Cuando el osezno voltea a verlo, se queda quieta |
| `farolitos` | Una vuelta de la fila, 59.4 s | Levanta el farolito al pasar cada quien y lo baja después |
| `desfile` | Una vuelta, 36.2 s | Banderita en una mano (`banderitaR`). La otra sube a la frente cuando llega la banda y baja cuando se fue |
| `patria` | 3 s | Ondea la banderita |
| `difuntos` | 24 s | Mira la flor, la acerca y agacha la cabeza. El osezno, a su lado, con su ramo |
| `velitas` | Siempre | La vela a un lado, para que la llama no le tape la cara |
| `boda` | 26 s | Sube las dos manos y los pétalos caen al 18 % de su paso; las baja y vuelven al de siempre (`ATRAS`, en `enseres-ano.js`: cuántos segundos van atrasados) |

### Lo que pesan
**Condición, también en fiesta: 3.6 millones de triángulos y 320 dibujos.** Uno de los diez entra en lugar de un adorno o de una pieza de lejos; no se suma.

Contado con `remendado-peso.mjs` en el código del lote (`f389b6e4`) con los diez ya pasados: 1920 × 1080, sin el dibujo a distancia y con el animal más pesado que la app saca al claro a esa hora. Dibujos · millones de triángulos, **con los tres cambios de abajo**.

| | Sin los diez | Con los diez |
|---|---|---|
| 24 dic, de día | 234 · 3.42 | 250 · 3.58 |
| Nochebuena, la cena | 246 · 3.36 | 258 · 3.51 |
| 31 dic, de día | 231 · 3.42 | 247 · 3.56 |
| 31 dic, a las 12 | 246 · 3.29 | 264 · 3.56 |
| 10 de mayo | 212 · 3.13 | 219 · 3.21 |
| Jueves Santo | 206 · 2.97 | 209 · 3.04 |
| Agosto, de día | 222 · 3.15 | 229 · 3.22 |
| Agosto, de noche | 221 · 3.02 | 226 · 3.10 |
| 7 sep, de noche | 226 · 2.97 | 233 · 3.04 |
| 14 sep, de noche | 225 · 2.99 | 232 · 3.05 |
| 15 sep, el desfile | 233 · 3.46 | 238 · 3.54 |
| 15 sep, en la plaza | 219 · 3.14 | 224 · 3.21 |
| 1 nov | 221 · 3.24 | 224 · 3.26 |
| 2 nov | 225 · 2.98 | 229 · 3.00 |
| La calabiuza | 231 · 3.04 | 231 · 3.04 |
| La boda | 229 · 3.34 | 232 · 3.42 |

Las demás fechas y los ratos de todos los días quedan por debajo de 3.55. **Caben con todo su reparto**: no hizo falta quitar los foquitos, ni al inventor, ni las ruedas del hechicero.

**Sin los tres cambios** pasan siete: 24 dic de día (3.78), 31 dic a las 12 (3.77) y de día (3.76), el 6 de enero (3.69), Nochebuena (3.68), el desfile (3.68) y el 25 de diciembre (3.66).

| Cambio, para el commit 10.9 | Dónde | Cuánto quita |
|---|---|---|
| **Los diez y lo que llevan no se reflejan en el agua.** Hoy sí, dos veces por oso: `sinEspejo(osos.grupo)` corre una sola vez, antes de que lleguen (`F/montar.js`, cerca de la línea 164). Hay que llamarlo también en `llegan`, y al vestir a un vecino para un guion (los del desfile) | `F/montar.js` | De 0.03 a 0.10, según cuántos salgan |
| **El hierro del rey no da sombra mientras se mira la portada**: `enc.children[1].userData.rasa = true`, antes de armar `alFondo`. De cerca la recupera | `F/montar.js` | 0.09, en todas las fotos |
| **El prado del frente tampoco**: `p.castShadow = !AHORRA` | `F/visitas.js: ponLugar` | 0.03, en todas las fotos |

Comparadas las fotos con los tres cambios y sin ellos, de día y de noche, cambian menos de 9 mil puntos de dos millones y a simple vista no se nota. Las recetas exactas están en `remendado-peso.mjs: ALIVIOS`. **Se probó y se descartó** quitar el reflejo de la isla: el faro parece flotar. Si más adelante el mapa engorda, lo siguiente que se quita es, en este orden: los foquitos del que trepa, el inventor y las ruedas del hechicero.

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

Los tiempos de cada vuelta (19 s, 24 s, 40 s…) son una propuesta: aquí solo hay fotos fijas y los clips.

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

# Cómo entra a la app
Es el **PR C del lote 21**, la gente y las fiestas: los pasos 9 y 10 de `LA-MONTANA.md`, §18. Dos cosas ya están decididas: **los diez y las fiestas se piden aparte, cuando toca su turno, y no cuentan en la portada; y el parecido no se toca.**

Lo que cambia en `fuente/` queda dormido en el valle de siempre y en el reino. **La app no se ha tocado**, pero el paso ya está hecho y probado en una copia de la rama del lote (`080854fd`):

```bash
node remendado-a-fuente.mjs <valle3d de la app> <carpeta>      # escribe los archivos nuevos y los que cambian, listos para repasar y copiar
node remendado-puerto.mjs <raíz de una copia> <carpeta nueva>  # los arma en una copia y dice si algo cambió
```

| Qué se probó | Resultado |
|---|---|
| Los osos de hoy: mallas y huesos, quietos, andando y a brincos | Iguales: 62 en el valle y 66 en el reino, todos con 18 huesos |
| Los diez y `disfraz`, bajados aparte, contra el boceto | Idénticos |
| La osezna sentada, con la falda de la app | Medio por ciento de los píxeles: los pliegues los pone ahora `peso.js` |
| El que trepa, de pie después de sentarse | Los pies vuelven a su sitio; en el boceto quedaban algo abiertos |

Los guiones, la ronda de los faroles y el tren en marcha no entran en esa prueba. Si `main` cambió, el primer programa se detiene y dice qué línea no encontró.

## Archivo por archivo
`R/` es `valle3d/fuente/remiendo/`, y `F/`, `valle3d/fuente/`. Desde `R/`, `./x.js` es el del mundo o, si no lo tiene, el común; `../x.js`, el común.

| Del boceto | A dónde va | Qué lleva y qué cambia al pasarlo |
|---|---|---|
| `montes/remendado-gente.js` (77 KB) | `R/gente-diez.js`; al construir conviene un `R/traje-<oficio>-diez.js` por cada uno | Doce moldes: los diez, `rey-trono` y `disfraz`. **No van en `ropa-mundo.js`**, que viaja con el valle: los pone `osos.js: llegan(visten)` cuando el archivo ya bajó |
| `montes/remendado-motor.js` (9 KB) | **Común**: `F/huesos-de-mas.js`, nuevo. Lo piden `F/osos.js` y `F/gestos.js` | El brazo que se estira, la capa y el regazo. Cambian los números de los huesos: abajo |
| `remendado-osos.mjs: OSOS` | **Común**: `F/osos.js` | Opciones nuevas de `base` y `prenda`, todas apagadas si nadie las pide: `careta`, `tapada`, `sinMechones`, `ojos: 'no'`, `traje`, `guante`, `enPalma`, `hierro` (la función que hace esa mano), `placas`, `elastico`, `patas` propias, y las orejas `capucha`, `melena`, `casco` y `no`. También la luz que solo se ve de noche (los ojos del rey) y la suela clara de la osezna |
| `remendado-osos.mjs: GESTOS` | **Común**: `F/gestos.js` | Cinco opciones nuevas de `anima`: `sienta`, `viento`, `alarga`, `voltea` y `vuela`. Las que ya tiene `main` (`enAlto`, `prepara`) se quedan |
| `montes/remendado-cosas.js` (31 KB) | `R/cosas-diez.js` | El trono, el martillo, los círculos, la rasgadura, los setos… Una función por cosa, que piden los guiones con `pieza` y `lleva`. No va en `UTILERIA`: viaja con el archivo aparte |
| (nuevo) | **Común**: `F/aparte.js`; y `R/los-diez.js`, la entrada de lo que viaja aparte | Abajo, «Lo que viaja aparte» |
| `remendado-gestos.mjs` | `R/gestos-fiesta.js`, aparte | Los gestos de las seis, segundo a segundo. `picadoR` y `banderitaR` van en `R/cosas-diez.js`; los pétalos, en `F/enseres-ano.js: ATRAS` |
| `remendado-peso.mjs` | **No pasa** | Pesa cada fecha dentro de una copia de la app; al construir, sirve para comprobar los 3.6 millones |
| `remendado-dia.mjs`: `RATOS`, `EN_DICIEMBRE`, `FIESTAS`, `OTRAS` | `R/guiones-diez.js`, aparte; cuál toca a cada hora, en `R/guiones-mundo.js` | Quién, dónde y hacia dónde mira. Las manos y la pose de cada quien están ahí mismo |
| `remendado-clip.mjs` | `R/oficios-diez.js`, aparte | Las posturas y los tiempos de `faroles`, `hechicero`, `rey`, `tren`, `tormenta` y del brazo que se estira. En el clip son listas por cuadro; en la app, funciones de `t` dentro de `estan` y `mueve` |
| `remendado-osos.mjs: TREN` | **Común**: `F/tren.js` | La chimenea en su propia malla, para poder torcerla. En los demás mapas va siempre derecha |
| `tomas/remendado-monte.json` | `R/monte-diez.js`, aparte | Los dos de la montaña, el taller y la palma, con el molde de `F/reino/gente.js` (`VECINOS`, lejos y cerca) |
| `montes/remiendo-fiestas.js` | `R/engalana.js` | Es el paso 9, de la montaña. De aquí solo toma el calendario |
| `VALLE`, `LUCES`, `BICHOS`, `ESTUDIO`; `remendado-hoja`, `-corre`, `-fino`; la página y sus fotos | **No pasan** | Son para sacar fotos y medir |

## El hueso 17 pasa a 18
- En el boceto `DESDE = 17`: ahí empiezan los huesos de más. En `main` el 17 ya es la falda (`F/osos.js:25`, `FALDA`), que mueve `peso.js`. **`DESDE` pasa a 18.** Los números de 20 a 50 del atributo `hueso` no cambian: son una marca, no un índice.
- El boceto tiene dos huesos para sentarse, el ruedo (17) y el regazo (18). El ruedo **es** la `FALDA` de `main`: solo se agrega el regazo, **colgado de ella y no del cuerpo**. Así, de pie, la falda entera se mece como hoy.
- **Quién lleva regazo lo dice la ficha del mundo**, `mundo.js: SE_SIENTAN`: aquí `['osezna']`; en las demás, `[]`. Tiene que estar desde que se arma el oso, porque la osezna ya está en la plaza cuando llegan los diez. **El renglón va en la ficha de todos los mundos**: sin él, el reino no compila.
- El regazo y los del brazo o la capa no conviven: quien se estira o lleva capa no se sienta con falda.
- **`m.vuelo` ya existe en `main` con otro sentido** (lo ancho del ruedo). El boceto guardaba ahí dos números; ahora usa `m.falda` y `m.vuelo`, como están.
- **`peso.js` escribe la falda al final de cada cuadro**: lo de sentarse se multiplica ahí (`sientaFalda`). Si se pone antes, se pierde.
- **Las patas las pone `peso.js` en cada cuadro.** El boceto las regresaba a cero cuando nadie se sentaba; en `main` eso anularía el paso al andar, y se quitó.
- **La silla del rey**: `rey-trono` queda fuera de `PATAS_CUELGAN` (`F/gestos.js:367`) y lleva su propia línea, solo hacia adelante. Entra en `SENTADOS` al llegar.
- Hoy nadie con falda se sienta en la app: el defecto que se arregló aquí no existe en `main`.

## Lo que viaja aparte
**Decidido**: segundo archivo, después de pintar, y el guion de hoy mientras llega.

`valle-3d-los-diez.js`: **27 KB** comprimido, sin contar los guiones. En el archivo del valle quedan **4 KB**: el motor dormido (3.4) y la puerta (0.7), que los pagan los tres mapas.

- **Sin otra copia de three.** Se compila con todo lo de fuera como `require('./x.js')` y envuelto en una función; `F/aparte.js` le presta lo que pide (`PRESTA`: las clases de three, `util.js`, `materiales.js` y `enseres-ano.js`). Funciona con la seguridad de la app (solo lo de `self`). La función que lo compila está en `remendado-a-fuente.mjs: aparte`; va en `compilar.mjs`, y su lista `presta` se compara con `PRESTA` para que no falte nada. Los guiones pedirán más cosas prestadas: `guiones.js` y `enseres.js`.
- **Se pide así**: `trae('los-diez').then((m) => llegan(m.visten))`, una sola vez. Si falla, se queda el guion de hoy y se intenta en el siguiente cambio de turno.
- **Cuándo**: con el valle ya pintado y asentado, si `ratoMundo` da algo para esta media hora o para la que sigue. Nunca antes del primer cuadro.
- **Mientras no llega, manda lo de hoy.** `loSuyo` solo usa el rato si `hay('los-diez')`. Al llegar se vuelve a mirar, y los diez entran como en cualquier cambio de turno: caminando.
- **Las fiestas**, igual, en `valle-3d-las-fiestas.js`. Ese archivo no está probado, y va a pedir más cosas prestadas.
- **En las herramientas y las pruebas** no hay a quién pedírselo: `mundos.mjs` cambia `aparte.js` por uno que ya lo trae, como hace con `cocido.js`.
- El CI, que compara lo compilado con su fuente, tiene que mirar también estos dos archivos.

## Cómo entra cada rato
**Nada de `app/static` decide los ratos: los decide el mundo**, con el turno, la hora y la fecha que ya le llegan. Así ningún otro mapa se entera.

1. Un módulo común nuevo, `F/guiones-mundo.js`, vacío, con el mismo trato que `ropa-mundo.js`:

```js
/** (…) Los ratos que solo existen en un mundo. En el valle de siempre, ninguno. */
export const ratoMundo = (_d) => '';
/** Para las herramientas y las pruebas: cada rato, con su propio nombre de turno. */
export const MOMENTO_MUNDO = {};
```

2. El de este mundo, `R/guiones-mundo.js`:

```js
const DE_DIARIO = new Set(['alba', 'amanece', 'manana', 'mananaLibre', 'tortillas', 'salida', 'siesta', 'tarde', 'vuelta', 'pupusas', 'fresca', 'tp-lluvia']);
const MANDAN = new Set(['pupusas', 'tp-lluvia']); // hoy también le ganan al ánimo del precio
export function ratoMundo({ turno = '', hora: h = 12, hoy = '2026-12-24', animo = '', escuela = true, navidad = false, gala = '' }) {
  if (MOMENTO_MUNDO[turno]) return turno;                       // lo pide una herramienta por su nombre
  if (gala === 'calla' || gala === 'difuntos') return '';         // Jueves y Viernes Santo, 1 y 2 de noviembre: ese día, lo de hoy
  if (!DE_DIARIO.has(turno) || (animo && !MANDAN.has(turno))) return '';
  const dia = new Date(`${hoy}T12:00:00Z`).getUTCDay();
  switch (turno) {
    case 'alba': case 'amanece': return 'primercafe';
    case 'manana': return h < 9 ? '' : h < 10.5 ? 'ciencias' : 'travesura';
    case 'mananaLibre': return h < 10.5 ? '' : 'travesura';
    case 'tortillas': case 'salida': return escuela ? 'paso' : '';
    case 'tarde': return dia === 0 ? '' : dia === 6 ? 'poda' : 'torres';
    case 'vuelta': return h < 17 ? 'trono' : h < 17.5 || navidad ? 'rasgadura' : 'faroles';
    case 'pupusas': return h < 18 && dia !== 0 ? 'faroles' : 'martillo';
    case 'tp-lluvia': return 'trueno';
    default: return turno;                                      // siesta y fresca: el guion de hoy, con uno o dos más
  }
}
```

3. En `F/montar.js:360`, `loSuyo` pregunta primero: `d.meta ? 'meta' : (hay('los-diez') && ratoMundo(d)) || (…lo de hoy…)`. Una fiesta, una visita o una fecha llegan con otro nombre de turno, así que ganan solas.
4. En `F/momentos.js` hace falta una función que agregue guiones **después** de armado: `suma(guiones, invitan)`, con `Object.assign(GUION, guiones({ pieza, lleva, cosas, de, GUION, … }))` y los invitados en `INVITA` (línea 141). La llama el valle cuando llegan los diez. `GUION` va adentro para que `siesta`, `fresca` y las fiestas **sumen** a lo de hoy en vez de copiarlo.
5. `ratoMundo` está probado contra `cielo.js` y `fechas-3d.js` de `main` con `remendado-turnos.mjs`, que lo lee de esta ficha: 396 días, ninguno con un cambio a deshora ni con alguien que falte tres ratos seguidos.
6. `TURNOS` (`F/montar.js:88`) suma `MOMENTO_MUNDO`. Con eso `caras.mjs`, `hojas.mjs`, `movimiento.mjs` y `tests/valle_3d.mjs` los encuentran.
7. `app/static/dia-3d.js`, en lo que devuelve `diaDelValle`: una línea más, `escuela: C.escuela(f)`. Es lo único que falta para saber si hay `paso`.
8. `app/static/viaje.js` (líneas 26 y 57) pregunta sin decir la fecha ni la hora: `plaza(momentoEn(…), navidad)`. Pasa a `plaza(momentoEn(…), navidad, { hoy: f, hora: h, escuela })`, y `momentoDe` de `F/montar.js:1610` los recibe.

**Tres nombres ya están ocupados.** `cafe` es el café del cerro, `cartas` es el correo del 9 de octubre y `lluvia` es la de hoy. Los de aquí entran como **`primercafe`**, **`torres`** y **`trueno`**. `siesta` y `fresca` conservan el suyo.

**La hora.** El valle se vuelve a mirar cuando cambia el turno y cada media hora (`dia-3d.js: CAMBIAN`). Por eso todos los límites caen en punto o a la media. Un rato que empiece a las 18:15 no se vería hasta las 18:30.

**Diciembre.** Los sitios de `EN_DICIEMBRE` van en el `aparta` de cada guion, solo si `navidad`. El cartero en `rasgadura` va en `fuera`. Como ese mes el rato llega a las 17:45 y pisa la ronda del farolero, `rasgadura` se suma a `EN_GRANDE` (`F/montar.js:348`): los faroles se prenden sin ronda.

## Los nombres nuevos se apuntan también aquí
Son `primercafe`, `ciencias`, `travesura`, `paso`, `torres`, `poda`, `trono`, `rasgadura`, `faroles`, `martillo` y `trueno`.

| Dónde | Para qué | Si se olvida |
|---|---|---|
| `app/static/dia-3d.js: MOMENTOS` | El título y la frase de la tarjeta de la plaza | La tarjeta dice «La plaza», y el viaje en el tiempo no los enseña |
| `app/static/escenas-sonoras.js` | `martillo` va en `CON_MUSICA` y en `CON_FUEGO` (1), como `pupusas`. `trono` y `trueno`, en ninguna | Suena algo que no se ve, o al revés |
| `app/static/rockola.js: DE_DIARIO` | Todos | La rockola dice que la plaza está ocupada |
| `F/vecindad.js: CORRIENTE` | `primercafe`, `ciencias`, `travesura` y `torres`, donde cabe un vecino de visita | Nadie de la calle nueva se asoma en todo el día |
| `F/guiones.js: COMPARTE` | `primercafe: 'gallo'`; `martillo` y `torres: 'zanates'` | El animal que da la hora no baja |
| `F/vida.js: NOMBRE` | El nombre de cada uno al tocarlo, por su oficio: «El rey de la máscara», «El inventor»… | Sale la clave |
| `app/static/semana-3d.js: CUENTA` | Opcional: «el rey aceptó una flor» | |
| `docs/valle-3d-guiones.md` | Su ficha: se copia «Rato por rato» | |

## Los faroles, el tren y los efectos
- **La ronda** (`F/luces.js: RONDA`) va de derecha a izquierda y el farolero hace las seis lámparas. En `faroles` hace solo las dos últimas de la lista (5 y 4), y las otras cuatro (3, 2, 1 y 0) las prende el del visor con el rayo. Hace falta un dato más en `faroles.mueve`, por ejemplo `hasta`, y que el guion avise cuándo prende cada una. Si la hora se elige a mano o la app se abre tarde, están todas prendidas, como hoy.
- **El tren**: el de la armadura sale en la primera vuelta después de las 6:30. Se cuenta por la vuelta, no por la hora, para que todos vean la misma.
- **Con «esenciales»**: sin círculos, rasgadura, rayos ni destellos; los gestos sí. **Con «ninguno»**: cada quien quieto en su sitio, el trono puesto, la rasgadura cerrada y el que trepa colgado sin mecerse.
- **El hechicero, el de la armadura y el que trepa no caminan al entrar**: van en `suyo`, con su propia llegada desde fuera del cuadro o por el hilo. `sal` y `estorbos` no los cuentan.
- **El rey** camina como `rey` y se sienta como `rey-trono`. **`F/osos.js: cambia` no sirve para eso**: cambia la piel y deja los huesos, y los de quien va sentado están en otro sitio. Son dos osos que se relevan frente al trono. Propuesta, sin probar: llega, da la espalda al asiento, y en ese cuadro sale `rey-trono`, 9 medidas de oso más arriba, y baja en medio segundo. Se mira en una tira de cuadros.

## El peso
**Decidido (26 dic 2026): los diez van en un segundo archivo que se pide después de pintar, con el guion de hoy mientras llega.** La portada solo carga 4 KB más. No baja el total del día: los diez salen casi a toda hora, así que se descargan un poco después. Los triángulos de cada fecha están arriba («Lo que pesan»): todas caben en 3.6 millones con los tres cambios.

De lejos falta lo que ya se dijo: los círculos con un solo aro y sin chispas en el teléfono.

## Las pruebas
**Una nueva, `tests/los_diez.mjs`**, que solo hace cuentas. Su semilla es `remendado-turnos.mjs`, que ya hace la 2 y la mitad de la 3. Se apunta en `CALCULOS` de `tests/expediciones.mjs`. Recorre 2027 y diciembre de 2026, cada media hora, con `MUNDO=remiendo`:
1. En un día corriente nunca hay más osos que hoy en la plaza, y salen los momentos de las tablas de arriba.
2. Ninguno de los ocho falta más de dos ratos seguidos.
3. En cada fecha de `fechas-3d.js` y en cada fiesta de `cielo.js` gana el momento de hoy.
4. Jueves y Viernes Santo y difuntos: nadie toca, nadie vuela y no hay círculos.
5. Ninguno lleva dos cosas en la cabeza.
6. Nadie de los diez queda a menos de 3 m del centro de la fuente (−45.6, 104.2), salvo quien va por el aire.
7. Fuera de `siesta` y `fresca`, ningún nombre nuevo pisa uno de `GUION`.
8. En el valle y en el reino `ratoMundo` da siempre `''`, y todos los osos siguen con 18 huesos.
9. Si `valle-3d-los-diez.js` no baja, se ve el guion de hoy y la consola queda limpia. Esta va con navegador.
10. `PRESTA` tiene todo lo que piden los archivos aparte.

**Las de hoy, con `MUNDO=remiendo`**: `valle_3d`, `como_se_mueven`, `nada_flota`, `un_dibujo` (con `PESA=1`), `tele_3d`, `pelicula_3d` y `la_foto_fija`. Sin `MUNDO` y con `MUNDO=reino`, las mismas: ahí nada debe cambiar.

**Las herramientas**, por cada momento nuevo: `caras.mjs --todo`, y otra vez con `--visita costura`; `movimiento.mjs --fino`, `--seguidos` de un rato al siguiente, `--reales 1/4` y `--talla` con los oseznos crecidos; `hojas.mjs`, para mirarlo por seis lados.

## En qué orden van los commits
Cada uno deja las pruebas en verde. Ninguno se ve sin `?mundo=remiendo`.

| Commit | Qué lleva | Cómo se sabe que está |
|---|---|---|
| **9. Las fiestas** | `R/engalana.js`: el hilo y la figura, en las ocho fiestas | Las cuentas de `LA-MONTANA.md`. **La gente de las fiestas va después**: los diez todavía no existen |
| **10.1 El motor** | `F/huesos-de-mas.js`, las opciones de `osos.js`, `gestos.js` y `peso.js`, y `SE_SIENTAN` en cada ficha | `remendado-puerto.mjs`: los osos de hoy, todos iguales. `como_se_mueven` y `un_dibujo` |
| **10.2 La puerta** | `F/aparte.js`, `osos.js: llegan`, y lo suyo en `compilar.mjs`, `mundos.mjs` y el CI. Puede ir antes del paso 9, que también la usa | Con un archivo de prueba: baja, falla bien y no pesa en la portada |
| **10.3 Los diez y sus cosas** | `R/gente-diez.js`, `R/cosas-diez.js`, `R/oficios-diez.js`. Un commit por cada tres o cuatro trajes | `remendado-puerto.mjs`: cada uno, idéntico al boceto. `hojas.mjs`, por seis lados |
| **10.4 El gancho** | `F/guiones-mundo.js`, `loSuyo`, `momentos.js: suma`, `viaje.js`, `escuela` y las listas de nombres. Todavía sin ratos | `tests/los_diez.mjs`, puntos 3, 7 y 8 |
| **10.5 La mañana** | `primercafe`, `ciencias`, `travesura`, `paso` | `caras.mjs --todo` y `movimiento.mjs --fino` de los cuatro |
| **10.6 La tarde** | `siesta`, `torres`, `poda`, `trono`, `rasgadura` | Lo mismo, y el rey al sentarse |
| **10.7 La noche y la lluvia** | `faroles` con la ronda repartida, `martillo`, `fresca`, `trueno` | Lo mismo, y la ronda del farolero intacta en los otros mapas |
| **10.8 El tren y la montaña** | La chimenea en `tren.js`; `R/monte-diez.js`, con el taller y la palma | «Tú» pasa por el camino sin toparse con ellos (`la_subida`) |
| **10.9 Diciembre y las fiestas** | Los `aparta` del portal, y la gente de cada fecha con su gesto, y los tres cambios de peso | `tests/los_diez.mjs` entera; ninguna fecha pasa de 3.6 millones; las cuatro fotos de Navidad y fin de año, repetidas; un día y una noche de las demás |
| **10.10 El peso y los papeles** | Lo de lejos, «esenciales» y «ninguno», la ficha en `docs/valle-3d-guiones.md` y su documento de campamento | `un_dibujo` con `PESA=1`, Lighthouse y la portada con 4 KB más |

El 10.4 puede ir antes del 10.3 si conviene repartir el trabajo. Lo demás va en ese orden.

## Sin comprobar
- Los cuadros por segundo, el iPhone y la tele: aquí no hay tarjeta gráfica.
- **Los cambios de un rato al otro**: quién se cruza con quién al irse, y el rey al sentarse. Necesitan el motor de la app.
- Los gestos de las fechas sin foto, el sitio del de las garras en la biblioteca y los brazos del inventor el 6 de enero y el 1 de octubre.
- Se ha ejecutado el motor, los trajes, las cosas, la puerta y `ratoMundo`. **Los guiones dentro de `momentos.js`, `viaje.js`, la ronda repartida, el relevo del rey y el archivo de las fiestas están leídos contra el código, no probados.**
