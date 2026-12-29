# 472 · Viajar por el año

Ideas 44 y 72 de [la próxima versión](../proxima-version.md). En el Modo ambiental, la fecha del reloj abre un mando: se elige un día y una hora, y el valle los
enseña; o se ve pasar un día entero en medio minuto. También se llega desde el almanaque («Ver ese día en el valle») o con la dirección:
`/ambiente?dia=2027-09-15&hora=9.5`. Sin hora, va a la de lo que pasa ese día.

- **El día es prestado** (`cielo.js: fijarDia`, `fijarHora`): vive en la memoria de esa pantalla. No se guarda nada, no se mueve ninguna compra y el resto de la
  app sigue en hoy. Vuelve a hoy con el botón o solo, a los diez minutos sin tocar nada.
- **El mando** (`viaje.js`) se pide al tocar la fecha: quien no viaja no lo baja. En la sala (`/ambiente/tv`) no se viaja: la pantalla es de todos.
- **Los días especiales** (las rayitas sobre el año, `especialesDe`): con el 3D, los que traen un momento que sale catorce veces al año o menos. Así el mercado del
  sábado o la fogata del viernes no llenan el año de rayas. Con el dibujo, los del almanaque. Se calculan una vez por año, en un cuarto de segundo.
- **La agenda del día** (`agendaDe`) usa las mismas reglas que el valle (`fechas-3d.js: momentoDelDia` y `montar.js: momentoDe`): lo que dice es lo que se ve.
- **Un día en medio minuto**: el sol sale entre el volcán y la montaña, pasa sobre la cumbre y se mete por la derecha; luego la luna hace el mismo camino ([872](872-la-luz-sigue-la-hora.md)). La luz va
  cuadro a cuadro; la gente y el cielo, ocho veces por segundo. Mientras pasa, el reloj de la torre no da campanadas. Con los efectos en «ninguno», el botón no sale.
- **El sitio**: con el 3D el mando flota y el valle se encuadra con lo que queda libre (`op.pie`). Con el dibujo va pegado abajo y el paisaje se queda con el resto.
  La fecha de arriba se esconde mientras está abierto: ya está en el mando, y en el teléfono chocaba con los botones.

Prueba: `tests/viaje.mjs`.
