# 931 · El tren de cerca, por pasos

La portada enseña la versión de lejos. El motor puede preparar la de cerca mientras el tren sigue su marcha. En la base `b74d8ba6`, transcurridos 40 turnos en marcha, se construía una pieza entera. Pasaban otros 14 turnos antes de empezar la siguiente. El paso con más trabajo llegaba a construir casi 259 mil puntos en el Reino.

## Qué se probó en el prototipo B1

- `valle3d/fuente/tren.js` reparte cada pieza de cerca entre la carrocería, las luces, los pasajeros, los ejes y las bielas. La versión lejana sigue lista en el mismo turno.
- `valle3d/fuente/tren-piezas.js` entrega un pasajero por paso y reúne las mallas al final, en el mismo orden.
- La tarea de cada vagón se retoma donde quedó. Si la cámara se acerca, se abre la puerta, se suelta la chimenea o se pide la versión de cerca en el taller, se termina lo pendiente de esa pieza antes de enseñarla. Se mantiene el umbral de distancia y se conservan las dos versiones. La tarea terminada suelta sus referencias.
- La preparación pausada deja dos turnos entre pasos de la misma pieza y catorce entre piezas. Sin una petición anticipada, termina en el turno 164 (167 en Remiendo). Antes, en el 86. Si la cámara llega antes, parte del trabajo aún puede coincidir con el acercamiento. Es el coste de repartirlo.

## Comprobación aislada

Se cuenta cada posición entregada a `BufferGeometry.setAttribute`, con el mismo criterio que `tests/cuentas.mjs`. Los puntos que se vuelven a entregar al unir las piezas cuentan otra vez. La columna «pico» mide el paso de construcción más cargado del tren. No sirve para predecir el tiempo de un cuadro o el pico de la app completa.

| Mapa | Pico en A | Pico en B1 | Reducción del pico |
|---|---:|---:|---:|
| Valle | 154 761 | 50 006 | 67,7 % |
| Reino | 258 982 | 96 496 | 62,7 % |
| Remiendo | 203 980 | 51 625 | 74,7 % |
| Tortuga | 144 824 | 47 960 | 66,9 % |

En la copia de prueba se forzaron solicitudes al inicio y en los turnos 41, 64, 86, 103 y 141. Coincidieron el orden de las piezas, sus posturas, los atributos e índices y el número de posiciones del conjunto. La prueba de los tres trenes también pasó.

## Decisión

Queda fuera del motor. En la primera serie de la 895, con el mismo tamaño y nivel en la computadora de destino, la primera entrega posterior al montaje se alargó y los cuadros tardíos por cada diez mil intervalos visibles aumentaron en los cuatro mapas frente a A. También cambió el rendimiento al final del recorrido, lejos de la construcción del tren. Se hizo primero A, luego B1 y por último B2. Esa serie no permite atribuir el retroceso al tren, pero tampoco acredita una ganancia.

El experimento y su prueba aislada se conservaron fuera de la aplicación. Los archivos del tren de esta entrega son los de la base. No se modificaron materiales, pasajeros, nivel de detalle ni reglas de distancia.
