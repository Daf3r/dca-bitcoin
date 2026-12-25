# 545 · Barquitos de papel

Idea 38 de [la próxima versión](../proxima-version.md). Los días que llueve por la tarde y escampa, a las 17:45 los oseznos saltan en los charcos de la plaza. Desde las 18:05 se van a la quebrada
con sus barquitos, hasta las pupusas de las 18:30.

Son cuatro barquitos, siempre los mismos, y cada uno hace todo el recorrido en 64 segundos. Sale uno cada 16.

| Dónde | Quién |
|---|---|
| La orilla de la quebrada | la osezna lo deja en el agua y le dice adiós |
| Quebrada abajo, hasta el muelle | la corriente; en la laguna pierde el impulso |
| El muelle | el pescador guarda su caña, le pone la red detrás y lo empuja |
| De vuelta por la laguna, hasta la arena | solo |
| La orilla | el osezno lo recoge, corre con él y se lo entrega a la osezna |

- **Todo es continuo** (`valle3d/fuente/barquitos.js: remata`): del agua a las patitas y de unas a otras, ninguno desaparece ni aparece. El recorrido se mide por metros, así que la corriente va pareja.
- **El camino** (`camina.js: QUEBRADA`): por el prado y la orilla izquierda de la laguna, entre las piedras y los tules.
- **La cámara**: la vista «La plaza» se va a la quebrada ese rato, como con el circo.
- **Los charcos** se rehicieron de paso (`guiones.js: chapotea`): la carrera, el salto y la vuelta iban a tirones, y al llegar el osezno se le encimaba a la abuela. Ya no.
- **Los demás** se quedan en la plaza, viendo el arcoíris.
- **Se mide** con `node valle3d/movimiento.mjs --fino barquitos charcos` y, a pie, con `--seguidos 48 charcos barquitos pupusas nada`.
