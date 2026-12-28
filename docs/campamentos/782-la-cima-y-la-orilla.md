# 782 · La cifra de la cima y los postes de la orilla

En la última tabla del [693](693-una-compra-de-camino.md) quedaban nueve caras tapadas por los letreros del reino y «10M» encima del saldo de la foto fija.

## Sin tarjeta gráfica

El aviso «Faltan…» de la medición de 7 px cambió en el [695](695-la-portada-despejada.md). Ahora el libro de un año muestra la variación del precio. A 320 × 640 el saldo y la cifra de la cima todavía se alcanzaban al agrandar la letra. Se mide desde la parte de abajo del bloque del saldo hasta el borde de arriba de «10M». Un número negativo es lo que se montaban.

| Letra | Antes | Ahora |
|---|---:|---:|
| Normal | 0,67 px | 9,47 px |
| Grande | −0,45 px | 8,45 px |
| Muy grande | −31,46 px | 7,34 px |

En `foto-fija.js`, al medir la pantalla de pie se reserva espacio hasta el centro del rótulo. Su botón y la cifra bajan juntos lo que falta. Se conservan el encuadre, «Tú» y el camino del [656](656-el-dia-del-cambio.md). El ajuste sirve también cuando cambia la letra con el libro abierto.

## Las agujas de piedra y el tejadillo

El cartel que tapa a un vecino a veces es el de la parada contigua. En el reino, las dos agujas añiles del [653](653-el-pueblo-del-reino.md) sobresalían muy por encima del tejadillo. Ajustamos esa misma pieza en `reino/ribera.js`. Siguen los seis sillares por lado, el capitel, las agujas y los remates de oro. La piedra apoya donde antes. Las dos tablas del [517](517-la-franja-en-el-valle.md) conservan sus medidas y su altura. Ningún oso cambia de sitio.

Desde el origen local del cartel hasta el remate de oro, la altura a escala de la escena pasa de 4,465 a 3,876 m. Cada versión mantiene 1.132 triángulos y 1.690 vértices repartidos en dos mallas, soporte y rotulación.

## La segunda tabla y las flechas

El mismo recorrido dejó ver otro cruce. En tableta se podía perder la tabla de abajo. Acostando el teléfono, los controles del [519](519-la-ida-y-la-vuelta.md) podían quedar encima de ella.

- `lejosOrilla` en `montar.js` conserva el ángulo de apertura. En tableta baja el punto de mira hasta incluir la cota de un metro en el canto cercano de las tablas. En apaisado el ojo sube 65 cm y la mira baja 20 cm. A la profundidad de los vecinos (z ≈ 4,6 m), el eje de la cámara queda a la misma altura. Así se separan las caras de los carteles que pertenecen a otra parada.
- `sitioDe` en `orilla.js` mantiene el letrero elegido dentro de la vista al volver con la flecha. Antes podía quedar fuera por la izquierda si «Tú» aún estaba en el cuadro y el ratón en el lado contrario. El de la siguiente parada sigue a la derecha del guía. Sólo se trae al centro cuando se mira hacia delante.
- `aparta` en `orilla-viva.js` tiene también en cuenta dónde empieza la fila de las flechas. La tarjeta del [521](521-al-guardar-una-compra.md) y los avisos se siguen respetando. Se mide al entrar, al cambiar el tamaño y cuando aparece o se retira un aviso. El diálogo y el lienzo se miden tras el cambio de disposición para no cruzar las dimensiones de dos orientaciones.

En el Reino, a 768 × 1024 se perdía parte de la rotulación en los 249 letreros elegidos, tanto al reservar 86 px para el pie como a lienzo completo. En el recorrido se miran 126 veces la próxima parada y 123 veces los lugares elegidos con las flechas. A 390 × 844 y con el puntero en la esquina superior derecha, 49 de los 249 se cortaban por la izquierda hasta 15,7 px. Ahora entran todos.

Al meter los dos carteles en la pantalla del teléfono se tapaba la cara de «Tú». Incluso con las agujas ya rebajadas, al volver a las garzas desde el metro 57, las tablas del Vado llegaban a interceptar 33 de los 42 puntos del rostro a 390 × 844 con el puntero arriba a la derecha. La flecha de avance devuelve la vista completa de esa parada. Se comprobaron 49 vueltas a lugares cercanos por recorrido, entre 0 y 7,5 metros después de una parada. En las 1.617 lecturas de los tres mapas quedan libres los 42 puntos de «Tú». La tabla de vecinos se lleva por separado.

Se midió la separación vertical entre el botón del cartel y la fila de mandos al girar y volver en la misma sesión.

| Pantalla | Hueco antes | Hueco ahora |
|---|---:|---:|
| 390 × 844 | 90,0 px | 90,0 px |
| 844 × 390 | −30,0 px | 18,0 px |
| 768 × 1024 | −48,0 px | 43,0 px |
| 320 × 640 | 41,0 px | 41,0 px |
| 1024 × 768 | 57,0 px | 55,0 px |
| 390 × 844 al volver | 90,0 px | 90,0 px |

## Cómo se comprueba

