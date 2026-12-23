# 480 · El voceador del domingo

Idea 85 de [la próxima versión](../proxima-version.md). Los domingos, de 10:00 a 11:30, el osezno vende el periódico frente a la panadería. Al tocarlo se abre el Diario.

- **Cuándo** (`fechas-3d.js: voceador`): entre la salida de misa y el almuerzo la plaza no tenía escena. Solo sale si la mañana está libre: una fiesta, la lluvia o una visita
  mandan.
- **Qué hacen** (`valle3d/fuente/voceador.js`): él levanta el periódico, llama con la otra patita junto a la boca, da un brinco y toma otro del cajón. La abuela, la maestra y el
  cartero leen; de vez en cuando levantan la vista. La osezna pide uno.
- **El periódico** es una sola hoja con su pliegue: cada patita sostiene un borde. En la primera plana van el cerro y el sol; no dice nada del libro.
- **Al tocarlo** (`paisaje-3d.js: alDiario`), desde la portada o el recorrido, dice «¡El Diario, el Diario!» y baja a la tarjeta. Si aún no hay Diario, solo saluda. En el
  Modo ambiental tampoco abre nada: ahí no está el libro.
- El Diario se sigue abriendo igual desde el Resumen: esto es un atajo, no la única puerta.

Pruebas: `tests/voceador.mjs` y las reglas de la hora en `tests/valle_3d.mjs`.
