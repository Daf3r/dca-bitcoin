# 555 · La montaña que sigue

Idea 56 de las cien. Desde la cumbre se ve otra montaña, más alta, al otro lado del lago. **Hecho: lo que se ve.** El viaje en tren y el valle nuevo quedan **diseñados, no construidos**: son un lote entero y piden tres decisiones del dueño (al final).

## Lo que se ve ya
- Sentado con los tres ([553](553-la-vista-desde-la-cumbre.md)), enfrente: casi cuatro veces más alta que esta, con su nieve y su camino, **que todavía no tiene ni un farol**.
- **Las nubes la tapan y se abren conforme se sube.** Con «Tú» al pie solo se ve la falda; a media montaña asoma la punta; cerca de la cumbre queda casi libre. No dice nada que no diga ya «Tú» en el sendero.
- **El día que se llega a una cumbre las nubes se abren del todo**, y el cartel lo cuenta. El botón de la cumbre dice «Ver la que sigue». La regla sale de las compras (`paisaje-3d.js: cumbres`), no se guarda nada.
- A sus pies hay un apeadero. Cada dos minutos y medio llega un tren por la orilla, espera y se devuelve; de noche es una fila de ventanitas.
- Solo se ve desde arriba. Desde el paseo de la orilla, la portada y las demás vistas no se dibuja, así que no tapa nada ni pesa.

`siguiente.js` hace la montaña, las nubes, la vía y el tren; `otra-orilla.js` la pone en su sitio. Para que cupiera, la vista mira un poco más alto y más abierto, y el volcán de dos picos se corrió a la derecha. En el teléfono la punta queda justo debajo del cartel. La vista queda en 256 llamadas en la computadora y 240 en el teléfono (antes, 238 y 231; tope, 320).

De paso: con nueve lugares, la barra del recorrido se encimaba en el teléfono acostado. Ahora caben, y en los más angostos queda solo el nombre del elegido.

## El valle nuevo (diseño)

### Qué pasa hoy al llegar
La montaña llega siempre a la siguiente potencia de 10. Con 1.2M, la cumbre es 10M. Al cruzarla hay fiesta y **la misma montaña se rehace**: la cumbre pasa a ser 100M y «Tú», que acababa de llegar arriba, aparece de golpe a media ladera. Eso es lo que la idea arregla: llegar tiene que sentirse como llegar.

### Qué pasaría
| Cuándo | Qué se ve |
|---|---|
| El día que se llega | La montaña no se rehace. «Tú» se queda en la cumbre con los tres, hay fiesta y las nubes están abiertas |
| A la mañana siguiente | El tren espera en el viaducto. Al abrir la app, una sola vez, el viaje: sube «Tú», el túnel, el lago y el apeadero de la otra orilla. Doce segundos, y se salta con un toque |
| Desde ese día | El valle nuevo, con «Tú» al pie. Desde su cumbre se ve enfrente **la montaña anterior, con todos sus faroles encendidos** |

### Qué cambia y qué se conserva
| Se queda en el valle anterior | Viaja con la familia |
|---|---|
| Los faroles de esas semanas, sus banderas y sus paradas ya alcanzadas | Todas las cifras, las compras y la Historia: nada se recalcula |
| La luz de sus ventanas y el pueblo de siempre, para visitarlo | Los cristales de la cueva, los recuerdos de la casa, las cartas y los ositos de cada quien |

- **Se visita desde el «Tren» del recorrido**: «Volver al valle anterior». Es la misma escena con otros datos (`otroDia` ya lo hace para «El mismo lugar»), así que nunca hay dos valles vivos.
- **No se guarda nada nuevo.** En qué valle se está sale de las compras: la última cumbre cruzada y su fecha. Si esa compra se anula, se vuelve solo.
- Quien empieza hoy no nota nada: el valle de ahora es el primero, hasta su próxima cumbre.

### Las piezas, de menor a mayor
1. **La fecha del cambio**: que la montaña espere al día siguiente (`lib.js: escalaMontana`). Pequeña, y sirve aunque no se haga lo demás.
2. **La escala del valle nuevo**: de la cumbre anterior (el pie) a la siguiente. Toca los campamentos, el sendero y la película.
3. **El vestido de cada valle**: roca, tejados, árboles, el edificio de la cumbre y la forma del pico, en un solo archivo de datos que leen `terreno.js`, `pueblo.js` y `vegetacion.js`.
4. **El viaje** y **la visita** al anterior.
5. La tele, la película, el Anuario y el dibujo de respaldo, que hoy suponen una sola montaña.

### Lo que decide el dueño
1. **¿Otro mapa o el mismo, vestido distinto?** Propuesta: el mismo mapa con otra montaña, otros colores y otro bosque. Todo lo que ya funciona (caminos, fiestas, cámaras) sigue funcionando. Un mapa nuevo obliga a rehacer las ochenta escenas.
2. **¿El pueblo se muda?** Propuesta: sí, los mismos vecinos bajan del tren. El valle anterior se visita con su gente de siempre, porque nunca se ven los dos a la vez.
3. **¿Qué campamentos lleva la montaña nueva?** Hoy son potencias de 10, y entre 10M y 100M no hay ninguna. Propuesta: las dos etapas principales que ya existen (25M y 50M). Es reabrir la regla «campamento = potencia de 10».

## Se miró en imagen
El vuelo de subida en tira de doce cuadros; las nubes con «Tú» en doce alturas, de día y de noche; el tren llegando, parado y yéndose; la montaña y el apeadero de cerca; en 1920 × 1080, 2560 × 1080, 1366 × 768, tableta, teléfono de pie y acostado; en verde y en la época seca.

Pruebas: `tests/lugares_nuevos.mjs`, que abre la app el día en que el libro de prueba llegó a su cumbre.
