# 666 · El día de los diez

Lote 21, PR C. Trece ratos en la plaza, uno en el andén y dos en la montaña. Quién sale, dónde se pone y qué hace está en [los guiones](../valle-3d-guiones.md), «Los diez del mundo remendado». Aquí va lo que hay que saber para tocarlos.

| Archivo (`valle3d/fuente/remiendo/`) | Qué tiene |
|---|---|
| `gente-diez.js` | Los trajes, los huesos de más y los colores aprobados |
| `cosas-diez.js`, `luces-diez.js` | Lo que llevan o sacan; círculos, rayos, llamas, la rasgadura |
| `guiones-diez.js` | Los trece ratos |
| `oficios-diez.js` | El tren, el taller y la palma |
| `guiones-mundo.js` | A qué hora toca cada rato. Va en la portada, porque se decide antes de bajar lo demás |

**En imagen**: [cada uno a su hora, de cerca](../pulido-visual/666/los-diez-en-la-app.webp) y [desde la portada a 1920](../pulido-visual/666/los-diez-desde-la-portada.webp). La rasgadura, de que se abre a que la cose: [ocho cuadros](../pulido-visual/666/la-rasgadura.webp).

## Lo que no se nota y conviene no romper
- **El que trepa cuelga siempre de algo.** En las posturas aprobadas, el hilo salía del aire: la ceiba tiene aquí una rama más (`aldea.js: ramaAlta`) y la siesta se corrió dos metros. En la plaza sube y baja por su hilo; en la montaña llega meciéndose desde detrás del cerro, y el hilo largo se recoge cuando ya tiene el corto.
- **El rey son dos osos.** El que camina y el que está sentado tienen los huesos en otro sitio. Se relevan ya sentados, con las piernas dobladas igual.
- **Los que vuelan** salen de detrás de los tejados o de la montaña, nunca de la nada, y bajan donde nadie va a pasar.
- **Los faroles** se prenden una vez, a las 17:45, cuando Puppy acaba de cocinar [732](732-la-cocina-de-puppy.md); los días sin cocina, a las 17:30. Quien abra más tarde los encuentra encendidos.
- **La chimenea del tren** se suelta en su propia pieza solo mientras dura la avería, para no sumar un dibujo a los tres mapas todo el día (`tren.js: sueltaChimenea`). El humo recuerda de qué color salió.
- **Al caminar dejan medio metro libre**, también el rey y el hechicero: cómo se mide, en el [669](669-las-fiestas-remendadas.md). En imagen: [el rey](../pulido-visual/666/camina-el-rey.webp) y [el hechicero](../pulido-visual/666/camina-el-hechicero.webp).
- **En las Gemínidas los tres bajan al paso de siempre**: aquí el camino mide 331 m, contra 178 en el valle, así que tardan más (`mundo.js`).
- **En la montaña le dejan el paso a «Tú»** (`oficios-diez.js: CEDE`).

## Cómo se mira
```bash
MUNDO=remiendo node valle3d/movimiento.mjs --reales 1/8     # los pasos de verdad, de un rato al siguiente
MUNDO=remiendo node valle3d/movimiento.mjs --fino trono     # uno, cuadro por cuadro
MUNDO=remiendo node valle3d/caras.mjs --todo                # que nadie tape una cara; también con --diciembre
node tests/los_diez.mjs                                     # el calendario de trece meses
```
Para una foto: `dia: { oficio: 'tren', clip: 40 }` pone la avería a partir del segundo 40 de la toma, y `dia: { oficio: 'taller', avance: 0.5 }`, al que trepa a medio camino.

## Lo que se midió
- Trece meses de calendario, cada media hora: nunca hay más osos que hoy, salvo dos en `siesta` y `fresca`, y ningún vecino falta más de dos ratos seguidos.
- Los 47 pasos de un rato a otro: nadie se encima ni salta.
- Las caras, de lejos y de cerca, también con el portal: libres. En `martillo`, el toldo del comal tapa a la panadera desde un lado, igual que hoy en el valle.
- «Tú» no pasa a menos de siete metros de nadie en la montaña.
