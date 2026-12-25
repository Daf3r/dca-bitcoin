# 561 · Súbete al teleférico

Lote 11, idea 68. En «Recorrer el valle», cartel de la **Laguna**, botón **Subir al teleférico**; o se toca una cabina, también desde la portada. La cámara entra por una ventana y hace el viaje completo, con alguien del pueblo al lado.

## Qué pasa
- Es **la misma cabina amarilla** que ya subía y bajaba. Va por el reloj (6 s de espera, 34 de viaje, 80 la vuelta entera), así que en todos los aparatos está en el mismo punto. Quien se sube, se sube donde vaya.
- **Quién va al lado**: de día el tallador, que va por madera; desde las 17:00 el astrónomo. Ninguno de los dos sale en otra parte del valle a esa hora. Saluda al subir uno, se agarra del pasamanos, señala lo que se ve, y en las estaciones cuenta algo.
- **A mitad del camino pasa la roja**, con tres oseznos que se vuelven y saludan. El de al lado también.
- El cartel dice por dónde se va y con quién, y tiene «Volver a la laguna». No habla del libro.
- **En las estaciones se le ve entero**: desde un poco antes de llegar se está de vuelta en la esquina, y solo entonces la mirada se voltea hacia él. En el cruce queda a la derecha: se ven la patita que saluda y la gorra, no media cara. En vertical, la esquina es más al fondo y la vista más abierta. El foco cuelga hacia la otra ventana: en medio, le quedaba de pompón.
- Con el mouse se mira alrededor. Con el movimiento reducido no hay vuelo: se está dentro de una vez.
- **Anda de 6:00 a 22:00** en el 3D. Antes solo de 7:00 a 16:30, más o menos, y no se podía subir de noche, que es cuando el pueblo se ve más bonito desde arriba. Con aguacero y mientras pasan los azacuanes espera abajo, vacío; si alguien va dentro, termina con él.

## Cómo está hecho
- `valle3d/fuente/en-cabina.js`: la cámara, quien va al lado y los tres de la roja. Mientras alguien va dentro, la cabina cerrada se cambia por una hueca (piso, tablas, pasamanos, techo y foco), y las figuras quietas por osos vivos. Al bajarse, todo vuelve. Fuera de eso no cuesta nada.
- **La cámara va pegada a la cabina**: se coloca después de moverla (`montar.js: encuadra(0)`). Al revés, el interior temblaba. El horizonte queda derecho y la mirada nunca gira a más de 24° por segundo.
- **Por qué ventana se entra o se sale** (`escoge`): prueba doce y toma la primera con el camino libre de cables, torres, estaciones, árboles y de la otra cabina. Si ninguna lo está, el vuelo dura un poco más y la cabina ya pasó.
- La luz de adentro, de noche, es un farol prestado del otro lado de la montaña, que desde la cabina no se ve.
- El texto y el botón, en `paseos.js`. Tocar una cabina manda `libro:teleferico`; lo oye `puertas.js`.

## El último viaje de la noche
Lo vio el dueño a las 10:25 de la noche: los tres de la roja se quedaban sentados abajo hasta el otro día. Pidió que se bajaran y se fueran al pueblo. Ahora **cuando el teleférico para, las dos cabinas quedan vacías y a oscuras**.

- **A las 22:00** (todo por el reloj, igual en todos los aparatos):
  - 21:59:20. La amarilla llega primero. El vecino que iba en ella (el astrónomo) se baja con un farol, espera a un lado del andén y les hace señas.
  - 22:00:00. Llega la roja. El de la bufanda roja empuja la puerta y salta, el de la naranja lo sigue, y el chiquitín, medio dormido, sale de último y va de la mano del vecino.
  - Escalera, orilla de la laguna, puentecito. Hacia las 22:00:47 se paran en el prado y saludan. La plaza, y la puerta de **la librería**, donde viven.
  - 22:01:32. La puerta se abre con la luz de adentro. Entran, el chiquitín se despide, el vecino le devuelve el saludo y se va por el callejón. A las 22:02:07 ya no hay nadie. La luz de la librería es la última del pueblo en apagarse (`fechas-3d.js: maestra`).
- **A las 6:00, al revés**: salen de su casa a las 5:58:40 con el tallador, van corriendo y se suben al primer viaje.
- **Con aguacero**, o mientras pasan **los azacuanes**, el teleférico para de día. Hacen la misma bajada, pero a la escuela, que queda más cerca: con lluvia, rápido y con paraguas. Cuando vuelve a andar, regresan corriendo.
- Al abrir la app a otra hora de la noche, las cabinas ya están vacías desde el primer cuadro. Si alguien va de paseo en la amarilla cuando toca cerrar, el cierre espera una vuelta en ese aparato. En la última vuelta y en la primera no se puede subir.
- **Por qué la librería y no la casa amarilla**, que fue la primera idea: la rockola tapaba la puerta desde la portada. La librería se ve entera, y el vecino se para a un lado para no estorbar.

