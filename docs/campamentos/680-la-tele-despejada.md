# 680 · La tele, despejada

El dueño sentía la tele muy llena: doce cosas a la vez, el precio y la hora en dos sitios cada uno. El 26 dic 2026 aprobó la versión del letrero, con el [vuelo de la compra](681-el-vuelo-de-la-compra.md). Ese mismo día vio cómo quedó («se ve más limpia»): **el letrero con el vuelo está decidido y no se vuelve a preguntar.** **En el cielo queda solo el saldo; lo demás lo dice un letrero plantado en el prado.** La portada, el Modo ambiental y las visitas no cambian.

![El valle, de día](../pulido-visual/680/valle-dia.webp)
![El reino, de noche](../pulido-visual/680/reino-noche.webp)

## El letrero
- Arriba, la hora y el precio. Abajo, una tabla larga que se da la vuelta para decir lo que toca. Del poste cuelga un farolito que se enciende con los del pueblo.
- Mide un quinto del ancho y tiene la altura de un oso. La cámara de la tele mira 82 puntos más abajo que la portada, y así el letrero queda por encima del 5 % que recortan muchas teles. Desde el [710](710-la-tele-de-mas-lejos.md) también mira de más lejos, que se comía el cielo de la cumbre.
- **Tiene tres claros en el prado** (`letrero-tele.js: CLAROS`), y no le tapa medio cuerpo a nadie: al del globo de diciembre se le ve entero, con prado de por medio. Cuál toca en cada fiesta, en [684](684-el-letrero-en-las-fiestas.md).
- Al entrar brota del prado, y al salir se hunde.
- **Nada se lee dos veces.** Mientras el valle en 3D se arma, la hora, el precio y el turno van bajo el saldo; cuando está, primero se van esos renglones y después brota el letrero. En un aparato lento salían a la vez durante varios segundos.
- **Una piel por mapa** (`piel-letrero.js`): madera, zunchos y tejas en el valle; sillares, azul y oro en el reino; piedra y madera cosidas en el mundo remendado. [685](685-el-letrero-en-cada-mapa.md)

## Qué se turna
Sale del reloj: a la misma hora, todas las teles dicen lo mismo. Cada minuto son tres turnos de 20 segundos:

| Turno | Qué dice |
|---|---|
| Primero | «hoy valen $413.37» |
| Segundo, uno por minuto | la compra, lo que falta, el resultado (sin color), el bloque y la fecha |
| Tercero, uno por minuto | el cambio desde ayer, cuándo llegó el bloque, el día y el monto de la última compra, entre cuánto y cuánto ha andado el precio, los bloques de la última hora, el resultado en porcentaje, el ajuste y el halving, y el nombre de la montaña |

- **Lo que no se sabe no tiene turno** y la tabla nunca queda en blanco: con el libro vacío dice «todavía no hay compras»; sin precio, «el precio no ha llegado»; con un precio viejo, de qué hora es; con el nodo caído, «sin conexión».
- Al decir lo que falta se encienden en la montaña el rótulo de la cumbre y «Vamos aquí».
- En una tabla caben unas veinte letras. Desde diez cifras se quita el «para 1 BTC», y el resultado va sin centavos desde 100,000 dólares.

## Que no se marque la pantalla
Una tele que pasa el día encendida se quema donde la letra no se mueve. **La hora y el precio se cambian de lado cada hora, y las letras se corren unos 4 puntos cada diez minutos**, con un fundido corto. El saldo ya se corría.

## Si el letrero no cabe
En una pantalla de pie o en el teléfono, la hora, el precio y el turno van en dos renglones bajo el saldo. Sin 3D, el letrero es [su foto](686-el-letrero-sin-3d.md). En el paseo de la cámara el letrero queda atrás y vuelven la hora y el precio, en la placa del saldo.

## Lo que pesa
Medido con `node valle3d/peso-mundo.mjs`, a 1920 × 1080 y sin tarjeta gráfica.

| | Portada | La tele | Con «Tú», al llegar |
|---|---|---|---|
| El valle, un día corriente | 238 llamadas, 3.36 M de triángulos | 251 y 3.38 M | 171 y 2.61 M |
| El reino, un día corriente | 229 y 3.44 M | 242 y 3.45 M | 178 y 2.94 M |
| El valle, lo más lleno (Nochebuena) | 271 y 4.45 M | 285 y 4.46 M | 200 y 3.78 M |
| El reino, lo más lleno (Nochebuena) | 266 y 4.49 M | 280 y 4.51 M | 211 y 4.08 M |

Con los tres hermanos saludando, la toma más abierta de cinco medidas pide 223 llamadas y 2.77 M de triángulos; la portada, en ese mismo rato, 286 y 3.35 M.

El primer letrero llevaba 28 mil triángulos, casi todos en el pasto del pie y en las tejas; ahora son 6 mil.

## Dónde está
`app/static/tv-datos.js` (qué se dice, cuentas puras), `tv-letrero.js` (dónde y cuándo) y `valle3d/fuente/letrero-tele.js` (la pieza). El valle solo lo arma al entrar en la tele. Su farolito es la lámpara 14, que alumbra el prado solo ahí (`materiales.js: uTele`). El farolero, que sube justo por ese claro de 17:30 a 18:15, en la tele pasa por su izquierda (`luces.js: EN_LA_TELE`).

## Lo que se quitó, y sus pruebas
Las cinco tarjetas (el último movimiento, el reloj, la traza del precio, la red y la fiesta), con el código que les buscaba sitio, la vía de los bloques y sus estampas. `tv.js` pasó de 1300 a 730 líneas. Todo lo que decían está en los turnos.

- `tests/tele_leida.mjs: sinTapar` es la medida de ahora: el saldo, los dos renglones y cada turno contra el camino, «Tú», los rótulos, los botones y los bordes. La usan `test_ui` (15B, 21B, 25, 43, 60, 89 y D), `la_foto_fija` y `tele_despejada`.
- `tests/tele_despejada.mjs` ocupa el lugar de `dieciseis_anden`, `dieciseis_correo` y `dieciseis_sala`, que solo miraban las tarjetas: trece tamaños, de 320 × 568 a 3840 × 2160, con todos los turnos y el saldo en las esquinas de su recorrido.
- `tests/vuelo_tele.mjs` comprueba con rayos que detrás del saldo solo hay cielo, con sus 8 px y corrido adonde se corre, en cinco formas de pantalla y en los tres mapas.
- `tests/tele_3d.mjs` comprueba el letrero, el paseo y la vuelta con el valle montado. De las tres teles que mira, solo la más pequeña se pinta de verdad; en las otras corre todo menos el pincel. Aquí baja a minuto y medio, y a menos de dos en el reino.
- Los tres hermanos (670 a 685) andan también en la tele. Medido cada dos minutos en cinco días de fechas distintas: el letrero no le tapa el cuerpo a ninguno, ni en el valle ni en el reino.
