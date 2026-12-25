# 563 · Las pestañas son lugares

Lote 11, idea 63. Con el valle en 3D, cada pestaña tiene su sitio del pueblo arriba, bajo la mini-cabecera, y al cambiar de pestaña la cámara vuela de uno a otro.

| Pestaña | Su lugar |
|---|---|
| Resumen | la montaña, por donde va «Tú» |
| Gráficos | la laguna, con el pescador |
| Historia | la plaza; si ese día el pueblo está en otro lado (la fogata, la obra, las cometas, el circo…), ahí |
| Movimientos | el viaducto y el andén, por donde pasa el tren |

## Qué se decidió
- **La portada no cambia.** Arriba del todo sigue la montaña entera con el saldo. Lo nuevo es una franja del mismo paisaje que queda a la vista al bajar a una pestaña: 17 % del alto (143 px en un iPhone, 184 en el monitor), entre 96 y 200 px.
- **Lo que se va a leer no espera.** El contenido sale en el acto, como antes, y la cámara sale con él: a medio segundo lleva tres cuartos del camino y al segundo ya llegó.
- **Se puede cambiar de idea a medio camino.** Al tocar otra pestaña durante el vuelo, la cámara dobla hacia el lugar nuevo con la velocidad que ya lleva: no se para, no salta y no hay que esperar. También al volver a la de antes.
- **Todas las pestañas empiezan a la misma altura**: al pasar de una a otra la página no se mueve, solo cambian el lugar y el contenido.
- **Quien no quiere el viaje no lo ve**: con «Esenciales», «Ninguno», ahorro de datos, sin 3D, en «Todo junto» y en la tele, todo queda como estaba. Tampoco en una pantalla de menos de 560 px de alto (el teléfono acostado), donde hace falta todo el alto para leer.
- **Al leer más abajo el valle se para**, porque ya no se ve. En el teléfono también se para mientras hay un dedo sobre el contenido (al recorrer un gráfico, por ejemplo).
- **En Historia, cada quien sale entero o no sale** (lo pidió el dueño al verla en el teléfono: la página cortaba a los oseznos por media cara y dos vecinos salían partidos a los lados). La cámara mira a quién tiene delante y corre un poco la mirada, o la abre, hasta que quepan. Conoce desde que llega dónde se va a parar cada quien en el próximo minuto, así que se acomoda antes de llegar y casi nunca después. Quien va caminando sí cruza el borde: el desfile, la posada, las palmas.
- En la franja no van las cifras, los botones ni el letrero de madera de la portada: son de otra vista. En vertical, además, el letrero quedaba justo delante de la plaza. Con el teclado se sigue llegando a esos botones: la página sube sola a donde se ven.

