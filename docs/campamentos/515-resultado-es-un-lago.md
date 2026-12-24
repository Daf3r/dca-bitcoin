# 515 · «Resultado» es un lago

Lo pidió el dueño el 24 dic 2026: la tarjeta con dos barras le parecía aburrida y la quería «con más vida» y «más creativa». Va en el lote 7, aunque no es una de las cien ideas.

- **Cómo se lee**: en el lago hay un poste con una regla. La marca dorada es lo que costó el saldo; el agua llega hasta lo que vale hoy y la barca de los osos flota ahí. Entre las
  dos, una franja del color de siempre (verde o rojo, solo en esta tarjeta) enseña el cambio.
- **La regla va en porcentaje del costo** y se ajusta sola: 10, 20, 50, 100, 200, 500 %… (`lib.js: nivelDelLago`). Lleva sus números escritos, porque un 7 % en la regla de 10 se ve tan
  hondo como un 70 % en la de 100.
- **No se perdió ningún dato**: el total, «Cambio de valor» (ahora con su porcentaje), «Ventas y gastos», «Costo del saldo», «Valor actual» y «Cómo se calcula». Los cálculos son los
  mismos; `trazosResultado` ya no da el largo de las barras porque no hay barras.
- **Los osos están igual de tranquilos si sube que si baja**: el precio no cambia su cara ni afea el lago.

## Cómo está hecha
- Son fotos del valle, sin SVG y sin 3D en vivo: el fondo (`foto-lago-{dia,tarde,noche}`, en `tomas.json`) y las piezas de encima (`foto-marea-*`, en `marea.json`, con sus modelos
  en `muelle.js`). Solo se bajan el fondo y las dos aguas de la hora que es: unos 200 KB en total, y al llegar a la tarjeta.
- **Todo se mide con el alto del lago** (`cqh`): una unidad del modelo son .25cqh y la regla mide 25cqh a cada lado de la marca. Si se rehace el poste, se respeta eso o los números no caen en su raya.
- El agua se repite a lo ancho cada 100cqh. Por eso sus olas usan solo periodos que caben enteros en esa medida, y no llevan sol.
- `--nivel` (de −1 a 1) mueve el agua, la barca y el rótulo con un solo `translateY`. La primera vez que se ve, el agua sale de la marca; después sigue al precio. El oleaje, la barca y
  los peces se mueven solo con «todos» los efectos y con la tarjeta a la vista; con «esenciales» y «ninguno», el estado final, quieto.
- Sin precio no hay barca ni números en la regla: una altura diría algo que no se sabe.
- En una tarjeta de menos de 17em (teléfono de 320 px o letra muy grande), el lago se queda sin rótulos y las dos cifras van debajo. Con cifras de más de diez letras, en el teléfono el
  poste se corre hacia el centro.
- El blanco sobre el agua se midió en los tres cielos y en toda la regla: 4.5:1 o más. Lo asegura el velo de detrás del rótulo; no se quita.

Pruebas: `test_lib` (515) y `lectura_del_libro.mjs: resultado`, que comprueba que el agua queda a la altura del valor.
