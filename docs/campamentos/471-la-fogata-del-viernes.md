# 471 · La fogata del viernes

Idea 69 de [la próxima versión](../proxima-version.md). Los viernes, de 20:00 a 22:00, el pueblo se va al prado, al lado del arranque del camino, y enciende una
fogata. Está en `valle3d/fuente/fogata.js` (momento `fogata`).

- **Cuándo**: solo si a esa hora toca `fresca`. La lluvia, una fiesta, una visita, un cumpleaños o la noche de luna llena mandan (`fechas-3d.js: momentoDelDia`).
- **El cuento** dura 26 segundos y lo oyen todos (`CUENTO`): la abuela habla, baja la voz, da el susto y se ríen. Lo que ella hace en cada segundo lo contestan
  los demás (`intriga`, `susto`, `risa`): se arriman, brincan con la mano en la boca y se ríen.
- **Los bombones**: cada tanto levantan la varita a ver si ya está. Al del osezno se le prende la punta cada 34 segundos: lo saca y lo sopla.
- **La cámara**: la vista de la plaza se va con ellos (`MIRADOR`, `montar.js: VISTAS`). Si alguien la estaba mirando cuando cambia el momento, la cámara los sigue.
- **La luz**: el momento usa la lámpara 16, como los demás. El suelo del prado solo recibía las del pueblo hasta x = −8: ahora llega hasta x = 4 (`materiales.js:
  LUMBRE`); sin eso, la luz se cortaba en línea recta por mitad de la fogata.
- **El resplandor** (`halos`) va lo bastante alto para no meterse en el suelo: si se hunde, deja una raya.
- **El sonido**: las brasas y la guitarra bajita, como en la noche de cuentos.

Se puede mejorar: que alguien se siente en los troncos (los osos aún no tienen postura sentada fuera del chiquitín) y que cada viernes el cuento sea otro.
