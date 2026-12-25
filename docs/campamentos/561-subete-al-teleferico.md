# 561 · Súbete al teleférico

Lote 11, idea 68. En «Recorrer el valle», cartel de la **Laguna**, botón **Subir al teleférico**; o se toca una cabina, también desde la portada. La cámara entra por una ventana y hace el viaje completo, con alguien del pueblo al lado.

## Qué pasa
- Es **la misma cabina amarilla** que ya subía y bajaba. Va por el reloj (6 s de espera, 34 de viaje, 80 la vuelta entera), así que en todos los aparatos está en el mismo punto. Quien se sube, se sube donde vaya.
- **Quién va al lado**: de día el tallador, que va por madera; desde las 17:00 el astrónomo. Ninguno de los dos sale en otra parte del valle a esa hora. Saluda al subir uno, se agarra del pasamanos, señala lo que se ve, y en las estaciones cuenta algo.
- **A mitad del camino pasa la roja**, con tres oseznos que se vuelven y saludan. El de al lado también.
- El cartel dice por dónde se va y con quién, y tiene «Volver a la laguna». No habla del libro.
- **En las estaciones se le ve entero**: desde un poco antes de llegar se está de vuelta en la esquina, y solo entonces la mirada se voltea hacia él. En el cruce queda a la derecha: se ven la patita que saluda y la gorra, no media cara. En vertical, la esquina es más al fondo y la vista más abierta. El foco cuelga hacia la otra ventana: en medio, le quedaba de pompón.
- Con el mouse se mira alrededor. Con el movimiento reducido no hay vuelo: se está dentro de una vez.
- **Anda de 6:00 a 22:00** en el 3D. Antes solo de 7:00 a 16:30, más o menos, y no se podía subir de noche, que es cuando el pueblo se ve más bonito desde arriba. Con aguacero y mientras pasan los azacuanes espera abajo; si alguien va dentro, termina con él.

## Cómo está hecho
- `valle3d/fuente/en-cabina.js`: la cámara, quien va al lado y los tres de la roja. Mientras alguien va dentro, la cabina cerrada se cambia por una hueca (piso, tablas, pasamanos, techo y foco), y las figuras quietas por osos vivos. Al bajarse, todo vuelve. Fuera de eso no cuesta nada.
- **La cámara va pegada a la cabina**: se coloca después de moverla (`montar.js: encuadra(0)`). Al revés, el interior temblaba. El horizonte queda derecho y la mirada nunca gira a más de 24° por segundo.
- **Por qué ventana se entra o se sale** (`escoge`): prueba doce y toma la primera con el camino libre de cables, torres, estaciones, árboles y de la otra cabina. Si ninguna lo está, el vuelo dura un poco más y la cabina ya pasó.
- La luz de adentro, de noche, es un farol prestado del otro lado de la montaña, que desde la cabina no se ve.
- El texto y el botón, en `paseos.js`. Tocar una cabina manda `libro:teleferico`; lo oye `puertas.js`.

## Lo que salió de paso, en el teleférico
Desde afuera y de lejos no se notaba; de cerca, sí:
- Las cabinas rozaban las patas de las torres: ahí los cables se abren.
- La amarilla atravesaba el andén de arriba al llegar, y la roja se metía en la ladera al llegar abajo. El cable va parejo al entrar a cada estación, con **un pórtico nuevo** que lo sostiene, y el andén de abajo subió metro y medio, con su escalera y su baranda.
- Los tres de la roja se tocaban: van más separados y un poco más altos, y se les ve la cara.

## Medido
- 48 vuelos de entrada y salida (cuatro lugares, a cualquier altura del viaje): ninguno atraviesa nada.
- Diez viajes completos: giro de 24° por segundo como mucho, tirón de 3 m/s², las manos siempre dentro de la cabina y la cámara a más de 0.6 m de la cabeza de quien va al lado.
- Dibuja de 244 a 249 llamadas, menos que la portada. `tests/los_paseos.mjs` repite dos viajes en el CI, uno de día y otro de noche.
- Mirado a 1280 × 720, 390 × 844, 320 × 640 y 844 × 390, de día y de noche. Aquí no hay tarjeta gráfica: en la app real va en cámara lenta y no pude verlo a 1920 × 1080 ni a su velocidad.
