# 551 · El faro late con cada bloque

Idea 82 de las cien. Cuando la red mina un bloque, el faro de la isla ([550](550-la-isla-del-faro.md)) da un destello que se apaga en cuatro segundos. Sin números ni letreros.

- **No se le pide nada nuevo a la red.** `red.js` ya pregunta por el bloque cada minuto (60). Con la misma cuenta de la campana (`lib.js: toqueDeBloque`) avisa `libro:bloque`, y
  `paisaje-3d.js` se lo pasa al valle (`montar.js: destello`).
- **Todos los bloques cuentan**: la campana y el tren esperan diez minutos entre toque y toque; el faro, no.
- **Solo los que llegan mientras se mira.** Ni al abrir ni al volver de un rato sin mirar: entre dos respuestas con más de tres minutos de por medio no hay destello.
- **Sin nodo, el faro da vueltas como siempre.** No enseña nada raro ni nada apagado.
- De día se ve el destello en la linterna, más suave. De noche, además, el haz se aviva y lo que toca se aclara.
- Con «menos movimiento» no hay destello, y no suena.

Prueba: `tests/lugares_nuevos.mjs`.
