# 842 · Los corales y la pared de atrás

Lote 31, grupo «lo que se ve siempre». Láminas 11 y 12 en `docs/pulido-visual/mapa-tortuga/mas-pro/`.

## Qué hay
- **Corales de verdad** (`tortuga/corales.js`): esponjas huecas con costillas, abanicos, cuernos, cerebros, dedos, repisas, anémonas, costras y algas. Llevan poros, puntas más claras y pólipos, y se mecen apenas: cuánto, lo dice cada punto (`semece`), con el pie quieto.
- **De noche guardan algo de luz** (`ladera.js: DE_NOCHE`), porque el muro lo alumbran los faroles y lo que crece en él se veía negro.
- **La pared de atrás** (`arrecife.js: porDetras`) tiene lo mismo que la de adelante: abanicos, esponjas, algas colgando y seis hilos de agua que escurren (`cascada.js`). Es una malla aparte y **solo se dibuja cuando la cámara la puede ver** (`ladera.js: tapada`), así que la portada y la tele no la pagan.
- **Diez que se asoman** (`tortuga/asomados.js`): cangrejos y peces que suben por dentro de su tubo, miran y se esconden. Salen del reloj, cada uno a su paso, y bajan con el archivo de la cría.

## Las dos cosas raras
- **El bloque cortado junto a la casa caracola** era el suelo de debajo de la aleta: un triángulo de la malla salía por el costado como una carpa. Ahora la malla lleva hileras de puntos a lo largo del corte (`suelo-suyo.js: puntosDelMonte`). `forma.js` no se tocó: la altura del suelo es la misma en todas partes.
- **La arista bajo la boca** la hacía el color: en la punta de la nariz se juntan todos los anillos de la cabeza, y lo crema de abajo se decidía por la vuelta del anillo. Ahí se decide por lo alto (`tortuga.js: pielDeCara`).

## Para quien siga
- **Lo que se planta sobre el carey** se pone a la altura de la placa, no del suelo: la placa mide metro y medio de grueso (`arrecife.js: sobre`).
- **Si mueves un tubo con vecino**, mueve también su fila en `asomados.js: VECINOS`: lleva el centro de la boca y hacia dónde apunta.
- **No arregles el suelo desde `forma.js`**: las matas y las palmeras se siembran según la altura y cambian de sitio. Se probó, y salió una palmera delante de la aleta.

## Qué se midió
A 1920 × 1080, en un día corriente: portada, 219 dibujos y 2.94 M de triángulos; la orilla, 266 y 3.44 M (topes, 320 y 3.6 M). Descarga: 83.3 KB más que el valle de siempre (tope, 120).
