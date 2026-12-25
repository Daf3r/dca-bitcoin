# 534 · Verano en la laguna

Idea 12 de las cien. El Sábado de Gloria y la canícula de julio pasan al agua: clavados, flotadores, sandía y el pescador que se queja del ruido.

- **Cuándo**: el Sábado de Gloria de 7:00 a 16:00 y el Domingo de Pascua de 10:00 a 16:00 (`gloria`), que ya estaban en el calendario (`sg-lago` y `sg-solo`). Y las tardes de la canícula, del 15 de julio
  al 15 de agosto, de 14:00 a 17:00 si no toca otra cosa (`canicula`, en `fechas-3d.js`): la mejenga, la atolada y las fiestas de agosto mandan.
- **Quién va**: en Gloria, el pueblo entero; la abuela se queda cuidando la plaza. En la canícula van los oseznos, el farolero y la panadera, y los demás siguen en lo suyo.
- **El clavado** (`verano.js: clavado`): el osezno toma carrera por el muelle y se tira, una vez de bomba y otra de cabeza. Sale riéndose, nada a la escalera, sube, se sacude como un perrito y vuelve a la
  fila. La vuelta dura 18 segundos.
- **Sin saltos**: al cambiar de fase (carrera, vuelo, nado, escalera, sacudida) la postura nueva entra poco a poco, con la misma función que usa quien camina (`camina.js: entre`).
  **Corregido el 25 dic 2026:** quedaban saltos de medio metro al despegar, al salir del agua con el brazo bajo la barbilla y al sacudirse. Ninguno era un brinco a
  propósito: ahora se impulsa durante 0.2 s (`IMPULSO`) desde donde iba corriendo, sale con los brazos abiertos y se sacude más despacio.
- **El agua**: la corona, las gotas y los aros se dibujan solo mientras duran.
- **El flotador de pato** va en la cintura de la osezna desde que sale de la plaza. En la laguna, los patitos de verdad la siguen a ella, cada uno a su distancia
  (`laguna.js: enRonda`): dan una vuelta más corta junto al río (`RONDA`). La barca, mientras hay baño, espera en el remanso del poniente.
- **El farolero**, que trabaja de noche, descansa en una llanta con su tajada de sandía.
- **El pescador** no se mueve de su muelle: da un respingo con cada chapuzón, se vuelve y reclama con el puño en alto.
- **La sandía**: en Gloria, la panadera le ofrece otra tajada al cartero, que se queda a medio camino entre los dos (`OFRECE`), y él le enseña la que ya tiene. En la canícula está sola: come de la suya
  y celebra cada clavado con la mano libre.
- **La arena**: petate, sandías y una sombrilla junto al muelle; la maestra lee bajo la suya, al otro lado del río. El petate se amolda a la bajada. Ahí ya no crecen piedras ni matas (`visitas.js: ARENA`).
- **La escalera** del muelle se queda todo el año.
- **A pie**: quien se mete al agua entra por la orilla del prado (`camina.js: VADO`), donde no hay barca ni patos. Al abrir la app a media tarde los clavados ya van en marcha (`corre`); si se llega
  caminando, el primero espera a que todos estén en su sitio.
- **El sonido**: cada clavado suena cuando cae, según desde dónde se mire (`escenas-sonoras.js: CLAVADO`).
- **La cámara** del Modo ambiental y de la tele prefiere la laguna en esas horas, y su cartel cuenta lo que pasa.

Todo queda de este lado del lago; la otra orilla es del lote 8.

En la demostración, `?turno=sg-lago` y `?turno=canicula`. En la app, `libro.dia` en `2027-03-27` o en `2027-07-20`, a las 15.

Pruebas: `cielo_y_estaciones.mjs`, `valle_3d.mjs`, `director_camara.mjs` y `sonidos_valle.mjs`.
