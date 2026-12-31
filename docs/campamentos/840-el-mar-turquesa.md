# 840 · El mar turquesa

Lote 31, grupo «lo que se ve siempre». Lámina 6 en `docs/pulido-visual/mapa-tortuga/mas-pro/`; las manchas y la ensenada de hoy, en la 13.

## Qué hay
- **El color sale de tres lugares**: la hora (`tortuga/aire.js`: `agua` y `aguaBaja` de cada momento), qué tan hondo está (`bajos.js`, una hoja de 168 × 136 que se arma al cargar) y la playa del frente (`mundo.js: MAR.fondo`).
- **El fondo se ve**: arena clara, matas de coral, y encima la red de luz del sol. Llega hasta el horizonte por franjas, sin un corte entre lo bajo y lo hondo.
- **Las manchas se leen torcidas** (`W`, en `bajos.js`): el punto se corre con dos ruidos y con el oleaje antes de preguntar qué hay. Sin eso el ruido corta el fondo en cuadros, y detrás de la cría se veía un panel oscuro de orillas rectas.
- **Lo bajito toma el color del cielo** (`ros`): cuando `aguaBaja` deja de ser verde, a la hora en que el mar se pone rosado, la arena de la ensenada se pone rosada también. Antes se decidía con la noche, que a las 5:40 apenas empieza, y quedaba gris.
- **Reflejan** la isla que sigue, la del faro, la mamá y la cría.

## Para quien siga
- Una hora nueva que cambie el color del agua se escribe en `aire.js`, no en el sombreador: `ros` la sigue sola.
- `bajos.js` no pregunta por la altura del suelo: lee la hoja de alturas del agua. Un banco nuevo va en `BANCOS`.
- No pongas otro ruido sin torcer en el fondo: vuelve la cuadrícula.
