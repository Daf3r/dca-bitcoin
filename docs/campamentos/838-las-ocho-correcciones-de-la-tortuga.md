# 838 · Las ocho correcciones de la tortuga

Lote 31, después de la tercera entrega. Lo que se vio en las fotos de la entrega y cómo quedó. Las láminas, en `docs/pulido-visual/mapa-tortuga/correcciones-3/`, con el mismo número.

| | Qué pasaba | Cómo quedó | Dónde |
|---|---|---|---|
| 1 | En el recuerdo, el humo de la chimenea del erizo tapaba a la familia | El humo se abre y se deshace al subir, y se aparta si la cámara le pasa cerca | `humo.js`, que ahora es pieza aparte para que cada mapa ponga el suyo; aquí, `tortuga/humo.js` |
| 2 | En las paradas, el reflejo de la montaña era una pirámide azul | Se refleja ella: la cara, la aleta y el arrecife, partidos por la ondulación del mar | `montar.js` (qué se refleja), `userData.refleja` en `tortuga.js` y `ladera.js`, `mundo.js: MAR.fondo` |
| 3 | «Tú» tapaba la hamaca, la vela y las rayas | Llega por la izquierda y se queda al lado. Las rayas suben con la marea: antes, con el agua alta, no se veían | `hamaca.js`, `vela.js`, `rayas.js` |
| 4 | El coco se abría en dos décimas de segundo | Un tirón chiquito y nueve décimas para abrirse, pasándose apenas. El cangrejo asoma cuando la tapa ya le dejó entrar el sol | `rueda-viva.js`, guardado en `para-la-tele/` |
| 5 | La parte apagada de la luna era un disco más claro que el cielo | Se le quita el resplandor que le cae encima, y queda un creciente limpio | `cielo.js` lee `MAR.luna`, si el mapa la trae |
| 6 | Las huellas de la golfina estaban antes de que subiera | Cada marca aparece cuando le pasa por encima. Las que alcanza la ola se borran con la ola; las demás, cuando sube la marea, de abajo hacia el nido | `vida-de-atras.js: huellas` |
| 7 | Líneas de luz muy gruesas en la poza que brilla | La red va a la medida de la poza. De paso, el borde del agua dejó de ser un serrucho y la luz de la arena, de tener picos | `orilla-suelo.js: ESPUMA`, `poza-que-brilla.js` |
| 8 | En las dunas, invierno y verano eran iguales | De mayo a octubre un tapiz de verdolaga sube por las dunas, hoja por hoja; en noviembre empieza a secarse y en verano queda la arena | `mundo.js: SUELO.senda`, `tapiz` |

## Para quien siga
- **`userData.refleja`**: un objeto pesado que en la portada no se refleja, pero que desde la otra orilla sí tiene que verse en el agua. Cualquier mapa puede marcar el suyo.
- **El tapiz va en el sombreador del suelo**: no pesa ni un triángulo. Sigue a `uSeca`, así que cambia poco a poco con el año, como el zacate del valle.
- **La luna de los otros mapas** tiene el mismo disco gris, más tenue porque su cielo es más oscuro. `MAR.luna` les sirve igual.
- **La arena de adelante se queda en arena** también en invierno: por ahí caminan los hermanos y ahí pasan las fiestas.
