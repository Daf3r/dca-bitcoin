# 775 · La parte de la ladera que se ve

Three descarta una malla entera cuando su esfera queda fuera de la cámara. En las laderas grandes suele bastar una esquina visible para que el motor mande la ladera completa. Se aprovecha el orden existente de los triángulos para acortar solo los dos extremos de ese envío.

## Qué se conserva

En la pasada de color, antes de `renderBufferDirect`, se calculan cuatro planos laterales en coordenadas locales. Una caja de 128 triángulos se puede dejar fuera si queda entera detrás de un solo plano, con holgura local y de redondeo. La profundidad se deja en manos de la tarjeta. Se manda un intervalo continuo que comprende desde la primera hasta la última caja que puede verse. Enviar varios intervalos ahorraba más triángulos pero multiplicaba las llamadas de dibujo. Aquí hay a lo sumo una, como antes.

Los vértices, índices, materiales, rangos y grupos originales permanecen disponibles para el siguiente cuadro, los toques y las demás cámaras. Reflejos y sombras que se pintan en otro destino conservan el envío normal. El cálculo se aplica igual en los tres mapas. El estudio puede pasar `recorte: false` a `montar` para comparar la misma escena.

## Cuándo se vuelve al envío completo

- Se limita a Three r188, proyección en perspectiva, precisión alta y mallas opacas estáticas desde 4.096 triángulos. Se comprueban los programas de `mate`. La hierba que se dobla, la piel, las instancias y el agua animada conservan su envío.
- Cada lienzo guarda hasta 8 MiB en cajas. A partir de ahí se sigue dibujando sin preparar más. Si cambia el soporte o la versión de una posición o índice quedan invalidadas también las cajas del soporte compartido. Como en Three, al escribir en un atributo hay que anunciar el cambio con `needsUpdate`. Se libera el registro al disponer la geometría, perder el contexto o desmontar el valle.
- Ante un cambio de Three o de la fábrica de materiales hay que revisar esta selección y comprobar otra vez la imagen.

## Verificación

`node tests/envios_visibles.mjs` contrasta el recorte con otra proyección de cada triángulo descartado, mezclando posiciones, índices de 16 y 32 bits, escala desigual y giros. También cubre el último bloque parcial, grupos, cambios de programa, atributos alterados, pérdida y vuelta del contexto y retirada del controlador. Para comparar imágenes hay que congelar reloj y cámara, dibujar el mismo cuadro sin recorte, con él y otra vez sin él, y leer los canales RGBA antes de comprimir. Menos triángulos enviados por sí solos no dan una medida del tiempo o de la batería en un teléfono.
