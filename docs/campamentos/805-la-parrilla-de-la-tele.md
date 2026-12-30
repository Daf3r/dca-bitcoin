# 805 · La parrilla de la tele

Qué se ve en la tele a cada hora. Cada diez minutos (a las :05, :15, :25…) el valle hace un programa de cuarenta segundos sin que la pantalla cambie de sitio; entre uno y otro sigue el valle de siempre, con su saldo, su letrero y sus paseos.

**El día entero, minuto a minuto:** [parrilla.html](../pulido-visual/tele-en-vivo/entrega-1/parrilla.html). La escribe `node docs/pulido-visual/tele-en-vivo/entrega-1/parrilla.mjs [AAAA-MM-DD]` con la misma cuenta que usa la tele, y un libro inventado.

- **Nada vuelve antes de dos horas** (doce turnos), y nunca van seguidos dos de la misma familia. Entre un recuerdo y otro pasa al menos una hora: aunque el día sea distinto, el gesto es el mismo, y hay quien tiene la tele puesta todo el día ([810](810-la-tele-todo-el-dia.md)).
- **Van repartidos.** Mientras no estén todos montados sale uno cada veinte minutos: a las :05 un recuerdo, a las :25 «Un rato con…» y a las :45 otro, y así no se juntan al empezar la hora
- **Sale del calendario y del libro.** A la misma hora, todas las teles ven lo mismo. No se guarda nada.
- **Primero lo que pide el rato**: la lluvia, la neblina, la fiesta. Después, lo que lleva más sin salir. Entre iguales decide la suerte del día, así que mañana el orden es otro.
- **«Hace un año»**: si hoy se cumple un aniversario del libro, sale tres veces, a las 8:15, a las 12:45 y a las 7:35 de la noche.
- **Hora fija**: el pueblo amanece a las 5:05 y se despide a las 10:55 de la noche.
- **Sin nada que poner, el valle tranquilo.** Un libro sin compras no tiene recuerdos, y no se inventan.
- **Una compra gana siempre.** Lo que se esté viendo le deja el sitio en cualquier segundo.
- **Con el 3D, el álbum ya no se abre solo a las 6:01**: tapaba el valle. A mano sigue igual, y sin 3D todo sigue como estaba.

- **La función del cielo del reino** es la única que vuelve cada hora, porque cada vez es otra historia ([814](814-el-cielo-del-reino.md)).

## El modo TV en un mapa nuevo

Lo que tiene que dar un mapa para que la tele funcione ahí. Lo demás sale solo: quién hace algo se mira en el momento, sin listas de nombres.

| Qué | Dónde |
|---|---|
| El encuadre de la portada, con la montaña y cielo para el saldo | `montar.js: VISTAS` y `tele.js` |
| El letrero del prado | `piel-letrero.js`, uno por mapa ([685](685-el-letrero-en-cada-mapa.md)) |
| Los paseos: plaza, prado de los hermanos, laguna, milpa, escuela | `montar.js: VISTAS`; lo propio del mapa, con `anota()` de `actos.js` |
| «Un rato con…» | Nada: sigue a quien ande en algo ([811](811-un-rato-con-alguien.md)) |
| El recuerdo del saldo: por dónde vuelve la luz y dónde se para cada quien | `recuerdo-luz.js` y el [809](809-el-saldo-vuelve-atras.md) |
| Las tomas: la torre, las dos ventanas, por dónde llega la gente, los techos y cómo se entra a la canción | `tomas-lugares.js` del mapa ([813](813-las-tomas-de-la-tele.md)) |
| Una toma solo de ese mapa | Su propio `tomas-…js` y su línea en `PROGRAMAS`, con `d.mapa` |

Un mapa nuevo se da por bueno en la tele cuando `cuotas_tele`, `tele_en_vivo` y `director_camara` pasan con su `MUNDO`, y se ha mirado un día entero en imagen.

## Dónde está
`app/static/tele-parrilla.js` (`PROGRAMAS`, `FIJOS`, `parrillaDelDia`, `turnoDeHora`), y la llama `tele-3d.js: turno`. Un programa nuevo se añade a `PROGRAMAS`; con `hecho: false` sale en la página y no en la tele. `tests/tele_parrilla.mjs` recorre un año entero con cuatro libros.
