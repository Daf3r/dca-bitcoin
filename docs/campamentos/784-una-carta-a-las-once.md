# 784 · Una carta a las once

El 28 de diciembre de 2026 a las 11:47 la portada del valle parecía vacía. Desde la cámara de escritorio la ceiba ocultaba ocho de nueve puntos de la cara del guía y otros ocho de la camisita. El tejado de la panadería ocultaba los nueve de Puppy y del más chico. Acercarse a la plaza cambiaba el problema de sitio.

El cartero trae ahora el buzón **delante de la ceiba**. El de la camisita toca el botón de latón y la bandera sube y vuelve a bajar. Entre llamadas se vuelve hacia el cartero. El guía carga el paquete, el chiquitín pide brazos y al lado del más chico a Puppy le da un estornudo. La última carta sale por la calle de la librería. Si vuelven al prado, toman la otra salida. La ceiba sigue en su sitio. En el reino llaman como siempre a la puerta del castillo.

El reloj de El Salvador marca la jornada.

- Desde las 5:00 se desperezan por turnos. A las 5:10 ya han empezado los cinco en una mañana corriente.
- Las fiestas, los chaparrones y los juegos del prado conservan sus días. Las cartas se reparten desde las 11:30 cuando toca. Al seguir a los hermanos, la cámara acompaña la visita. Quien escogió otra vista la conserva.
- Cuando los dos amigos coinciden despiertos en el tablado se turnan para saltar, responder dos veces y terminar juntos. Cada 36 segundos cambia quien propone el juego. Con efectos reducidos o una actividad propia se respeta la pose de la escena.
- En un día corriente oyen el cuento a las 21:00 y duermen de 22:00 a 5:00. Se mantienen el cuento de lluvia, los cohetes y las Gemínidas.

Al volver a una pestaña abierta de madrugada faltaba cargar el módulo de los juegos si ya había pasado la primera hora de salida. Ahora se comprueba de nuevo al volver, también si ya se montaron los tres hermanos. Cuando llega el módulo se aplica la hora actual.

## Cómo verlo

Con la app de prueba, poner el 28 de diciembre a las 11:47 en el valle o en el mundo remendado. Comparar portada y plaza. A las 20:36, mirar el tablado durante dos turnos. Repetir volviendo de una pestaña en segundo plano.

- `node tests/dia_de_los_cinco.mjs` recorre los tres mapas y comprueba la noche, los relevos, las llamadas, la malla de la mano y el giro de la bandera.
- `node tests/los_cinco_juntos.mjs` prueba las entradas y salidas. `node tests/los_cinco_se_ven.mjs` mide la cara de cada integrante y del vecino que los atiende. Repetir la vista con `MAPA=remiendo` y `MAPA=reino`.
- `node valle3d/movimiento.mjs --fino tablado=2026-12-28` comprueba el movimiento. Para los otros dos mapas se usa `MUNDO`.
