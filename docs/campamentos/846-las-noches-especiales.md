# 846 · Las noches especiales

Lote 31, grupo C, punto 10. Tres noches que solo hay en la montaña tortuga y que salen de la luna. Láminas 24 y 26 en `docs/pulido-visual/mapa-tortuga/mas-pro/`.

## Cuáles y cuándo (`noches.js`)
| Noche | Cuándo | Qué se ve |
|---|---|---|
| Sin luna | Luna nueva y las noches de al lado, unas cuarenta al año, si no llueve | El mar brilla: la orilla, las olas, la estela de las que nadan |
| Luna llena | Esa noche y la de al lado, veinticuatro al año, a las 7:45, 9:45, 11:45 y 3:45 | Se abre el nido de adelante y bajan sesenta tortuguitas al mar |
| La arribada | Cuarto menguante de agosto, septiembre y octubre, dos noches cada mes, de 8 a 11 y de 2:30 a 4:30 | Muchas golfinas suben a la vez a poner sus huevos |

La luna es la misma que se ve en el cielo. No se guarda nada y todos los aparatos ven lo mismo. La semana del circo no nacen: la carpa queda encima del nido.

## El mar encendido (`mar-vivo.js`)
Es la luz de unas algas que se prenden cuando el agua se mueve. Por eso no brilla todo: se enciende donde algo la toca.
- **La orilla**: el filo de la ola que rompe, por adelante, por atrás y contra el cuerpo de Marea; y desde lejos, la costa y el pie de la isla del faro.
- **La bahía**: tres o cuatro olas entran prendidas, una detrás de otra, con un velo que se va borrando.
- **Las que nadan**: Fluffy y las que anidan llevan el borde, la estela y los brazos encendidos, y un halo cuando van por debajo (`cria-agua.js`). Nunca encima del caparazón.
- **La playa de atrás**: la ola se prende por dentro y deja chispas en la arena mojada (`mar-de-atras.js`).

**Se tiene que notar desde la tele**, que es la vista de todo el día. Desde ahí un metro de mar no llega a un punto de la pantalla: por eso cada luz se ensancha con la distancia y el mar se oscurece esas noches. Subirle solo la fuerza no servía.

El camino de la luna se apaga del todo: el filo de luna que queda le ganaba al brillo. Con lluvia no hay.

## Las tortuguitas (`bajan-crias.js`)
La arena se levanta, asoma una cabeza, saca las aletas y ve para los lados hasta que encuentra el mar. Primero unas pocas, luego muchas de un tirón, al final las que se atrasaron. Dura casi seis minutos y hay hasta veintitrés a la vista.
- **Ninguna encima de otra**: cada una trae su hora y su camino en `TABLA`, y nunca pasan a menos de un metro. Si cambias el camino, el paso o cuántas son, saca otra tabla con `node valle3d/carriles-crias.mjs`.
- **La aleta apoyada no resbala**: la remada sale de los metros andados. En el agua las dos van juntas y agarran vuelo; ella se hunde hasta el borde del caparazón, con su anillo de agua (`sombritas`).
- **Dejan su rastro**, dos hileras de comitas que se borran al final.
- **Con la playa libre**: a esas horas no anida ninguna grande ni pasa ningún oso por su camino.

Es la misma malla de las seis que cruzan la playa de día (`vida-playa.js: hermanitas`): sesenta son 83 000 triángulos y cuatro dibujos.

## La arribada (`arribada.js`)
Veinte carriles, y por cada uno sube una golfina cada diez minutos: hay de ocho a veinte a la vez. Cada una hace lo mismo que Lola, con sus mismas cuentas (`anidan.js: sePone`): sube, hace su cama, abre el hoyo, pone, lo tapa y se va. Lola viene entre ellas, y responde si la tocas.
- **Ninguna toca a otra** ni a una mata, una piedra o la lancha. Los carriles y sus salidas están en `CARRILES`; si cambias la playa o su paso, saca otros con `node valle3d/carriles-arribada.mjs`.
- **Son un poco más chicas que Lola**, tres cuartos, para que quepan. Van con menos triángulos (`simplifica`) y en una sola malla: cada una trae su postura en sus atributos (`piel-de-tortuga.js: pielDeMuchas`). Al que quita triángulos se le enseña la cabeza más grande de lo que es, y así le cuida la cara.
- **De lejos les da más la luna**: la arena es de su mismo tono y desde la tele se perdían.
- **Sus huellas** son dos hileras de comas, una y después la otra, con su montoncito de arena detrás. Se borran antes de que suba la siguiente.
- **Esas noches no anida otra especie adelante**, de las ocho en adelante. En las fiestas de agosto y el 14 y el 15 de septiembre no hay arribada.

En la vida real, en El Salvador las golfinas anidan casi siempre solas; las arribadas grandes son de Costa Rica, Nicaragua y México. Aquí es un regalo de este mapa: si se escribe un texto sobre ella, que no diga que pasa en las playas del país.

## Para la tele
Las horas, los letreros y las tomas están en `docs/pulido-visual/mapa-tortuga/para-la-tele/noches-tele.js`.

## Qué se midió
`tests/noches_de_la_tortuga.mjs`: las noches caen con las lunas de 2027 y nunca en otra; ninguna visita de las que anidan se cruza con las tortuguitas; las sesenta llegan al mar, sin brincos y a más de 95 cm una de otra. En la arribada, ninguna golfina toca a otra en toda la noche, ninguna brinca, la cría no pasa por ahí y al terminar no queda nadie.

Con todo a la vista a la vez, la noche de las tortuguitas pesa 3.18 M de triángulos y la de la arribada 3.55 M; el tope es 3.6 M.

## Ojo con los sombreadores
Al compilar para la app se acortan los textos de los sombreadores. Un `.replace()` sobre uno de ellos funciona en las fotos y falla en la app: la primera arribada salió ahí sin tortugas, solo con sus huellas. Lo que cambia entre dos versiones va como parámetro.
