# 574 · El osito de cada quien

Idea 22. Cada persona de la casa escoge a uno de los vecinos del pueblo, el color de su ropa y la casa donde vive. Está en «Tu cuenta» → «Mi osito».

## Qué se ve
- **La ventana**: arriba, el osito con su ropa delante de su casa, y cambia al escoger. Debajo (al lado, si hay ancho) están los nueve vecinos, nueve ropas y ocho casas. El que ya es de alguien lleva su nombre («Es Ana») y no se puede tomar.
- **En la plaza**, su vecino se viste de ese color en todas las escenas. Al tocarlo dice «Ana, la maestra».
- **La puerta de su casa** se pinta igual. Si viven dos, la hoja es de uno y el marco, del otro. Al tocarla dice «Aquí viven Daf3r y Ana», solo si la puerta se ve de verdad.
- **En «Recorrer»**, el cartel de la plaza añade una línea: «En el pueblo, Daf3r es el cartero y Ana es la maestra». Es también la forma de saberlo sin tocar el dibujo.
- **En su cumpleaños**, ese osito sopla las velas, de 15:00 a 21:00. La osezna le deja el sitio y se va al otro lado de la mesa, y la abuela también, porque un oso grande la taparía. El músico no suelta la guitarra. Si nadie escogió, sopla la osezna de siempre.

## Privacidad
- El osito está siempre en la plaza, haga lo que haga su dueño. **No dice quién abrió la app ni cuándo**: no se guarda ninguna fecha ni pasa por la auditoría.
- Lo ve la familia con sesión. El Modo ambiental y las visitas siguen con los vecinos de siempre y sin nombres.
- La entrada no cambia.

## Cómo está hecho
- **Servidor**: migración 28, tabla `ositos` (`usuario_id`, `quien` único, `ropa`, `casa`). `GET /api/ositos` da las cuentas activas; `PUT /api/yo/osito` es de cada quien, también de un lector, y con `{"quien": null}` lo deja libre. Si el vecino ya es de alguien responde 409 con su nombre. El de una cuenta desactivada queda libre para otro.
- **`ositos-familia.js`**: los nombres, los tonos y las frases. Lo usan la ventana, los rótulos y el valle. `test_api` comprueba que el servidor conoce los mismos.
- **`osito-mio.js`**: la ventana. Se pide al abrirla.
- **`valle3d/fuente/familia.js`**: viste a los vecinos y pinta las puertas. **No añade ninguna llamada de dibujo**: la ropa es otra piel del mismo oso (`maestra~lila`, `osos.js: tinte`) y la puerta, otro color en los mismos vértices del pueblo. Al dejarlo libre, todo vuelve a su color.
- **Fotos**: `ropas.json` (una tira por vecino con sus nueve ropas) y `casas.json` (las ocho casas); las corta `fotos.py`. Si cambia un tono de `ROPAS` o la ropa de un vecino, se repiten.

## Decidido
- **Se escoge entre los vecinos que ya hay**, no un oso nuevo por persona: la plaza no se llena, cada quien tiene su oficio y su gesto, y no cuesta nada más de dibujar.
- **«Su ropa» es el color**, no otra prenda. Así cada uno conserva lo suyo (el delantal, la gorra, los lentes) y nadie termina con dos sombreros.
- **«Tú», el que sube la montaña, no cambia.** Es el ahorro de todos, no una persona.
- **Una casa puede ser de varios**; un osito, no.

Pruebas: `tests/osito_mio.mjs` (la ventana, los permisos y los tamaños), `test_api` (574) y `valle_3d` (el cumpleaños con cada uno de los nueve, y que la familia no sume nada que dibujar).
