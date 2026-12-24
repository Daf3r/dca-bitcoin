# 573 · La cápsula del tiempo

Lote 12, idea 51. Las cartas selladas ya existían ([15A](15a-diario-cartas-mensajes.md)), pero solo las escribía el dueño. Ahora cada quien escribe la suya, y en el valle están en un cofre bajo la ceiba.

## Qué se ve
- **Mientras hay cartas selladas**, el cofre está enterrado al pie de la ceiba, con la tapa fuera y una cinta por carta. Cada persona tiene su color.
- **El día que se abre una**, a las cinco de la tarde el cartero cava de cara al hoyo y el cofre va saliendo. A la media hora ya está fuera, abierto y con luz, y el cartero descansa a su lado: la maestra lee, la abuela alumbra con el farol y al final todos aplauden. Dura hasta las nueve.
- **Si ese día hay fiesta, visita o lluvia**, manda ella. El cofre queda abierto en su sitio, con los sobres a la vista. Si alguien cumple años, primero el pastel y a las seis el cofre. Y si tocaba la noche sin luz (533), la luz no se va.
- **Al recorrer el valle**, el cartel de la plaza lleva un enlace: «2 cartas en el cofre» o, ese día, «Leer la carta». También se puede tocar el cofre. Los dos llevan a las cartas del Resumen.
- El Modo ambiental, la ventanita y las visitas no saben de cartas: ahí no hay cofre.

## Las cartas
- Cualquier cuenta sella la suya, también un lector. Solo quien la selló la anula, y el dueño tampoco puede con la de otro. El tope de 20 selladas es por persona.
- **El texto de una carta sellada no sale del servidor para nadie**, ni para quien la escribió. Antes el dueño sí recibía el de las suyas.
- «Deshacer» tras anular ya no manda el texto otra vez: `POST /api/capsulas/<id>/sellar` sella otra igual dentro del servidor. Solo su autor, y durante diez minutos.
- La lista dice de quién es cada carta sellada y cuándo se abre, nada más.

## Cómo está hecho
- `app/server.py`: `_capsula_json` añade `mia` (la escribí yo) y `anota` (la escribió quien lleva el libro; lo usa `estado.js: quienAnota`). No hizo falta ninguna migración.
- `app/static/fechas-3d.js: cofre` saca de la lista solo las cintas y la hora. Lo que dicen las cartas no llega al valle.
- `valle3d/fuente/cofre.js` tiene los tres cofres (enterrado, abierto en su sitio y sobre su cajón) y la escena. El enterrado es una sola pieza sin sombra propia: suma una llamada de dibujo (dos si está abierto).

## Decidido
- **La carta se puede leer en el libro desde que llega su día.** La escena es de la tarde, pero nadie tiene que esperarla.
- **En la plaza no se ve lo que dice la carta.** Solo el lacre y unos renglones.
- **La que se abre pasadas las nueve de la noche** (al cruzar una meta tarde) espera a la tarde siguiente para la escena.

## Al tocar
Si se tocan dos cosas seguidas (la cabaña y el osezno del periódico, por ejemplo), se abre solo la última (`paisaje-3d.js: tAbre`).

Pruebas: `tests/cofre.mjs` (cuándo sale y qué cintas lleva), `test_api` (permisos y que el texto no viaje) y el bloque 15A de `test_ui`.
