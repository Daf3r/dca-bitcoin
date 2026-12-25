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

## Nadie encima de nadie, y las manos acordes
El mismo día el dueño lo hizo condición para entrar a `main`: «todo el modelaje o cosas 3d debe quedar de buena forma no deben quedar como osos encima o raros, etc. el movimiento de las manos acorde». Los cuatro puntos están en [LEEME](../../valle3d/LEEME.md).

`movimiento.mjs` aprendió a medirlo: cada oso es una cabeza y un torso con sus medidas de verdad, y se apunta quién entra en quién, y cuánto. También mira cuánto se estira la malla. Con el año entero encadenado salieron unos 400 roces; quedaron ocho, de una o dos décimas de segundo, al cruzarse.

- **Más aire entre quienes caminan** (`camina.js: aire`): 2.2 m entre adultos, 1.8 con un osezno. Se rodea a quien espera, a quien todavía no sale y a quien se mueve en su puesto; si no cabe, se sale antes o después. Los sitios de catorce guiones se abrieron.
- **El borde de la plaza** se sube en un paso corto, sin salto (`camina.js: suelo`).
- **De un gesto a otro**, la patita rodea el cuerpo en vez de atravesarlo (`gestos.js: rodea`).
- **Los puños de las mangas**: al levantar el brazo les salía un pico blanco, a todos los osos con manga larga. El puño se repartía entre brazo y antebrazo vértice por vértice; ahora, por anillos (`osos.js: brazo`).
- **Subir a los hombros** (`juntos.js: enHombros`) es más lento y con un arco limpio. El roce que aquí se dio por bueno no lo era: el osezno iba dentro de la gorra. Corregido en el [470](470-juntos.md).
- **La puerta del vagón** tiene fondo: antes, al salir, la nariz asomaba por un panel oscuro. Mientras está abierta se cambia por un vagón con hueco (`tren.js: vagon`). Los visitantes entran y salen por un lado del hueco, y saludan con la patita libre, no con la de la maleta.
- **Repartir la cosecha**: la abuela rodeaba a cada vecino caminando de lado, y volvía por la ruta de los oseznos en la fuente. Ahora mira hacia donde pisa y empieza la vuelta más al frente.
- **El camino al circo** da la vuelta por delante de la pista, y los **patos** rodean el bote de remos.
- **El agua de los charcos** eran bolas blancas: nunca le llegaba el tamaño de la pantalla y salía hasta el doble de grande. Ahora son gotas (`enseres-ano.js: ALTO_AGUA`). Viene de antes; lo comparte la tarde de los barquitos.
- **La carta del chubasco** caía de golpe al acabar el brinco del cartero.
- **La inauguración** se recompuso desde la cámara de la app: los postes del listón tapaban a los oseznos y el globero quedaba cortado, así que se queda en la plaza.
- **El guía de la cumbre**, al saludar y al enseñar el valle, les metía la mano en la cabeza a los otros dos. Ahora lo hace delante del pecho (`gestos.js`); nadie cambió de sitio. A las doce, los dos de los lados levantan el brazo de afuera: con el otro le tapaban la cara.
- **La ronda del farolero** [533]: se paraba a ceder el paso justo en el camino del cartero, que lo atravesaba. Ahora mira siete segundos por delante, sabe por dónde irán los que dan su paseo de siempre y no se queda parado donde estorba (`luces.js: SEGUNDOS`). También se voltea con calma, siempre dando la cara (`voltea`).
- **Lo que antes no se medía** ya está en la herramienta: `node valle3d/movimiento.mjs cumbre ronda ronda=obra geminidas`. `ronda=` lleva la escena que haya a esa hora. En `geminidas` salen los brincos de subida de los tres, de 0.4 a 0.5 m: son así a propósito.
- **La última vuelta, ya en imagen**: los que pintan la biblioteca lo hacían de lado y la brocha quedaba en el aire o sobre las tejas; ahora están de cara a la pared, uno a cada lado del paño, y el andamio de esos días es una tarima baja (`cuadrilla.js: BROCHA`, `obra.js: andamioDe`). El osezno de la regadera se aparta de la abuela, y ella entra al surco sin dar una vuelta cerrada. En el mercado, la maestra espera más atrás y a la derecha, donde la osezna no la tapa. En el número de los tres del circo, la pelota va más a la izquierda y el osezno levanta las patitas, sin ponérselas encima al globero.
- **Cruzarse, lo que faltaba** (`momentos.js`): de la plaza a la cosecha la abuela atravesaba al cartero, y al llegar al puesto de sombreros o irse de él alguien atravesaba a la panadera, hasta un metro. Eran dos descuidos. El cartero se para casi cinco segundos en su ronda y se le miraba una sola vez: parecía quieto, y los demás iban por donde él estaba a punto de pasar. Ahora se le mira cuatro veces en doce segundos. Y al hacerse a un lado para no chocar, quien camina no contaba con los que están quietos en su sitio; ahora sí. Con el año entero encadenado a cinco horas distintas, las cabezas que se juntan bajaron de 15 cuadros a 5, de una o dos décimas de segundo. Dejar todavía más aire entre todos se probó y es peor: unos corren para compensar.
