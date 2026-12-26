# 658 · La segunda mirada

Lo que salió al revisar otra vez los dos mapas, ya con el [657](657-cada-cosa-en-su-sitio.md) en `main`.

## En la plaza, a todos se les ve la cara
Se vio el 12 y el 26 de diciembre a las 20:00: el cartero tapaba entero al globero. Era casi a diario mientras está el portal, en los dos mapas, y no era lo único.

| Quién | Qué lo tapaba | Ahora |
|---|---|---|
| El globero, en diciembre | El cartero, o el techo del portal, en casi todas las escenas | Espera donde arranca el camino, junto al árbol (`momentos.js: EN_NAVIDAD`) |
| El cartero, las tardes de diciembre | El portal, entero | Está a la izquierda del portal |
| La panadera, el sábado de mercado en diciembre | El portal | Está junto al árbol de la biblioteca |
| La maestra, en la posada | El globero, mientras cantan | Canta delante, con la estrella, y el globero detrás. Al salir la fila ya no se rozan |
| La osezna, el domingo frente a la iglesia | La abuela, en el teléfono | La abuela se corrió a la izquierda |
| La abuela y el globero, el domingo del periódico | La maestra y el cartero, en el teléfono | Los cuatro, más separados |
| El músico de la calabiuza | La fila, cada vez que pasaba | Toca donde arranca el camino |

- `aparta`, en un guion, dice adónde se corre alguien mientras está el portal. Ahora vale también para quien ya tenía sitio propio en esa escena.
- El 25, al sentarse a la mesa, el globero llegaba encima de la abuela. Ya no.
- **Por qué no había salido**: las medidas miraban la plaza sin el portal. `caras.mjs` y `movimiento.mjs` tienen ahora `--diciembre`.
- **Queda igual que antes**: en la fogata de diciembre, el gorro del osezno tapa media cara a la panadera unos segundos; y al repartir la cosecha, la abuela le pasa por delante seis segundos (el límite es cinco).

## Cómo se comprueba
- `node tests/plaza_sin_taparse.mjs`: cada media hora de siete días (un miércoles, un sábado, un domingo y cuatro de diciembre), en los dos mapas y desde las cuatro cámaras de la app. Mide cuánta cara queda detrás de otro o del portal, **en la pantalla**, y falla si pasa de un tercio más de seis segundos seguidos.
