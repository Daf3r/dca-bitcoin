# 479 · Llévame a ese día

Idea 93 de [la próxima versión](../proxima-version.md). En el comprobante de cualquier movimiento, «Ver ese día en el valle» abre el Modo ambiental en esa fecha. Si es
una compra, «Tú» está en el punto del camino donde quedó ese día.

- Usa el viaje del [472](472-viajar-por-el-ano.md): la luz, la temporada y lo que pasaba en la plaza son los de esa fecha, y desde ahí se puede seguir viajando.
- **Solo viaja la altura** (`&alto=0.571`, de 0 a 1), nunca una cifra: el Modo ambiental sigue sin un dato del libro. Va en la escala de la montaña de hoy, así que se ve
  cuánto has subido desde entonces.
- La altura vale para ese día (`ambiente-3d.js: alli`). Al pasar a otro, el caminante vuelve a subir con las horas, como siempre.
- Con el valle dibujado también funciona, sin el punto del camino.
- El tiempo es el del calendario del valle, no el que hizo de verdad: el clima real está descartado.

Prueba: `tests/llevame_a_ese_dia.mjs`.
