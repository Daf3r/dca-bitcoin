# 546 · Todos se mueven parejo

El dueño lo pidió el 24 dic 2026, a mitad del lote 13: «Siempre revisa que los movimientos estén uniformes y no deformes para cada cosa 3D». Vale para todo lo nuevo en 3D y está en las reglas de CLAUDE.md.

## Cómo se revisa
`valle3d/movimiento.mjs` corre cada momento cuadro por cuadro, sin navegador, y apunta lo peor de cada quien:

- **Saltos**: cuánto se aparta una patita, un pie o la cabeza de donde lo llevaba su propio paso (en metros, para un adulto).
- **Muñecas** que giran de golpe, **brazos** que se estiran de más y osos que se aplastan.
- **Cosas** que ruedan o vuelan. Las que se guardan bajo el suelo no cuentan.

`node movimiento.mjs --fino ensayo cosecha=10` exige lo que se le pide a algo nuevo; sin `--fino`, lo que no se le perdona a nada. `--llega` mide la caminata hasta el puesto. Los 70 momentos tardan unos quince segundos. `--seguidos 24 nada obra=15 nada` pone un momento tras otro y comprueba que, caminando, nadie salta ni pisa el sitio de otro: lo que antes pedía minutos de navegador. Después se mira una tira de cuadros, porque hay cosas que solo se ven.

## Lo que encontró, y venía de antes
La primera medida dio 252 tirones notables en 70 momentos; algunos, de más de un metro en un cuadro. Se arregló en el motor común, no gesto por gesto:

- **Cambiar de gesto** (`gestos.js: enlaza`): si la patita o la cabeza cambian de golpe, siguen con la velocidad que traían y lo que falta se reparte en medio segundo o menos. Lo que ya se movía parejo pasa igual, sin retraso. En una foto manda el gesto tal cual.
- **El brinco**: entre uno y otro todos se agachaban, se enderezaban y se volvían a agachar en una décima de segundo. Ahora doblan las rodillas al caer y de ahí mismo sale el siguiente. Un brinco que empieza se acaba.
- **Voltearse** (`vida.js: voltea`): en una esquina cerrada o al cambiar de papel, el giro se reparte.
- **Los desfiles**: al cerrar la vuelta a la plaza cambiaban de pie de golpe. El paso ya no vuelve a cero.
- **Unirse a una fila en marcha** (`momentos.js`): a veces alguien aparecía tres metros más allá. Ahora camina hasta alcanzarla y entra con el pie que toca.
- **Cruzarse** (`momentos.js`): quien camina ahora cuenta con los que se mueven sin haber cambiado de tarea, como el cartero en su ronda; antes, a veces lo atravesaba.
- **La posada**: el músico corría a siete metros por segundo para alcanzar la fila. Cada quien entra a la vuelta por donde le queda más cerca.
- **El saludo** subía la mano en una décima de segundo: estaba suavizado dos veces, y eso lo volvía un tirón.
- La abuela ya no corre al repartir la cosecha.
