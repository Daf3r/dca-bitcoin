# Campamentos 77 a 80 y 83 · La familia y sus caminos

[Plan e inventario](../expedicion.md) · [Escena](../escena.md) · [Motor gráfico](72-motor-y-sierra.md)

## Guía de los personajes

| Personaje | Rasgos a conservar | Dónde probarlo |
| --- | --- | --- |
| Grande | Pelaje blanco, camiseta azul con montañas bordadas, cinta roja, hocico ancho | Cumbre, lectura, excursión y llegada |
| Chico | Pelaje crema, patas pequeñas, orejas de interior cálido | Bienvenida y abrazo, cumbre en teléfono |
| Mameluco | Marfil más frío y peto celeste con botones y bolsillo | Familia y cumbre cuando cabe el trío |
| Viajero | Mochila, bastón y parches según el equipo | «Tú», sendero y mapa de la próxima etapa |
| Vecinos | Ojos oscuros, mejillas, patas visibles y una prenda o herramienta propia de su oficio | Atrio, corredores, comal y calle |

En `arte-osos.js` la bandera de cada pieza de la cabeza determina qué gira en las poses. El pliegue exterior de las orejas y la frente de la familia en la nieve se oscurece en todos los cielos. Las almohadillas, el hocico iluminado, las pupilas y las cejas usan los mismos trazos de color. Las ilustraciones se prueban con los ocho nombres de `NOMBRES_POSES` en `arte-osos-poses.js`. El cambio de párpados respeta el nivel de efectos.

## La calle

- `arte-vecinos.js` reúne el pueblo por tonos. Al cambiar el turno solo se separan las patas de quien camina por el tramo libre. El cuerpo acompaña cada apoyo y la sombra permanece sobre el suelo. En la bicicleta se articula el pedal. La ida, el giro y la vuelta comparten reloj.
- `montana.js` mantiene la propia capa hasta el final del recorrido. Los gestos interiores no la pueden retirar al terminar. Una escena nueva elimina el recorrido anterior. Con efectos esenciales o apagados, la figura ya está en su destino.
- `arte-pueblo.js` calcula los marcos, la puerta partida, las persianas y las jardineras en el frente de cada casa. Las hileras de tejas siguen la pendiente del techo. La orientación se invierte con el sol. El encendido de ventanas sigue contando a las personas del libro.

## El bosque

El atlas de `macizo.js` entrega las copas anchas de la ladera media. Solo con aceleración y todos los efectos, `sierra.js` escoge dos de ellas. El torogoz espera diez segundos en cada una y tarda cuatro en cruzar. El ala tiene su propio eje de giro. El tramo necesita espacio entre los posaderos. Las mariposas cambian de color con la floración y las luciérnagas aparecen al caer el sol. Durante la llovizna visible el bosque descansa. El tren y la fauna se retiran en los turnos de silencio de Semana Santa y de las velitas de Difuntos. Las figuras comparten el reloj y la limpieza del motor. No se consulta la ubicación del teléfono.

## El mapa de «Próxima etapa»

La distancia entre etapas es uniforme. El viajero avanza dentro de la actual en proporción a los sats ya acumulados y se alinea con los huecos al cruzar una marca. La ilustración aparece donde ya había una escalera con dos o más etapas. Los textos y la barra accesible conservan el objetivo y el avance real. El humo, las nubes y las ondas se detienen fuera de pantalla. Con efectos apagados se recalcula el área del saldo sin esperar una subida que nunca se animará.

## Para comprobarlo

Usar `tests/servidor_prueba.py` con cuentas ficticias. Comparar el 18 de febrero, una tarde de lluvia en junio y el 22 de diciembre. Revisar la cumbre sin movimiento en 320 × 568 y con letra muy grande. Comparar el mapa antes y después de anotar una compra en la base temporal.

- `node tests/test_lib.mjs` cubre las formas compartidas, la carpintería y los extremos del vuelo.
- En `node tests/test_ui.mjs` usar `BLOQUE` con los prefijos `campamento 21: etapas`, `campamento 25:`, `campamento 26:`, `campamento 35:`, `campamento 49:` y `campamento 72:`.
- En una GPU física comprobar la entrega de fotogramas y los cambios de orientación. Chromium con WebGL por software sirve para revisar el dibujo y la recuperación sin contexto. La velocidad en el teléfono requiere una medición aparte.


### Ensayo del calendario N3

Con los requisitos de Playwright y del servidor de pruebas instalados, ejecutar `CAPTURAS82=/tmp/fiestas BLOQUE='campamento 72:' node tests/test_ui.mjs`. En una misma sesión ficticia avanza por quince fechas de 2026, desde el Domingo de Ramos hasta el 12 de diciembre. Comprueba el turno, la cantidad de lienzos y el saldo. Genera un PNG de 1440 × 900 por fecha en la carpeta indicada. El ensayo no cambia el calendario ni las preferencias del usuario.

## Cierre del 77

Las tres siluetas mantienen el tamaño y el espacio reservado para los rótulos. En las agostinas el grande viste ciruela, en las patrias lleva azul y en Navidad verde. El mameluco tiene rombos y el pequeño estrena pañuelo. Los vecinos comparten los colores de la fiesta. En la cumbre, durante la temporada navideña, la escarcha solo aparece cuando los pies están en la nieve. Las orejas del grande quedan libres si lleva gorro o sombrero. La mochila de la posición personal conserva su color.

Se revisó la hoja de ocho poses, la familia, la calle y las siluetas del refugio. La segunda hoja compara ropa de diario, agostinas, patrias, Navidad y cumpleaños sobre nieve a escala móvil y ampliada. Ambas usan los módulos de la aplicación. La matriz de Chromium se hizo con datos ficticios.

- 1.627 comprobaciones de lógica. El dibujo con aurora, saludo, bordados y escarcha respeta el límite de 46 elementos del grupo, incluso con gorro.
- 213 comprobaciones de navegador en los bloques 25, 26, 28, 47 y 69. El 25 incluye el cambio de paleta y la retirada de los adornos al terminar la época.
- 24 combinaciones de los seis tamaños del plan, cuatro horas, fiestas y lluvia. Se simuló 1 GB de memoria en el navegador y movimiento reducido en Navidad. Sin desbordamientos ni fallos de ejecución. Dos revisiones de accesibilidad con axe en la montaña navideña a 320 y 1440 px.
- `SOLO=Nochebuena node tests/banco_rendimiento.mjs --rapido` pasó los nueve casos con los límites originales. En teléfono, 908 elementos a las 21 h y 949 con cohetes. En TV, 22 animaciones con cena y 17 a las 21 h, con un máximo de 24. La prueba rápida mide complejidad, sin estimar FPS.
- Biome, tipos y recorte pasaron. Las pruebas físicas de GPU, Safari y autonomía corresponden al 88.