- `node tests/la_foto_fija.mjs` y `MAPA=remiendo node tests/la_foto_fija.mjs`. Con 320 px de ancho se cambia la letra con el libro abierto. Se requieren al menos 4 px libres sobre la cifra de la cima y un botón de 44 × 44 px o más.
- `node tests/caras_orilla.mjs` toma el reino desde las fuentes. `MUNDO=''` selecciona el valle y `MUNDO=remiendo`, el remendado. `EXTENSO=1` incluye el teléfono horizontal y el de 320 px, y repite la tableta sin pie reservado. Se comprueba el ratón tanto en reposo como en los extremos. Con `MEDIDAS_ORILLA=1` escribe los resultados de cada cara en una línea JSON.
- `PARTE=tresd node tests/orilla_viva.mjs` pasa de móvil vertical a horizontal y a tableta y vuelve a móvil de 320 y 390 px con el diálogo abierto. Comprueba el botón que sigue las tablas, el giro y los mandos.

`caras_orilla` usa las mallas, los huesos y la cámara de la escena con una tarjeta gráfica simulada. La franja conserva los ocho lugares del [518](518-el-lago.md) y un tramo de prado entre las ninfas y los hitos. Se avanza de metro y medio en metro y medio, mirando también hacia los vecinos que quedan a 18 m o menos. Son 127 posiciones y 340 encuadres por tamaño.

Se calcula la parte del rectángulo de la cara que pisa el rectángulo del cartel. Se comprueba también la malla con 42 rayos que terminan en puntos de la cara. Cuenta un letrero cualquiera, incluido el de la parada de al lado. Ambos máximos deben quedar por debajo de un tercio. Se comprueba además que la siguiente parada y las elegidas con las flechas conserven las dos tablas y que sus letras quepan en el cuadro. El margen inferior se mide en píxeles, descontando el pie reservado.

En la primera tabla el puntero queda centrado.

| Formato en el Reino | Caras antes | Caras ahora | Caja antes | Caja ahora | Puntos antes | Puntos ahora | Margen actual |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1920 × 1080 | 1.883 | 1.887 | 93,4 % | 0,0 % | 41/42 | 0/42 | 68,2 px |
| 390 × 844 | 791 | 791 | 77,8 % | 0,3 % | 17/42 | 0/42 | 120,1 px |
| 768 × 1024 con 86 px de pie | 846 | 872 | 78,5 % | 0,3 % | 17/42 | 0/42 | 28,2 px |
| 844 × 390 | 2.509 | 2.511 | 93,6 % | 0,0 % | 41/42 | 0/42 | 24,6 px |
| 320 × 640 | 791 | 791 | 77,8 % | 0,3 % | 17/42 | 0/42 | 72,3 px |
| 768 × 1024 | 792 | 796 | 77,8 % | 0,2 % | 17/42 | 0/42 | 30,9 px |

Al inclinar la cámara o subir el ojo de la escena cambia ligeramente el número de veces que se ve un personaje. Con el puntero centrado, el caso más acusado aparecía en el borde izquierdo de la vista del Reino, con «Tú» en el metro 96 mirando al 103. La osezna del Vado quedaba detrás del letrero de las Ninfas. Al mover el puntero a la esquina superior derecha también podía taparla su propio letrero. En el metro 51, mirando al 58, se cruzaba en los 42 rayos.

La siguiente tabla añade cinco recorridos con el puntero en las esquinas. Incluye el caso de la ventana estrecha al volver al lugar anterior. El margen lateral es el menor de los bordes derecho e izquierdo.

| Mapa | Encuadres | Lecturas de cara | Letreros revisados | Caja máxima | Puntos interceptados | Margen inferior | Margen lateral |
|---|---:|---:|---:|---:|---:|---:|---:|
| Reino | 3.740 | 15.596 | 2.739 | 18,2 % | 4/42 | 19,7 px | 17,3 px |
| Valle | 3.740 | 15.596 | 2.739 | 17,2 % | 7/42 | 19,7 px | 17,3 px |
| Remendado | 3.740 | 15.557 | 2.739 | 17,2 % | 7/42 | 19,7 px | 17,3 px |

En los seis recorridos de cada mapa con el puntero en el centro, los letreros dejan libres los 42 puntos de todas las caras. Los máximos de 4 y 7 puntos aparecen al mover el ratón hasta una esquina. Las cifras miden sólo el cruce de los carteles con los rostros. No cubren los pasos de otros personajes en primer plano ni todas las combinaciones de tiempo, viaje y postura.

## Los nueve vecinos del 693

Máximo de los once recorridos del reino para cada vecino. El porcentaje mide el rectángulo de la cara cubierto por el del cartel. El recuento mide cuántos puntos del rostro tapa la malla. Son las lecturas del barrido actual sobre ambas versiones de la escena.

| Lugar y personaje | Caja antes | Caja ahora | Puntos antes | Puntos ahora |
|---|---:|---:|---:|---:|
| Embarcadero · osezna | 81,8 % | 0,0 % | 24/42 | 0/42 |
| Embarcadero · maestra | 58,3 % | 0,0 % | 18/42 | 0/42 |
| Embarcadero · pescador | 53,7 % | 0,0 % | 10/42 | 0/42 |
| Garzas · osezno | 68,3 % | 0,0 % | 19/42 | 0/42 |
| Vado · osezna | 100,0 % | 18,2 % | 42/42 | 4/42 |
| Vado · globero | 74,4 % | 5,4 % | 36/42 | 2/42 |
| Ninfas · panadera | 77,4 % | 11,0 % | 40/42 | 1/42 |
| Escalinata · osezna | 69,4 % | 0,0 % | 12/42 | 0/42 |
| Escalinata · forastera | 65,6 % | 1,5 % | 21/42 | 0/42 |
