# 540 · La obra de un mes: la biblioteca

Idea 6 de [la próxima versión](../proxima-version.md). En febrero de 2027 el pueblo construye su biblioteca, a la derecha de las casas y antes del primer recodo del
sendero. Cada tarde sube un poco; el domingo 28 la inauguran y se queda para siempre.

- **Cuándo** (`app/static/en-el-pueblo.js`): de lunes a sábado, de 14:00 a 17:45 (`turnoDeObra`). `obraDelDia` cuenta las tardes terminadas: 0 antes de febrero y
  24 desde el 27. No se guarda nada: sale de la fecha. La lluvia y las fiestas mandan sobre el turno, pero la obra avanza igual. Lo de hoy aparece a las 17:48, cuando ya se bajaron
  del andamio.
- **El edificio** (`valle3d/fuente/obra.js: biblioteca(k)`), según las tardes hechas:

| Tardes | Qué se ve |
|---|---|
| 1 a 5 | Estacas, zanja y cimientos de piedra |
| 6 a 12 | Las paredes de ladrillo y las gradas |
| 13 a 17 | La armazón del techo y las tejas |
| 18 a 21 | El repello y la pintura azul, paño por paño |
| 22 a 24 | Molduras, vidrios y puerta; los libros; el rótulo, la banca y las macetas |

- **La cuadrilla** (`valle3d/fuente/cuadrilla.js`, momentos `obra` e `inaugura`):
  - *La cadena*: piedras, ladrillos, vigas, tejas, libros o macetas pasan de mano en mano hasta el cartero, que los coloca. Cada objeto se pone en `remata`, entre las
    dos patitas de quien lo tiene en ese instante; por eso no flota aunque los brazos se muevan.
  - *La pintura*: el cartero arriba, el globero abajo, la panadera con la cubeta y los oseznos con sus macetas.
  - *La inauguración* (domingo 28, de 10:00 a 12:30): la abuela corta el listón a los nueve segundos y todos aplauden. Repica la campana y toca el músico. El globero se queda en la plaza: en la vista de la obra no cabía entero.
- **Subir al andamio**: un puesto puede llevar `sube`, el pie de su escalera (`momentos.js: papel`). Quien va ahí camina hasta la escalera, sube por ella y baja por el mismo lado.
- **Caminos**: `camina.js` tenía uno solo fuera de la plaza, el del prado. Ahora hay una lista (`RAMALES`): cada uno dice qué sitios son suyos y por dónde se llega.
- **Apartarse**: `apartan` revisa seis veces en lugar de tres. En un camino angosto, con tres, alguno pasaba por encima de otro.
- **La cámara**: la vista de la plaza se va a la obra (`montar.js: AFUERA`), igual que con la fogata.
- **De noche** sus ventanas se encienden con las del pueblo (`materiales.js: prendido`), y la noche que se va la luz [533] se apagan con ellas: sus resplandores van en las medidas del valle, no en las de la casa.

Pruebas: `tests/valle_3d.mjs` revisa las fechas, arma la obra con cada una de sus 24 tardes y mira que se llegue a pie sin saltos.

Se puede mejorar: que los vecinos entren a leer, o que la noche de cuentos de los sábados se cuente ahí.
