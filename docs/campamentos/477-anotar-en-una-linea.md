# 477 · Anotar en una línea

Idea 95 de [la próxima versión](../proxima-version.md). En la computadora, encima de los sats, un renglón entiende «25 ayer en Quantfury» y llena la hoja. La hoja de
siempre no pierde nada: es otra manera de llenarla.

- **Qué entiende** (`una-linea.js: leerLinea`, sin DOM): dólares («25», «$25», «25 dólares»), sats («30,000 sats», «30k sats», «0.0005 btc»), el precio («a 81000», «@81.5k»),
  el día («ayer», «el 12», «12 dic», «24/12», «el lunes», «hace 3 días»), dónde quedaron («en Quantfury», «a mi wallet» o la wallet por su nombre), «vendí», «extra» y,
  tras dos puntos, la nota. Un traslado: «envié 100,000 sats a la wallet comisión 300», o «pasé 40k sats de la wallet a quantfury».
- **No adivina.** Lo que no entiende lo dice («No entiendo «xy».») y la hoja se queda como estaba. «1,000» dólares tampoco: es la misma regla del campo.
- **Un día que no ha llegado** es el anterior con ese número: el 23, «el 24» es el del mes pasado. El renglón de abajo escribe siempre la fecha completa.
- **Nunca guarda.** Los sats que salen de una cuenta van marcados como estimación y piden confirmarse, como en los atajos.
- **El foco sigue en los sats**: quien escribe la cifra al abrir no nota nada. Con Mayús+Tab se llega al renglón.
- Si corriges algo a mano, el renglón se vacía: así nunca dice una cosa y la hoja otra.
- El módulo se pide al enfocar el campo: no pesa al abrir la app. En el teléfono no sale.

Prueba: `tests/una_linea.mjs`.
