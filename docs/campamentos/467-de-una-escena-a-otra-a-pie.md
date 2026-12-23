# 467 · De una escena a otra, a pie

Idea 1 de [la próxima versión](../proxima-version.md), aprobada por el dueño el 23 dic 2026. Solo en el valle en 3D.

**Antes**: al cambiar de momento, los ositos se encogían y volvían a salir en su puesto nuevo. **Ahora** caminan de uno a otro. Cómo se ve, con sus
tiempos, está en [los guiones](../valle-3d-guiones.md), «De una escena a otra».

## Cómo está hecho
- `camina.js` tiene lo que no depende de la escena: el mapa de la plaza en cuadros de medio metro (`mapa`), el camino más corto (`ruta`), el paseo por
  ese camino con su arranque y su freno (`paseo`), a qué altura se pisa (`suelo`) y cómo se pasa de un gesto a otro (`entre`).
- `momentos.js: sal` lo planea **todo de una vez** al cambiar de momento: quién sale cuándo, por dónde y cuándo se guarda o se saca cada cosa. Después,
  cada cuadro solo pregunta «¿dónde va en este segundo?». Planear cuesta entre 20 y 160 ms en esta máquina sin tarjeta gráfica, una vez por cambio.
- Si el puesto nuevo se mueve (el cartero en su ronda, una fila), se calcula dónde estará cuando llegue y lo que falte se reparte en los últimos pasos.
- Un cambio a mitad de otro sale desde donde cada quien va. Si se encadenan varios en pocos segundos, dos pueden rozarse un instante.
- El puentecito (`laguna.js: PUENTE`) existe para esto: sin él, el pescador cruzaba el arroyo por dentro del agua.

## Lo que se arregló de paso
Un barrido de los 63 momentos, cuadro por cuadro, encontró tirones que ya estaban:
- Los niños y el cartero daban un saltito tres veces por vuelta, al arrancar y al frenar (`vida.js: paseo`). Ahora no, y se voltean dando pasitos.
- Las parejas de baile saltaban cada tanto de media vuelta (`guiones.js: baila`).
- En la posada se cruzaban José y María, y el globero pasaba por encima del cartero: cambió el orden de la fila.
- El músico estaba en medio del desfile de los farolitos, la antorcha y la calabiuza: se corrió junto al kiosco.
- Los niños de los charcos giraban de golpe.

## Pruebas
`tests/valle_3d.mjs` recorre ocho cambios seguidos y falla si alguien salta de sitio, sube o baja de golpe o se encima con otro. Sin probar aquí: iPhone, tele y
una tarjeta gráfica de verdad.
