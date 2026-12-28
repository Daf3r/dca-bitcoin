# 777 · Los juguetes de casa

## Cómo descubrirlos

En el recorrido del pueblo, **Plaza → Juguetes** acerca la cámara al primero. Desde el propio cartel se puede usar el juguete, pasar al siguiente o volver a la plaza. Los botones aceptan toque, espacio y entrada. El cartel dice qué cambió. En la orilla también se puede tocar el objeto cuando está visible en su parada.

El altavoz del recorrido decide si se oyen la marimba y las semillas. Con el altavoz apagado, el dibujo y el texto siguen respondiendo. La calma lleva el mecanismo hasta el final del giro sin reproducir los pasos intermedios. Las teclas individuales del molino siguen disponibles. Los juguetes se quedan en la escena mientras se mira otra cosa. No guardan datos de quien juega.

| Mapa | Lugar | Gesto |
|---|---|---|
| Valle | Panadería | La panadera de madera gira la manivela, baja la cabeza y estira la masa entre ambas manos. |
| Valle | Escuela | La veleta muestra el otro rumbo de los azacuanes y vuelve al del último paso. |
| Valle | Molino del río | Cinco levas mueven los mazos de do, re, mi, sol y la. Se pueden elegir las teclas por separado. |
| Reino | Velada | El candil avanza una de ocho láminas y deja la sombra de su dibujo en el muro. |
| Reino | Mirador del faro | El cielo de latón alterna la Osa y un creciente de juguete. |
| Remendado | Junto al telar | El aro del torogoz descubre en su reverso el camino de casa. |
| Remendado | Taller | Las semillas caen dentro de la caña al darle media vuelta. |

Los dos juguetes de la orilla dependen de que su lugar exista en el paseo. Si hay varias paradas del mismo nombre, viven en la primera. Al volver del taller se recupera el punto que se estaba mirando.

## Cómo están hechos

Cada mapa trae sus propios `moldes-del-pueblo.js` y `juguetes-de-casa.js`. El primero da forma a la madera, los bordados y los metales. El segundo describe los ejes y apoyos y enlaza el movimiento con el toque. `moldes-de-casa.js` junta los relieves que viajan con un mismo eje y conserva sus colores, normales, brillos y caras posteriores. `oficios-casa.js` se carga aparte después de la primera imagen. El mapa y el recorrido comparten las mismas piezas.

El perfil real de las levas determina cuándo se levanta y cuándo cae cada mazo. La longitud del brazo y el antebrazo de la panadera se conserva al resolver los codos desde el asa del rodillo. La sombra del candil sale de sus relieves, dentro de un paño con marco. En `remiendo/semillas-lluvia.js` veinticinco semillas se reparten en dos mallas instanciadas. Los contactos con otras semillas, con las dieciocho clavijas, con las tapas y con la pared se resuelven en pasos de 1/120 de segundo.

## Cómo encajan

La panadera es un autómata sobre la repisa de la panadería. Debajo siguen pasando los vecinos. Los azacuanes comparten un eje por encima del tejado de la escuela y dejan espacio entre el pico de uno y la cola del siguiente. Las letras de la rosa de los vientos se leen por ambas caras. El norte corresponde al rumbo que llevan las aves en abril en este mapa.

En el reino se ve el teatrillo desde la derecha, de modo que el puesto de fruta queda al lado del farol. En el remendado, la cámara del bastidor se acerca desde la izquierda para dejar pasar la lanzadera. La diagonal que iba del norte a la loma rodea ahora el bastidor por la esquina de los aros. El taller de semillas se apoya en un zócalo adaptado a la pendiente, fuera del huerto, la milpa y la carpa. En las dos orillas, al sembrar las plantas se reserva también el suelo de la primera parada que tiene un juguete.

La cámara descuenta el cartel, los mandos y la tira de lugares antes de elegir el encuadre. El móvil y el escritorio usan las mismas piezas. La marimba necesita siete mallas visibles, igual que la panadera. La veleta, el cielo de latón y el bastidor usan dos cada uno. El candil necesita tres mientras hay una silueta en el paño y la caña usa cinco. La luz y los reflejos del paisaje pueden pedir pasadas adicionales.

## Cómo comprobarlos

- `node tests/oficios_casa.mjs` arma los tres mapas con dos niveles de detalle. Cruza las aristas de cada cuerpo móvil con las caras del paisaje y a la inversa en nueve posiciones del ciclo. Comprueba el contacto de ambos apoyos, las zonas de cultivo, los pasos de los hermanos y el ancho de varios caminos, el movimiento de los brazos y de los mazos, las caras de la rosa, los topes de los mecanismos, el paño de las sombras y la caída de las semillas.
- `node tests/talleres_valle.mjs` abre los tres recorridos en Chromium después de compilar el valle. El dispositivo gráfico está simulado. Las cámaras, las mallas, las proyecciones y los controles son los del libro. La prueba comprueba que cada pieza entra entre los mandos en tres tamaños, permite usar el teclado, devuelve el foco y solo se oye tras activar el altavoz. También interrumpe la primera descarga del taller del reino y comprueba que un segundo intento funciona.
- Para comprobar el resultado con luz y sombras, en cada mapa abre **Recorrer el valle → Plaza → Juguetes** y acciona cada mecanismo. Cambia de orientación mientras un juguete se mueve y vuelve a la plaza. En el molino prueba además las teclas una a una. En el remendado espera a que se asienten todos los granos antes de invertir el tubo.

Los controles geométricos cubren los tramos ensayados y las posiciones que se miden. Una fotografía en un día distinto, una combinación de actores nueva o una trayectoria añadida al recorrido requieren volver a comprobar el entorno.
