# 468 · Los detalles vivos

Once ideas de [la próxima versión](../proxima-version.md) (3, 4, 5, 57 a 62, 66 y 67), aprobadas por el dueño el 23 dic 2026. Solo en el valle en 3D. Lo que
hace cada quien, con sus tiempos, está en [los guiones](../valle-3d-guiones.md).

| Idea | Qué se ve | Dónde (`valle3d/fuente/`) |
|---|---|---|
| 3 · El farolero | Al oscurecer sube desde la barra de abajo y prende los seis faroles de la plaza, uno por uno | `luces.js` |
| 4 · Los animales caminan | El perro sigue al cartero, el gato se baja de la banca, la venada baja con su cría | `mascotas.js`, `animales.js` |
| 5 · El pueblo despierta y se duerme | Horno de madrugada, humo en las cocinas, ventanas que se apagan una por una | `luces.js`, `fechas-3d.js: luces` |
| 57 · Huellas y vaho | Las de «Tú» al subir; el vaho de todos en las madrugadas frías | `detalles.js` |
| 58 · El reloj de la torre | La hora de verdad y sus campanadas | `detalles.js: daLaHora` |
| 59 · El perro oye el tren | Seis segundos antes de que asome levanta la oreja | `mascotas.js` |
| 60 · Al escampar | Gotean los aleros, sale vapor y los zanates vuelven de uno en uno | `escampa.js`, `clima.js` |
| 61 · Te voltean a ver | Con el ratón quieto encima de alguien | `montar.js: miran`, `vida.js` |
| 62 · Las mañas | Los lentes, la clavija, los zapatos y la sombra de la ceiba | `gestos.js`, `vida.js`, `guiones.js: sombra` |
| 66 · Nieve en la cumbre | Copos, muñeco con gorro y bolas de nieve entre el chiquitín y el de la camisita | `detalles.js` |
| 67 · Amanece con neblina | Entre las casas, uno de cada tres días | `clima.js`, `fechas-3d.js: invierno` |

## Decidido
- **Abajo no nieva nunca**: es El Salvador. La nieve es de la cumbre, del 1 de diciembre al 31 de enero.
- **Lo que cambia con los minutos se pregunta aparte.** `diaDelValle` se calcula por turnos; `dia.invierno()` se vuelve a preguntar cada medio segundo. Una
  cosa nueva que dependa de la hora exacta va ahí.
- **Cada fecha tiene su suerte fija** (`fechas-3d.js: suerte`): si hoy amanece con neblina, amanece así en todos los aparatos.
- **El farolero es el de la barra**: mientras anda en la plaza, el de abajo no está (`html[data-farolero-fuera]`). Si la app se abre ya de noche, los faroles
  están puestos y él, en su sitio.
- **El paseo de los animales se ensaya entero al armar el valle** y se guarda. Así, a la misma hora del reloj están siempre en el mismo sitio.
- **El tamaño de las cosas no cambia al moverse**: los animales tienen huesos, no piezas sueltas.
- Las huellas se borran en dos minutos y medio. **No guardan nada**: son de quien mira y de ese rato.
- Los zanates vuelven solo si estaba lloviendo y paró con la página abierta. Si se abre después, ya están en su sitio.

## La campana y el sonido
La campana que se ve y la que se oye salen de la misma cuenta: tantos toques como diga el reloj, uno cada 2.3 s, de 5:00 a 21:00 (`escenas-sonoras.js:
toquesDeHora` y `detalles.js: daLaHora`). La noche del 31 suenan doce, una cada 3 s, con las uvas; el repique viene después. Jueves y Viernes Santo, nada.

`cielo.js: hora()` solo cambia cada minuto. Los segundos los pone `dia-3d.js: desdeLasDoce`, que reciben la portada y el Modo ambiental: sin él, la campana y las
uvas no saben cuándo empezar. Con la luz elegida a mano se queda quieto, y no suena nada.

## Pruebas
- `tests/valle_3d.mjs`: qué días nieva y hay neblina, las luces por hora, la mirada (una sola vez por persona), las huellas y los zanates (llegan de uno en uno
  y se van con la lluvia). El reloj corre sin pintar, porque aquí no hay tarjeta gráfica.
- `tests/sonidos_valle.mjs`: las doce del 31 y el repique.
- Sin probar aquí: iPhone, tele y una tarjeta gráfica de verdad.
