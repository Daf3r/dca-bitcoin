# 481 · El baúl de lo anulado

Idea 97 de [la próxima versión](../proxima-version.md). Lo que se anula nunca se borró de la base, pero solo se encontraba leyendo la auditoría. Ahora está en Movimientos, debajo
de la lista: «El baúl de lo anulado».

- **Quién lo ve**: solo quien anota. A un lector no le sale el enlace y `GET /api/anulados` le responde 403.
- **Qué enseña** (`baul.js`, que se pide al abrirlo): qué era, cuántos sats, su día, su nota y el día en que se anuló, de lo último a lo primero. Hasta 300 compras y 300 traslados.
  La comisión que se anuló junto con su traslado no sale aparte.
- **«Volver a anotar»** (`hoja.js: anotarOtraVez`) abre la hoja llena con lo de entonces y **no guarda nada**: se revisa y se guarda como un movimiento nuevo. Lo anulado sigue
  anulado. Si hay un borrador a medias de ese tipo, no lo pisa: abre el borrador y lo dice.
- Si la wallet de entonces está archivada, ese campo queda por elegir.
- **Sin motivo**: la idea hablaba de «el motivo si lo escribiste», pero al anular no se pide ninguno y no hay dónde guardarlo. Pedirlo sería un paso más cada vez; la nota del
  movimiento ya sale.
- **La foto**: la abuela guardando un papel, con el perro. El baúl y el papel son utilería del estudio (`valle3d/fuente/utileria.js`), no están en la app. Se repite con
  `node valle3d/postales.mjs` y la toma `foto-baul` de `tomas.json`. Con el teléfono acostado no sale, para dejarle sitio a la lista.

Pruebas: `tests/baul.mjs` y el bloque «(481)» de `tests/test_api.py`.
