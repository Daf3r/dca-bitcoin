# 871 · Lo que se baja después de abrir

El archivo del valle lo baja todo el mundo al abrir. Lo que solo se usa en un momento va en su propio archivo y se pide cuando hace falta (`mundos.mjs: APARTE`, [665](665-los-diez-llegan-despues.md)). El aspecto y los movimientos no cambian.

## Las tomas del vuelo de la compra
`vuelo-plano.js` es la lista de los sitios desde donde la tele mira a «Tú» cuando entra una compra. Solo la usa el modo TV.

- **Se pide en cuanto se entra a la tele**, no cuando llega la compra: el primer vuelo la encuentra puesta.
- **Si no ha llegado, no se vuela**: `tele.lista` dice que no, y la compra sale en el letrero del prado, como cuando acaba de haber otro vuelo. La cámara no espera ni da un tirón.
- **Si la descarga falla**, se vuelve a pedir cada medio minuto mientras la tele siga abierta.

## La cueva de los cristales
`cueva.js` es la escena de adentro; `gruta.js` es la puerta, lo único que conoce el valle ([552](552-la-cueva-de-los-cristales.md)).

- **Se pide al ir para allá**, mientras la cámara llega a la cascada. Hasta que llega, uno ve el agua de frente; con la conexión de todos los días no se nota.
- **Si la descarga falla**, lo intenta cuatro veces más, cada cuatro segundos; el recorrido sigue y volver a la cueva la vuelve a pedir.

## Cuánto baja
| Comprimido | Antes | Con las tomas aparte | Y con la cueva aparte |
|---|---|---|---|
| Lo que baja todo el mundo | 803.9 KB | 801.4 KB | 794.5 KB |
| Lo propio del reino | 166.9 KB | 163.9 KB | 162.3 KB |
| Lo propio del remendado | 118.2 KB | 115.7 KB | 114.1 KB |

Lo prueba `tests/lo_de_despues.mjs`: la primera descarga se corta y la tele y el recorrido siguen; con la segunda, la compra vuela y se entra a la cueva. Al abrir no se baja ninguna de las dos.

## La espalda de la maqueta
El bosque de atrás y, en el reino, lo que se ve de la montaña por ese lado (`espalda.js`). Aquí se había dejado donde estaba para que no se viera llegar al girar; con el [874](874-el-paisaje-del-reino.md) va aparte sin ese problema: la maqueta lo espera antes de armarse y de enseñarse. Si en tres segundos no llegó, sale sin ese bosque.
