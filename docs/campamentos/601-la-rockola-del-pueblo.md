# 601 · La rockola del pueblo

Lote 16, idea 47. Junto a la librería hay una rockola. En «Recorrer el valle» → Plaza se toca «Poner una canción» (o la rockola misma), se elige una de cuatro, el músico la sigue con su guitarra y los que andan cerca bailan. Dura un minuto y, al acabar, aplauden.

| Canción | Compás | Cómo la bailan |
|---|---|---|
| Cumbia del cafetal | 4/4 | Frente a frente; cada dieciséis golpes cambian de sitio con media vuelta |
| Vals de la laguna | 3/4 | En pareja, una vuelta cada seis compases |
| El tren de la tarde | 4/4 | En fila; el osezno va primero y jala el pito |
| Ronda de la ceiba | 6/8 | Los dos pequeños giran de la mano; los demás palmean y brincan por turnos |

- **La música es propia**: compuesta para esto, escrita nota por nota en `rockola-musica.js` y tocada con el sintetizador del valle. No hay grabaciones ni melodías de nadie.
- **El sonido sigue empezando apagado y no se recuerda.** Elegir una canción es pedir sonido: enciende el altavoz, y si estaba apagado, al acabar se apaga.
- **No suena** el Jueves ni el Viernes Santo, de noche cuando el pueblo duerme, con lluvia, ni si en la plaza hay algo que no se interrumpe (misa, boda, fiesta grande). El cartel dice por qué.

## Cómo está hecho
- `app/static/rockola.js`: las canciones y cuándo se puede (`rockolaCalla`). `rockola-musica.js` (se pide al elegir) tiene las partituras y la banda. `rockola-hoja.js`, el cartel.
- `valle3d/fuente/rockola.js`: el mueble (`ROCKOLA`), los bailes y la cámara (`miraRockola`: la del tren es otra). En `momentos.js`, `montar.js` y `camina.js` queda solo la línea que lo llama.
- `valle.rockola(id, segundos)` pone una canción; `''` la quita. `segundos` es una función con los que lleva la música: **los pasos siguen el reloj del sonido**, así que caen con el golpe aunque el valle vaya lento.
- Es un momento más de la plaza (`rockola`), así que cada quien llega andando. Los bailes arrancan a los seis u ocho segundos (`arranca`) para que dé tiempo.
- El músico rasguea a 99.3 por minuto en todos los guiones: por eso las canciones van a 99.3 (o a 149, que es lo mismo contado en tres).

## Lo que muerde
- **Un baile empieza y acaba lado a lado, de frente.** Si acaban a media vuelta, al aplaudir unos tapan a otros.
- La mano que sube es la del lado de atrás; la de delante les tapaba la cara.
- Un cambio de lado con `Math.sign` se ve como un latigazo (medido: 7.6 radianes por segundo). Todo cambio va con `paso()`; ahora el máximo es 2.1 y nadie pasa de 2 m/s.
- **Arreglado de paso**: con la plaza tranquila, al llegar el primer momento del día todos aparecían en su sitio de golpe. `momentos()` nacía sin saber la hora (`mom.mueve(reloj)` en `montar.js`).
- Al volver a lo suyo, el andar común de la plaza deja que dos se rocen en algún cruce. No es de la rockola: pasa igual en los demás cambios de momento, y lo lleva el lote 13.
- **En una fila que da la vuelta, unos pasan siempre por detrás de otros.** Con la cámara baja, los dos pequeños del tren se perdían detrás de los grandes y la fila le tapaba la cara a la abuela (segundos 12 y 46). Ahora la
  vía es más ancha y ladeada, dan dos vueltas en lugar de tres, y la cámara mira desde seis metros más arriba.
- En vertical la cámara va cinco metros más atrás: si no, la abuela y el músico salen cortados.

Prueba: `tests/la_rockola.mjs` (sitio libre en todos los momentos, las cuatro canciones sin roces ni tirones, llegada a pie, y en la app elegir, cambiar y parar).
