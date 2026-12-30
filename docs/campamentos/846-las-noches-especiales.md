# 846 · Las noches especiales

Lote 31, grupo C, punto 10. Tres noches que solo hay en la montaña tortuga y que salen de la luna. Lámina 24 en `docs/pulido-visual/mapa-tortuga/mas-pro/`.

## Cuáles y cuándo (`noches.js`)
| Noche | Cuándo | Qué se ve |
|---|---|---|
| Sin luna | Luna nueva y las noches de al lado, unas cuarenta al año, si no llueve | El mar brilla: la orilla, las olas, la estela de las que nadan |
| Luna llena | Esa noche y la de al lado, veinticuatro al año, a las 7:45, 9:45, 11:45 y 3:45 | Se abre el nido de adelante y bajan sesenta tortuguitas al mar |

La luna es la misma que se ve en el cielo. No se guarda nada y todos los aparatos ven lo mismo. La semana del circo no nacen: la carpa queda encima del nido.

## El mar encendido (`mar-vivo.js`)
Es la luz de unas algas que se prenden cuando el agua se mueve. Por eso no brilla todo: se enciende donde algo la toca.
- **La orilla**: el filo de la ola que rompe, por adelante, por atrás y contra el cuerpo de Marea.
- **Mar abierto**: manchas que se mueven y las crestas.
- **Las que nadan**: Fluffy y las que anidan llevan el borde, la estela y los brazos encendidos, y un halo cuando van por debajo (`cria-agua.js`). Nunca encima del caparazón.
- **La playa de atrás**: la ola se prende por dentro y deja chispas en la arena mojada (`mar-de-atras.js`).

El camino de la luna se apaga esas noches: el filo de luna que queda le ganaba al brillo. Con lluvia no hay.

## Las tortuguitas (`bajan-crias.js`)
La arena se levanta, asoma una cabeza, saca las aletas y ve para los lados hasta que encuentra el mar. Primero unas pocas, luego muchas de un tirón, al final las que se atrasaron. Dura casi seis minutos y hay hasta veintitrés a la vista.
- **Ninguna encima de otra**: cada una trae su hora y su camino en `TABLA`, y nunca pasan a menos de un metro. Si cambias el camino, el paso o cuántas son, saca otra tabla con `node valle3d/carriles-crias.mjs`.
- **La aleta apoyada no resbala**: la remada sale de los metros andados. En el agua las dos van juntas y agarran vuelo.
- **Dejan su rastro**, dos hileras de comitas que se borran al final.
- **Con la playa libre**: a esas horas no anida ninguna grande ni pasa ningún oso por su camino.

Es la misma malla de las seis que cruzan la playa de día (`vida-playa.js: hermanitas`): sesenta son 83 000 triángulos y cuatro dibujos.

## Para la tele
Las horas, los letreros y las tomas están en `docs/pulido-visual/mapa-tortuga/para-la-tele/noches-tele.js`.

## Qué se midió
`tests/noches_de_la_tortuga.mjs`: las noches caen con las lunas de 2027 y nunca en otra; ninguna visita de las que anidan se cruza con las tortuguitas; las sesenta llegan al mar, sin brincos y a más de 95 cm una de otra.
