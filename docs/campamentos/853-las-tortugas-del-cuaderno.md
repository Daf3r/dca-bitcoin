# 853 · El cuaderno de campo es para mirar

Lote 31. El dueño vio el cuaderno y dijo: «esto prácticamente no se ocupa, nadie lo hace, solo salen los campos ahí» (30 dic 2026). Era una colección que había que llenar a mano y se veía vacía. **Se queda como una hoja para mirar, sin tarea**, en los cuatro mapas.

## Los animales, en todos los mapas
- **De cada uno, su foto a color, qué hace y a qué hora anda** («De 9 de la noche a 1 de la madrugada»). La hora sale de la misma cuenta que decide quién baja al claro (`arte-fauna.js: horarioFauna`), con la época seca y la de lluvias.
- **Si anda ahora, «Verlo en el valle»** cierra la hoja y lleva la cámara hasta él. Si no, no hay botón: solo su hora. Con el 3D apagado, el botón vuelve al dibujo de la portada, donde está el animal.
- **La cámara lo sigue despacio** mientras camina por el claro (`valle3d/fuente/al-animal.js`): nunca pasa de 5.6 m/s, se acerca más a los chiquitos y, si se va lejos, lo espera en el claro. El cartel lo dice: «De camino al claro. Un momento».
- **La foto grande se ve entera**, al abrir y al deslizar. En la compu la ficha se queda a la vista y su ancho sale del alto de la ventana, para que debajo quepan el texto y el botón.
- **Ya no se anota nada.** Lo que alguien tenía guardado (`libro.fauna.vistas`) no se toca, y el Anuario lo sigue leyendo (91).
- El gato escondido (600) y la pesca (606) siguen igual: esos se llenan solos al jugar.

## Las tortugas, solo en la montaña tortuga
- **Arriba, lo que pasa hoy**, en una frase: «Canela sube a la playa a las 7:12 de la noche», si hay una ahí en ese momento, si es noche de arribada, si nacen tortuguitas o si está la carpa del circo.
- **Las siete salen desde el primer día**, con su foto, su nombre, quién es y cuándo viene.
- **«Verlas en el valle»** lleva a la laguna, al lado de la playa donde anidan; si hay una en la arena, a la playa misma.
- **Al tocar una en el valle, el letrero dice su nombre** y nada más.

## Dónde está
| Qué | Archivo |
|---|---|
| Los nombres, quién es cada una, las fechas y las horas | `app/static/tortugas.js`. De ahí los lee también el valle en 3D (`tortuga/nombres.js`, `noches.js` y `anidan-dia.js`): están escritos una sola vez |
| La hoja | `app/static/cuaderno.js` y, para las tortugas, `cuaderno-tortugas.js`; las dos se piden al abrirla |
| El lugar «claro» del recorrido y su cartel | `app/static/recorrido.js: CLARO` |
| Las fotos de las tortugas | `valle3d/fauna-tortuga.json`, `foto-tortuga-…` |

## Pruebas
- `tests/decima_cuaderno.mjs`: lee la hora que dice de cada animal y la compara con quién anda a cada hora, en los cuatro mapas y las dos épocas; lo anotado se conserva; y la ficha de cualquiera cabe entera en cuatro ventanas de compu.
- `tests/tortugas_del_cuaderno.mjs`: recorre un año entero y comprueba que la que se anuncia sube de verdad a esa hora; las siete salen sin tocar nada.
