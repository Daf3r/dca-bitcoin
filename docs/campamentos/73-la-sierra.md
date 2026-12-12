# Campamento 73 · El tren entre los cafetales

[Expedición](../expedicion.md) · [Motor y mediciones](72-motor-y-sierra.md)

## Lo que se ve

La misma vía de vapor se ve en las dos versiones del valle. En SVG, un tren rojo y azul con pasajeros y vapor cruza el puente sobre el agua. La luz del interior cambia al caer la tarde, en diciembre lleva una guirnalda y se detiene durante el silencio de Semana Santa y las velitas. Con movimiento reducido queda en el puente. Las cifras, la nieve y los hitos se dibujan delante.

El límite superior depende del saldo y el inferior, de la loma del cantón. En el primer intento los vagones quedaban ocultos a 320 y 390 px. La proyección vertical ahora sube el horizonte del embalse y sitúa la vía por encima de la loma, con margen para el paralaje. Cuando falta altura se omite el viaje. La salida sigue un horario local de animación. Se evaluó la opción E2 de hacerlo coincidir con cada bloque de Bitcoin. La entrada y el modo de visitas también muestran el tren y no consultan los bloques. Se conserva el mismo ritmo en todos los modos, sin añadir solicitudes.

## Profundidad

- En SVG se distinguen cielo, volcanes, dos filas de portillos, cordillera media, tres lomas de pinos, macizo, terrazas, pueblo y primer plano. El perfil ligero prescinde de un portillo y de la hilera intermedia de pinos. Se agrupan en las superficies de paralaje existentes. Pixi comparte el cielo y los portillos y coloca el embalse, sus riberas y dos pinares delante.
- Las estribaciones repiten el tamaño angular de las quebradas al abrir el encuadre en un monitor ancho. Cerca del volcán, la humedad reduce el contraste en dos etapas. Los haces atraviesan los claros y la sombra se desplaza recortada por la montaña, detrás de la nieve y del sendero.
- Las veredas siguen el punto de fuga de las parcelas. Mangos, café en hileras y los claros entre pinares se generan con semillas independientes. El primer plano de rocas, líquenes, madera caída, helechos y setas de lluvia comparte trazos por material. Los cambios en el paisaje conservan la ruta y su escala.

## Prueba de salida

En Chromium, con el libro temporal `medio`, el bloque `campamento 73:` comprueba entrada, cruce y paso por el portal en la segunda vuelta completa de la animación, con la cámara a 320, 390, 768, 844, 1280 y 2560 px. Proyecta el vagón en coordenadas del terreno para comprobar si el monte, el llano o la loma lo ocultan. También verifica el saldo, las luces de Nochebuena y la reducción de movimiento. El bloque `campamento 72:` verifica los dos motores y el respaldo tras perder el contexto.

Se verificaron 1.705 comprobaciones de lógica y los bloques de navegador 72 (28), 73 (15), 22 (27) y 22C (21). Al comparar los dos motores en 320, 390, 844 y 1280 px se detectaron dos detalles a 320 px. El astro tapaba la fecha de la próxima compra y una pared de Pixi sobresalía de la sierra. Se ajustó el disco según el límite del texto y se recortó el tren desde su textura para acortar el portal. La repetición a 320 y 390 px fue satisfactoria. Se usó SwiftShader para forzar WebGL. Queda por medir en un teléfono físico.
