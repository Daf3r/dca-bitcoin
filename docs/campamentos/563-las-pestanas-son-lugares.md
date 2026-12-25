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
- **Lo que se va a leer no espera.** El contenido sale en el acto, como antes; la cámara vuela mientras tanto, entre 1.5 y 2.1 segundos. En el teléfono, si se viene de la portada, el vuelo empieza cuando la página para.
- **Todas las pestañas empiezan a la misma altura**: al pasar de una a otra la página no se mueve, solo cambian el lugar y el contenido.
- **Quien no quiere el viaje no lo ve**: con «Esenciales», «Ninguno», ahorro de datos, sin 3D, en «Todo junto» y en la tele, todo queda como estaba. Tampoco en una pantalla de menos de 560 px de alto (el teléfono acostado), donde hace falta todo el alto para leer.
- **Al leer más abajo el valle se para**, porque ya no se ve. En el teléfono también se para mientras hay un dedo sobre el contenido (al recorrer un gráfico, por ejemplo).
- En la franja no van las cifras, los botones ni el letrero de madera de la portada: son de otra vista. En vertical, además, el letrero quedaba justo delante de la plaza. Con el teclado se sigue llegando a esos botones: la página sube sola a donde se ven.

## Cómo está hecho
- `valle3d/fuente/franjas.js`: desde dónde se mira cada lugar. El lienzo no cambia de tamaño ni se crea otro: se busca la toma en la que el lugar cae en la parte de abajo del cuadro, que es la que asoma. `alto` y `ancho` son los metros que tienen que caber. Si el pueblo está fuera de la plaza se usa la mirada que ya tiene ese momento en «Recorrer el valle», pero a la altura de la gente.
- `app/static/lugares-pestana.js`: cuánto asoma, cuándo volar y cuándo volver a la portada. Se cuenta con el alto del documento y no con `innerHeight`, que cambia un instante mientras entra una pestaña y movía la página seis píxeles.
- `pestanas.js` solo pregunta cuánto asoma (`asoma.alto`) y avisa de que se va a una pestaña (`asoma.va`). `paisaje-3d.js` lo enciende y lo apaga con el valle.
- `html[data-franja]` lleva el nombre de la pestaña mientras se está en ella.
- Si se va a la orilla (517) o se anota una compra desde una pestaña (521), la cámara queda libre; al volver se mira otra vez dónde quedó la página.

## Medido
- Del toque al contenido nuevo ya pintado, mediana de 12 cambios, sin contar el trabajo de la tarjeta gráfica: en el teléfono, con el procesador frenado cuatro veces, de 142 a 165 ms (antes, de 158 a 207); en el monitor, 45 ms (antes, 39). Los cuadros por segundo y las tareas largas quedan igual.
- Doce vuelos entre pestañas, en el monitor y en el teléfono: ninguno atraviesa nada; giran 23° por segundo como mucho, y 42 al salir de la portada en el teléfono, cuando la página aún se está moviendo.
- Llamadas de dibujo en el teléfono: 205 la que más (Historia en un fin de semana), de 320.
- Mientras se ve la franja, el valle sigue vivo: gasta como la portada, no menos. Pintar solo la parte que asoma dejaba un hueco negro al subir la página deprisa, y se descartó.
- `tests/pestanas_lugares.mjs`: las cuatro pestañas en tres tamaños, el punto de lectura, el teclado y los cinco casos sin franja.
- Mirado en la app a 320, 360, 390, 768, 1280 y 1440 px, de día, de noche, en oscuro, con letra muy grande y alto contraste, y acostado; a 1920 y 2560, solo la escena. Aquí no hay tarjeta gráfica: la velocidad real del vuelo no la pude ver.
