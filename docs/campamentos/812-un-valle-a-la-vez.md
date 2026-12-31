# 812 · Un valle a la vez

El 3D se apaga y se vuelve a armar en la misma página cuando la tarjeta se cae (la PC que duerme), cuando se quita y se pone en Apariencia o cuando el aparato ahorra. **Cada vuelta dejaba un valle entero en memoria**, con su motor, sus osos y su lienzo. Lo encontró el campamento 890, midiendo seis horas de tele. No pasaba con el valle abierto todo el día.

## Qué lo sujetaba

- **Los gestos que cada valle pone en los ratos de todos** (`tres-lugares.js: RATOS`, `con-ellos.js: JUNTOS`, `peque-dia.js: EN_LA_CENA`). Los del almuerzo y los de la noche se armaban sobre los del valle anterior, y así una cadena que no acababa.
- **Los materiales de la orilla**, que son de todos los valles y guardaban quién los pintó.
- **Las cuentas largas de la tele** (`tapado.js: aRatos`), que seguían unos segundos después de apagado.

## Cómo quedó

`con-ellos.js: prestados()` es por donde un valle pone algo suyo en un sitio de todos. Lo arma siempre sobre lo de siempre, no sobre lo del valle de antes, y al apagarse retira solo lo suyo. **Un archivo nuevo que cambie `RATOS`, `JUNTOS` o `EN_LA_CENA` pasa por ahí**, y devuelve `retira()`.

| Tres vueltas, a las doce | Antes | Ahora |
|---|---|---|
| Motores en memoria | 1, 2, 3 | 1, 1, 1 |
| Memoria | 143, 218, 289 MB | 143, 146, 147 MB |

El que quedaba era el último que se apagó: lo sujetaban los rótulos de la portada, que el campamento 890 ya suelta, y en el remendado el hilo que sostiene «Tú» al llegar (`llegadas.js: HILO`). **Con los dos arreglos no queda ninguno**, en los tres mapas: tras cinco vueltas, cero motores y unos 30 MB de búferes, donde antes se juntaban cinco motores y de 299 a 397 MB (`node tests/estancia.mjs desmontar valle|reino|remiendo`).

Un archivo que guarde algo del valle fuera de su función lo suelta en `userData.suelta` de su grupo: `montar.js` lo llama al apagar.

Lo cuida `tests/un_solo_motor.mjs`: tres vueltas en la portada y en la tele de los tres mapas.
