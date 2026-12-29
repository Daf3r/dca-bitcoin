# 871 · Lo que se baja después de abrir

El archivo del valle lo baja todo el mundo al abrir. Lo que solo se usa en un momento va en su propio archivo y se pide cuando hace falta (`mundos.mjs: APARTE`, [665](665-los-diez-llegan-despues.md)). El aspecto y los movimientos no cambian.

## Las tomas del vuelo de la compra
`vuelo-plano.js` es la lista de los sitios desde donde la tele mira a «Tú» cuando entra una compra. Solo la usa el modo TV.

- **Se pide en cuanto se entra a la tele**, no cuando llega la compra: el primer vuelo la encuentra puesta.
- **Si no ha llegado, no se vuela**: `tele.lista` dice que no, y la compra sale en el letrero del prado, como cuando acaba de haber otro vuelo. La cámara no espera ni da un tirón.
- **Si la descarga falla**, se vuelve a pedir cada medio minuto mientras la tele siga abierta.

| Comprimido | Antes | Después |
|---|---|---|
| Lo que baja todo el mundo | 803.9 KB | 801.4 KB |
| Lo propio del reino | 166.9 KB | 163.9 KB |
| Lo propio del remendado | 118.2 KB | 115.7 KB |

Lo prueba `tests/lo_de_despues.mjs`: la primera descarga se corta, la compra no vuela y la tele sigue, y con la segunda ya vuela.
