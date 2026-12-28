# 773 · Paisaje y recuerdos

## Dónde apoyan las cosas

El pino y el árbol redondo que se metían por el techo de la librería del valle están ahora en el fondo de la misma manzana. Se trasladan en `vegetacion.js` después de sembrar. Así se conservan su giro, los colores y la posición de los demás árboles. Los dos árboles dejan libre el acceso. El pino queda en (−23,4, 83,3). El guía puede regresar del almuerzo sin cruzar el tronco. El recorrido se comprueba con `node tests/los_cinco_juntos.mjs`. El primer sitio que se ensayó dejaba libre el escaparate en verano y se metía dentro del árbol de Navidad en diciembre.

Al montar, `posa.js` prepara un índice temporal de las caras del terreno. Si una roca o planta sale flotando, se busca el primer vértice que tocaría el suelo, con su propia inclinación y escala. El apoyo se calcula una vez. Se actualiza también la altura de las raíces para los rótulos, los vehículos y las luces de Navidad. Los juncos siguen la orilla, los pétalos siguen el suelo y cada mundo conserva sus claros. En `SEPARA_RAICES` quedan los pequeños movimientos laterales que necesita la vegetación recién apoyada para librar al vecino.

En cada `postes.js` los asientos se miden sobre las losas de la escena de escritorio y del teléfono. Las distancias del libro y las semanas siguen en su sitio. El mismo centro sirve para el poste, el vidrio y el destello. Al retroceder, se retira el destello del farol que deja de estar a la vista.

La primera bandera se abre entre el 10 y el 70 % de la subida. El paño, sus dos bordados y el viento se calculan juntos. El recorrido vertical se ajusta a la base de cada campamento. El despliegue de la segunda bandera del reino gira cinco grados para que la punta libre la peña, con el mástil quieto. La cumbre conserva su trayectoria.

## Lo que se acerca y lo que cambia

`detalle.js` conserva qué versión tiene instalada cada pieza. Al acercar la cámara vuelven la malla original y su cuenta de triángulos. Varias piezas pueden compartir la misma simplificación. Se libera cuando la última la suelta. Al salir del plano una cosecha o una etapa de la biblioteca, primero la olvidan el detalle y las sombras. El hilo descarta una respuesta que llegue para una pieza ya retirada. Si el brote sigue igual, se conserva el grupo.

En el reino el cartel del campo nombra el trigo, las mañanas de faena y la carpa mientras dura el circo. La agenda y la visita a la laguna usan el mismo vocabulario. El valle y el remendado conservan su maíz y los tres mundos conservan las fechas de la temporada.

Tras el corte de luz vuelven la calle, el kiosco y los seis puestos. Para el salto de fecha, la vuelta inmediata y el modo con menos movimiento se usan las posiciones de las luces fijas del último montaje. El árbol y el nacimiento guardan la luz que les corresponde en su mapa.

## La fecha de cada papel

La película empieza con el día entero que se recuerda. El huerto, la biblioteca y el circo pueden estar en otra etapa o aún sin montar. Al arrastrar hacia delante o atrás se cambia también de fiesta y al salir se repone el día de hoy.

El álbum y «El mismo lugar» preparan las fiestas necesarias antes de copiar el cuadro. Una sola descarga sirve para las dos vistas. Si cambia la fecha o se cierra el diálogo, se descarta aquella copia. Si falla la descarga, se ofrece reintentar y se conserva la versión del archivo al pedirlo otra vez. Una foto corriente puede seguir copiándose en el mismo instante, incluso al guardar inmediatamente después de pasar de hoja. Al pasar las hojas solas cada foto se mantiene 850 ms desde que se ha dibujado.

## Cómo comprobarlo

- `node tests/paisaje_geometria.mjs` monta los tres mundos en dos niveles de detalle. Cruza las aristas de cada pieza con las caras del entorno en ambos sentidos. Comprueba el paso a la biblioteca, la luz, el apoyo del eje de los faroles y el límite de 16 cm en la base. En cada bandera ensaya 33 alturas por 24 instantes de viento y vuelve a representar un cruce anterior para comprobar que lo detecta.
- `node tests/paisaje_integridad.mjs` recorre las vistas con hilo y sin él. Revisa las simplificaciones compartidas, la retirada de una pieza mientras se calcula su detalle, el crecimiento de las plantas, las sombras, las fechas de faena y circo, los cortes de luz y las ocho parejas de fechas de la película por mapa.
- `node tests/paisaje_historia.mjs` abre los dos diálogos en Chromium, retiene la descarga de las fiestas, la interrumpe y permite reintentar. Observa las mallas visibles al copiar cada lienzo. Usa una fecha ordinaria como control y repite con menos movimiento.
- Para comprobar las líneas de visión, ejecutar `MUNDO='' node tests/la_subida.mjs`, `MUNDO=reino node tests/la_subida.mjs` y `MUNDO=remiendo node tests/la_subida.mjs`. Para los controles y la vuelta al valle se mantienen `antes_y_hoy`, `foto_del_dia`, `pelicula_3d` y `el_gato`.

Las pruebas de contacto usan instantes discretos del viento y la geometría real. Una arista en contacto indica dónde se encuentran dos piezas. No mide cuántos píxeles distingue una persona desde una cámara concreta.
