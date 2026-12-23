# Campamento 466 · Las doce uvas y las manos (23 dic 2026)

Lo primero de la [próxima versión](../proxima-version.md): la idea 26 y un arreglo que pidió el dueño al ver los bocetos («vi unas ahí con manos raritas… fue en el del farol»). El commit dice 463 porque ese número se usó dos veces; el 463 de verdad es el de los controles de los diálogos.

## Las doce uvas del 31

El 31 de diciembre, de 23:00 a 1:00, todo el pueblo espera con su tazón. A las 0:00:00 suena la primera de doce campanadas, una cada tres segundos, y con cada golpe cada quien se come una uva. Después, abrazos. El guion completo, segundo a segundo, está en [los guiones](../valle-3d-guiones.md), en «Las doce uvas».

- **Lo lleva la hora de verdad** y no el turno: `paisaje-3d.js: doce()` da los segundos desde las doce (negativos antes) y `fin-de-ano.js` calcula todo con ese número. Así va seguido, nadie cambia de sitio y quien abre a las 0:10 los encuentra abrazándose.
- **Para verlo cualquier día**: `libro.dia = 2026-12-31` y `libro.hora = 23.995`. Con la hora puesta a mano, el segundero corre desde que se abre la app; las campanadas empiezan a los 18 s.
- `mom.calla` y `mom.estalla` mandan sobre los cohetes: callan 20 s antes de las doce y vuelven con la última uva.
- **Sin ningún número en la escena** (decidido en el 41): la cuenta son las uvas que quedan en el tazón.
- Pesa 260 llamadas de dibujo, dentro del tope de 320 de `tests/valle_3d.mjs`.

## Las manos

- En reposo, la patita cuelga con la **palma hacia dentro** y los dedos un poco recogidos. Antes miraba hacia atrás y parecía puesta al revés (`osos.js`).
- El farol **cuelga de su asa**, dentro del puño, y no atraviesa los dedos.
- Tomas nuevas en `gestos.js: TOMA`: `cuna`, `pizca` y `bocado` (las uvas), `borde` y `farolAlto` (el farolero de la barra).

**Regla**: cada mano que agarra algo usa una `TOMA`. Una mano puesta «a ojo» en una escena suelta es la que acaba viéndose rara. Al cambiar una se mira de cerca, de frente y de lado, con el objeto en la mano.

## Rehacer las fotos

Al cambiar a los osos hay que rehacer todas las ilustraciones, y ya se puede sin memoria de nadie: las recetas del farolero de la barra (`valle3d/barra.json`) y de los ositos sueltos (`valle3d/ositos.json`) están en el repositorio. Se sacan con `retratos.mjs`, y `fotos.py` las pasa a `app/static/`.

## Falta

- La campanada con sonido, cuando se junte el [465](../proxima-version.md) (sonido por escena).
- «Tú» y los tres de la cumbre todavía no comen las suyas.
