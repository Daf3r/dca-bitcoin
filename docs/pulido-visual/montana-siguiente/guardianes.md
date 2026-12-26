# Los tres guardianes del mundo remendado

Boceto en pausa (26 dic 2026). La primera vuelta está terminada y espera el visto bueno del dueño. La segunda no se ha empezado.

## Hecho
- **Los tres modelos**, a 8 m de alto: el de los diez aros, el señor del metal y el del sol. Seis lados, de cerca, de día y de noche.
- **Sus puestos** (en `montes/guardianes.js: PUESTOS`), que cambian un poco en una pantalla de pie:

| Quién | Monitor | Teléfono | Dónde es |
|---|---|---|---|
| Los diez aros | 61.8, 29.4, 8.4 | 62.2, 31.7, 8.4 | en una repisa de hierro que sale de la bocamanga, debajo de la pasarela |
| El metal | 75.8, 25.6, 2 | 77, 23, 2 | en el aire, a la derecha, sobre un engrane acostado |
| El sol | 43.4, 61.7, -8 | 43.6, 65.6, -8 | arriba, entre la capucha y el otro mundo |

- En el monitor, el del sol se corre a un lado mientras «Tú» cruza el puente (`cede`): si no, parece parado en su sombrero.
- **La fuerza de cada uno**, en un solo dibujo (`fuerza`). El borde del otro mundo cede donde empujan (`guardianes.mjs: CIELO`).
- **La sombra del que lleva el sol**, pintada por la capa del rey (`guardianes.mjs: SOMBRA`). De noche tiene dos ojitos.
- **Peso**, en el mismo cuadro y a 1920: 54,223 triángulos y 7 llamadas (topes: 60 mil y 9). Unos 12 KB más, comprimidos. Depende de que ninguno pida sombra al sol y de la línea de `detalle.js` que está en `guardianes.mjs: DETALLE`; sin ella son 93 mil.

## A medias
- Se mueven solo con un vaivén de prueba. No se ha mirado en una tira de cuadros.
- El dueño tiene que decir si le gustan, si el del sol puede tapar un trocito del borde izquierdo del otro mundo y si la sombra se queda discreta de día.

## Por dónde se sigue
1. Movimiento, en tiras de cuadros.
2. Las horas: a ratos uno descansa y los otros dos cargan más; de 22:00 a 4:30 queda uno de guardia, por turnos según la noche. Todo sale del reloj. Jueves y Viernes Santo, quietos.
3. Un gesto corto al entrar una compra y otro al cruzar una meta.
4. Comprobar el globo y el teleférico pasando cerca, el que trepa en el taller, y la app a 768, 1440 y 2560.
5. Volver a pesar y completar esta ficha para el lote 21.

## Cómo se ve
- Las imágenes son `pagina/img/m-g-*.webp`; sus tomas, `tomas/guardianes.json`.
- Las órdenes están al principio de `guardianes.mjs`. El vestido es `m-remiendo-g`.
- La app a 1920×1080 encuadra más abajo que una foto de boceto de ese tamaño: para juzgar un puesto, usa `en-la-app.mjs` o una toma de 1920×980.
