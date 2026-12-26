# 658 · La segunda mirada

Lo que salió al revisar otra vez los dos mapas, ya con el [657](657-cada-cosa-en-su-sitio.md) en `main`.

## En la plaza, a todos se les ve la cara
Se vio el 12 y el 26 de diciembre a las 20:00: el cartero tapaba entero al globero. Era casi a diario mientras está el portal, en los dos mapas, y no era lo único.

| Quién | Qué lo tapaba | Ahora |
|---|---|---|
| El globero, en diciembre | El cartero, o el techo del portal, en casi todas las escenas | Espera del otro lado del camino, a la derecha del árbol de Navidad (`momentos.js: EN_NAVIDAD`): se ven el árbol y sus cinco globos, y el paso queda libre. Junto al primer farol, como quedó al principio, el farolero le metía la cabeza al hacer su ronda; `movimiento.mjs --diciembre ronda` ya lo mira |
| El cartero, las tardes de diciembre | El portal, entero | Está a la izquierda del portal |
| La panadera, el sábado de mercado en diciembre | El portal | Está junto al árbol de la biblioteca |
| La maestra, en la posada | El globero, mientras cantan | Canta delante, con la estrella, y el globero detrás. Al salir la fila ya no se rozan |
| La osezna, el domingo frente a la iglesia | La abuela, en el teléfono | La abuela se corrió a la izquierda |
| La abuela y el globero, el domingo del periódico | La maestra y el cartero, en el teléfono | Los cuatro, más separados |
| El músico de la calabiuza | La fila, cada vez que pasaba | Toca donde arranca el camino |

- `aparta`, en un guion, dice adónde se corre alguien mientras está el portal. Ahora vale también para quien ya tenía sitio propio en esa escena.
- El 25, al sentarse a la mesa, el globero llegaba encima de la abuela. Ya no.
- **Por qué no había salido**: las medidas miraban la plaza sin el portal. `caras.mjs` y `movimiento.mjs` tienen ahora `--diciembre`.
- En la fogata de diciembre, el gorro del osezno le tapaba media cara a la panadera: se corrigió en el [659](659-el-paisaje-del-reino.md). Al repartir la cosecha, la abuela ya no tapa a nadie más de cinco segundos.

## Ningún rótulo pisa una cara
- La cifra del segundo campamento caía en la cara de la gárgola de la entrada. La gárgola está ahora en la torre de la bandera, con su pila abajo.
- El letrero de «Tú» tapaba a dos vecinos del segundo barrio, en todos los tamaños. Esquiva a los nueve del reino igual que a los osos de la cumbre (`montar.js: cajasOsos`), y si no cabe a los lados ni bajo sus pies, se corre un poco a la derecha (`rotulos-3d.js: sitioTu`). Vale también para la foto de «sin 3D».

## Las casas angostas
La ventana atravesaba la puerta de la esquina en la casita verde de detrás de la entrada, y en otra del caserío. La puerta se arrima a su esquina, la ventana es más chica y el farol cuelga encima de la puerta (`reino/casas.js`).

## Cómo se comprueba
- `node tests/los_rotulos.mjs`: ninguna cifra ni el letrero de «Tú» encima de una cara del reino, en once tamaños y con dos saldos.
- `node tests/plaza_sin_taparse.mjs`: cada media hora de siete días (un miércoles, un sábado, un domingo y cuatro de diciembre), en los dos mapas y desde las cuatro cámaras de la app. Mide cuánta cara queda detrás de otro o del portal, **en la pantalla**, y falla si pasa de un tercio más de seis segundos seguidos.