## Cómo está hecho
- `valle3d/fuente/franjas.js`: desde dónde se mira cada lugar. El lienzo no cambia de tamaño ni se crea otro: se busca la toma en la que el lugar cae en la parte de abajo del cuadro, que es la que asoma. `alto` y `ancho` son los metros que tienen que caber. Si el pueblo está fuera de la plaza se usa la mirada que ya tiene ese momento en «Recorrer el valle», pero a la altura de la gente.
- `valle3d/fuente/encaja.js`: que nadie salga partido. Proyecta a cada quien (cabeza, pies y ancho), prueba correr la mirada hasta 8 m a los lados y 3 arriba o abajo, o abrir la lente hasta 1.7 veces, y se queda con lo que menos corta sin dejar fuera a casi todos. Las paradas las saca del propio gesto de cada quien, preguntándole por los sesenta segundos que vienen. Si alguien nuevo se planta en el borde, espera 6 segundos a que se quede y entonces se acomoda, y no vuelve a hacerlo en 9.
- Con el pueblo fuera de la plaza, en vez de abrir la lente más de 62° (la gente salía estirada) la cámara retrocede. La obra y la inauguración se miran un poco más de lado, porque el árbol tapaba a media fila; los barquitos, la escuela y las palmas, desde más lejos. En vertical la plaza se mira de más arriba, por encima del palo seco que quedaba delante.
- `valle3d/fuente/resorte.js`: el viaje. No es un vuelo con principio y fin, sino un resorte sin rebote que tira de la cámara (dónde está, hacia dónde mira y con qué lente) y conserva su velocidad. Está resuelto entero, así que hace el mismo camino a 30 que a 120 cuadros por segundo. Solo lleva la cámara entre las pestañas y la portada; los demás vuelos siguen como estaban.
- `app/static/lugares-pestana.js`: cuánto asoma, cuándo volar y cuándo volver a la portada. Se cuenta con el alto del documento y no con `innerHeight`, que cambia un instante mientras entra una pestaña y movía la página seis píxeles.
- `pestanas.js` solo pregunta cuánto asoma (`asoma.alto`) y avisa de que se va a una pestaña (`asoma.va`). `paisaje-3d.js` lo enciende y lo apaga con el valle.
- `html[data-franja]` lleva el nombre de la pestaña mientras se está en ella.
- Si se va a la orilla (517) o se anota una compra desde una pestaña (521), la cámara queda libre; al volver se mira otra vez dónde quedó la página.
- Al guardar desde una pestaña la página sube, y a medio camino la franja se suelta y pide la portada. Eso no quita el paseo que ya está armado: `ve()` corta la caminata solo si se sale de la orilla. Antes, en un aparato lento, se llegaba a la orilla y «Tú» no caminaba.
- **Los botones de la portada se colocan cuando la cámara ya llegó** (`valle.llego`), no a medio vuelo (25 dic 2026). Con el resorte, el motor da por «portada» todo el camino de vuelta: si justo entonces se medían, «Pasear por el pueblo» quedaba escondido, y al irse enseguida a otra pestaña ya no se alcanzaba con el teclado. Al volver a la portada se arreglaba solo. Lo vigila `pestanas_lugares.mjs`, que mide a medio vuelo a propósito.
- Con la hoja de anotar o una ventana encima, el valle espera (`lugares.tapada`), como cuando la pestaña lo dejaba fuera de la vista. Se para a los 320 ms, con lo de atrás ya oscuro, y retoma donde iba al cerrarse.

## Medido
- Del toque al contenido nuevo ya pintado, mediana de 12 cambios, sin contar el trabajo de la tarjeta gráfica: en el teléfono, con el procesador frenado cuatro veces, de 142 a 165 ms (antes, de 158 a 207); en el monitor, 45 ms (antes, 39). Los cuadros por segundo y las tareas largas quedan igual.
- Once viajes en el monitor y once en el teléfono, cuatro de ellos con cambios de idea a los 0.2, 0.3 y 0.35 segundos: ninguno atraviesa nada, todos están al 97 % antes de 1.1 s, y de un cuadro a otro la velocidad nunca cambia más de un 13 % de lo que corre a 60 cuadros por segundo. Entre pestañas giran 25° por segundo como mucho; al salir de la portada en el teléfono, 61, durante dos décimas y con la página aún en movimiento (ese viaje va un tercio más despacio por eso).
- Llamadas de dibujo en el teléfono, en doce momentos del año: 278 la que más (Historia el 4 de enero, con los tres reyes), de 320; Gráficos, 237, y Resumen y Movimientos, 202. La portada, igual que antes.
- Mientras se ve la franja, el valle sigue vivo: gasta como la portada, no menos. Pintar solo la parte que asoma dejaba un hueco negro al subir la página deprisa, y se descartó.
- **A quién corta la franja de Historia**, en los 143 momentos distintos del año: a 390 × 844 cortaba en 43 y ahora en 3; a 320, en 2; a 1440, en 1; a 768, 1920 y 2560, en ninguno. Los que quedan son gente que va caminando. En dos minutos la cámara no se mueve en 142 de los 143, y en el otro se acomoda una vez.
- Buscar la mirada cuesta de 1 a 6 ms al llegar, 26 la primera vez en frío, medido en este servidor.
- `tests/pestanas_lugares.mjs`: las cuatro pestañas en tres tamaños, el punto de lectura, el teclado, los cinco casos sin franja y cinco viajes cuadro a cuadro, tres con cambio de idea; y en ocho momentos y dos tamaños, que en Historia nadie parado salga partido. Además, se guarda una compra desde las cuatro pestañas, a 1920 y a 390, con la página subiendo tarde: el valle espera con la hoja encima, «Tú» camina por la orilla, al saltárselo se vuelve a la portada, y si a medio recibo se abre otra hoja no se va.
- Mirado en la app a 320, 360, 390, 768, 1280 y 1440 px, de día, de noche, en oscuro, con letra muy grande y alto contraste, y acostado; a 1920 y 2560, solo la escena. Aquí no hay tarjeta gráfica: la velocidad real del vuelo no la pude ver.
