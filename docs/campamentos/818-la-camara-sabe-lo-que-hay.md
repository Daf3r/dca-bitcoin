# 818 · La cámara de la tele sabe lo que acaban de poner, y no se cruza con nadie

La toma del gato en el reino salía en rojo en el CI unas veces sí y otras no: la cámara pasaba a un metro de una ventana de vidrio puesta en la plaza, o la vidriera llenaba un tercio del cuadro. Dependía de cuánto llevaba abierta la app al empezar la toma.

## Las causas
1. **El mapa de estorbos quedaba viejo.** `tapado.js` mira la plaza desde arriba y guarda qué hay y a qué altura. Lo rehacía al cambiar el **nombre** de lo que pasa en la plaza, pero las cosas se ponen después: al abrir, cuando llega su archivo; y de una cosa a otra, cuando la gente ya llegó. Podía quedar viejo quince minutos.
2. **La cámara no contaba con su propio paso.** `aparta.js` miraba hacia dónde iba el otro, no hacia dónde iba ella. Al que venía de frente lo encontraba en el camino.
3. **La toma empezaba con todos cruzando la plaza**, en los segundos en que la gente va de una cosa a otra.

## Lo que cambia
- **El mapa** se rehace cuando cambia lo que hay puesto. Mientras la gente va de camino sirve el de antes, y se rehace una sola vez, al llegar. Una vez más a los 25 segundos de abrir. La cámara que ya anda de paseo también se entera (`tapado.js: lista`, `encimaDe`).
- **Se aparta antes de cruzarse** (`aparta.js: sortea`): mira los dos caminos durante el segundo y medio que viene, rodea por el lado más corto lo que le cierra el paso y, si es ancho y no muy alto, pasa por encima. Si ya lo tiene cerca, va más de prisa.
- **Con el gato espera**, hasta veinte segundos, a que la gente llegue a su sitio (`actos.js: toma`).
- La prueba guardaba la primera copia del mapa y la usaba siempre (`roces.mjs`). Ahora la hace cada vez que la app rehace el suyo.

El 940 hizo que con el gato la cámara también pase por arriba de lo bajo. Sigue igual: aquel la aparta y este le dice que ahí hay algo.

## Lo que se midió
El gato del reino, el 14 de diciembre a las 10:12, cambiando los segundos que lleva abierta la app al empezar:

| | Inicios | Fallan | Lo que más llena un vecino (tope, 25 %) | Lo más cerca de alguien |
|---|---|---|---|---|
| Antes | 15, de 4 a 25 s | 5 | 32.2 % | 0.95 m |
| Ahora | 36, de 4 a 28.5 s | 0 | 20.3 % | 3.5 m |

- Las doce tomas de cada mapa (catorce en el reino), en los cuatro mapas y desde tres momentos cada una: ninguna pasa un límite. Lo más justo es la que amanece en el valle, a 1.23 m de una mata (igual que antes), y la del cartero en el remendado, con 297 dibujos de 320.
- La cámara no sube ni se aleja de más: en el valle y en el remendado, casi todas las tomas van a la misma altura que antes o un poco más bajas.
- Rehacer el mapa no da un tirón: los tres cuadros en que se hace le cuestan a la página entre 6 y 10 ms, y uno normal cuesta 5. Se hace las mismas veces que antes, pero en su momento.

El cartero del remendado, que en un barrido «no salía», no es un defecto: al abrir, la tele a veces ya lo mandó con su carta, y hay que esperar a que vuelva.