Cómo está hecho:
- `valle3d/fuente/ultimo-viaje.js` lo lleva todo. `w` son los segundos desde que para la roja, y cada quien sale de una cuenta con `w`: no hay nada guardado y se puede abrir a la mitad. El regreso es la misma cuenta con el reloj al revés.
- `app/static/dia-3d.js: cambiosDeCabina` dice a qué horas para y arranca ese día. Usa el mismo clima y los mismos azacuanes que el resto de la app.
- El camino se traza con quien esté de verdad en la plaza a esa hora (`camina.js: ruta`), y se le da la vuelta. En el primer cuadro la gente todavía no está en su sitio: por eso se vuelve a trazar enseguida, y por la mañana, justo antes de salir.
- **No pisan nada**: el camino va entre las matas, las piedras y la laguna, y les da la vuelta al perro y al gato. Lo vio el organizador en las tiras: antes atravesaban varios arbustos.
- Los osos se arman cuando faltan casi dos minutos, de a una pieza por cuadro. De golpe daba un tirón de 69 ms.
- Son del tamaño de la cabina al bajarse y del tamaño de los del pueblo al llegar: crecen por el camino, sin que se note.
- Las puertas de la librería y de la escuela eran parte de la pared. Mientras se abren, se separan; al cerrar, vuelven.
- **El farol alumbra seguido.** Cada zona del suelo miraba sus propias lámparas, y su luz se cortaba en línea recta al pasar de la laguna al prado. La novena del pueblo es ahora la más cercana entre la del momento y la que se lleva en la mano (`materiales.js: LUMBRE`), sin vueltas de más.
- Con «reducir movimiento» no hay caminata, solo las cabinas vacías. Con «esenciales» o «ninguno» se ve el dibujo, como siempre.

Medido y mirado:
- Las 49 combinaciones de día que hay en el año a esas horas (Navidad, Fin de Año, circo, visitas, fogatas, luna llena, lluvia), con sus animales: nadie se encima con nadie y no hay saltos. Al salir de la cabina, dos pequeños se rozan los cachetes un instante cuando van con prisa.
- En el teléfono, 244 llamadas de dibujo como mucho, con tope de 320.
- Tiras completas del andén a la puerta, de cerca, desde la portada a 1920 × 1080 y a 390 × 844. En el teléfono la portada no alcanza a ver la estación: ahí se les ve llegar a la plaza.

## El haz del faro, más suave
Lo midió el organizador: al pasar por el pueblo, cada 8 segundos, el haz lo quemaba (en el teléfono, la mitad de abajo subía un 45 %). Ahora entra y sale despacio, y a lo que ya está claro o alumbrado (las casas, los osos, la nieve) apenas le suma: sube un 13 % en el teléfono y un 15 % a 1920. En el agua y la montaña sigue igual (`materiales.js: NIEBLA`).

## Lo que salió de paso, en el teleférico
Desde afuera y de lejos no se notaba; de cerca, sí:
- Las cabinas rozaban las patas de las torres: ahí los cables se abren.
- La amarilla atravesaba el andén de arriba al llegar, y la roja se metía en la ladera al llegar abajo. El cable va parejo al entrar a cada estación, con **un pórtico nuevo** que lo sostiene, y el andén de abajo subió metro y medio, con su escalera y su baranda.
- Los tres de la roja se tocaban: van más separados y un poco más altos, y se les ve la cara.

## Medido
- 48 vuelos de entrada y salida (cuatro lugares, a cualquier altura del viaje): ninguno atraviesa nada.
- Diez viajes completos: giro de 24° por segundo como mucho, tirón de 3 m/s², las manos siempre dentro de la cabina y la cámara a más de 0.6 m de la cabeza de quien va al lado.
- Dibuja de 244 a 249 llamadas, menos que la portada. `tests/los_paseos.mjs` repite dos viajes en el CI, uno de día y otro de noche, y el último viaje completo.
- Mirado a 1280 × 720, 390 × 844, 320 × 640 y 844 × 390, de día y de noche. Aquí no hay tarjeta gráfica: en la app real va en cámara lenta y no pude verlo a 1920 × 1080 ni a su velocidad.
- Las fotos donde se ve la estación (`espera.json`, `fondos.json`, `vistas.json` y las franjas de `tomas.json`) se rehicieron: la de noche, con las cabinas vacías, y todas con el andén nuevo. Una foto de noche las saca vacías sola (`montar.js: sola`).
